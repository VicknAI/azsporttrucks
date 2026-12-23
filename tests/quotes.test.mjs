import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileDesigner } from './compile-designer.mjs';

const temp = compileDesigner(['services/quotes/security', 'services/quotes/service']);
const { handleQuoteRequest, privateLink, retryNotifications, verifyTurnstile } =
  await import(pathToFileURL(join(temp, 'services/quotes/service.mjs')));
const { vehicles, coysC70 } = await import(pathToFileURL(join(temp, 'lib/designer/manifest.mjs')));
const { boundedForm, MAX_REQUEST_BYTES } = await import(
  pathToFileURL(join(temp, 'services/quotes/security.mjs'))
);
const origin = 'https://azsporttrucks.com';
function harness(options = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(
    readFileSync(
      new URL('../services/quotes/migrations/0001_quotes.sql', import.meta.url),
      'utf8',
    ),
  );
  let loseCommit = !!options.loseCommit;
  let failSave = !!options.failSave;
  const db = {
    prepare(sql) {
      let params = [];
      const statement = {
        bind(...p) {
          params = p;
          return statement;
        },
        async first() {
          if (failSave && sql.includes('SET assets_json=?')) {
            failSave = false;
            throw new Error('free database quota reached');
          }
          const value = sqlite.prepare(sql).get(...params) ?? null;
          if (loseCommit && sql.includes('SET assets_json=?')) {
            loseCommit = false;
            throw new Error('response lost after durable commit');
          }
          return value;
        },
        async run() {
          return { success: true, meta: sqlite.prepare(sql).run(...params) };
        },
        async all() {
          return { results: sqlite.prepare(sql).all(...params) };
        },
      };
      return statement;
    },
  };
  const env = {
    QUOTE_ENABLED: 'true',
    QUOTE_DB: db,
    QUOTE_EMAIL: {},
    PUBLIC_ORIGIN: origin,
    QUOTE_FROM: 'quotes@azsporttrucks.com',
    QUOTE_TO: 'Aztruckshootout@gmail.com',
    TURNSTILE_SITE_KEY: 'live-site-key',
    TURNSTILE_SECRET_KEY: 'server-secret',
    QUOTE_ACCESS_SECRET: 'random-test-secret-with-more-than-32-characters',
  };
  const work = [];
  const sent = [];
  let failMail = !!options.failMail;
  const deps = {
    verifyCaptcha: async (token) => token === 'pass',
    sendMail: async (mail) => {
      if (failMail) throw new Error('provider unavailable');
      sent.push(mail);
    },
  };
  const request = (req) =>
    handleQuoteRequest(
      req,
      env,
      {
        waitUntil(p) {
          work.push(p);
        },
      },
      deps,
    );
  return {
    env,
    sqlite,
    sent,
    request,
    async settle() {
      await Promise.all(work);
    },
    setMailHealthy() {
      failMail = false;
    },
    deps,
    async close() {
      await Promise.all(work);
      sqlite.close();
    },
  };
}
function payload(extra = {}) {
  const f = new FormData();
  const fields = {
    name: 'Test Customer',
    email: 'test.customer@example.com',
    phone: '555-0100',
    location: 'Phoenix, AZ',
    ownsTruck: 'Yes',
    budget: 'Undecided',
    timeline: 'Flexible',
    description: 'Test inquiry <script>alert(1)</script>',
    privacyConsent: 'yes',
    companyWebsite: '',
    'cf-turnstile-response': 'pass',
    configuration: JSON.stringify({
      vehicleId: 'Chevrolet-K5-1969',
      color: '#aa6538',
      roof: 'Body-color top',
      wheelId: 'baja-polished',
    }),
    ...extra,
  };
  for (const [key, value] of Object.entries(fields)) f.set(key, value);
  return f;
}
function post(form = payload(), key = crypto.randomUUID(), headers = {}) {
  return new Request(origin + '/api/quotes', {
    method: 'POST',
    headers: {
      Origin: origin,
      'Idempotency-Key': key,
      'CF-Connecting-IP': '192.0.2.1',
      ...headers,
    },
    body: form,
  });
}

test('parts-only and complete build inquiries reach the existing inbox and private review with selected parts', async () => {
  const { prepareQuoteRequest } = await import(pathToFileURL(join(temp, 'lib/designer/quote.mjs')));
  const { normalize } = await import(pathToFileURL(join(temp, 'lib/designer/manifest.mjs')));
  const configuration = normalize({
    vehicleId: 'Chevrolet-C10-1967', stance: 'drop2',
    parts: { engine: 'LS362L2WDw6L80-E', chassis: 'tci-classic' },
  });
  for (const intent of ['parts', 'build']) {
    const h = harness();
    try {
      const f = payload({description: intent === 'build' ? 'Keep my paint.' : ''});
      if (intent === 'parts') {
        f.delete('budget');
        f.delete('timeline');
      }
      const response = await h.request(post(prepareQuoteRequest(f, configuration, intent)));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.contact_json);
      assert.equal(saved.budget, intent === 'parts' ? 'Not specified' : 'Undecided');
      assert.equal(saved.timeline, intent === 'parts' ? 'Not specified' : 'Flexible');
      if (intent === 'build') assert.match(saved.description, /Keep my paint\./);
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      for (const text of [saved.description, h.sent[0].text, await review.text()]) {
        assert.match(text, intent === 'parts' ? /Parts only/ : /Complete build quote/);
        assert.match(text, /LS362L2WDw6L80-E/);
        assert.match(text, /TCI Engineering Classic/);
      }
    } finally {
      await h.close();
    }
  }
});

test('unconfigured quote service stays off without collecting data', async () => {
  const h = harness();
  h.env.QUOTE_ENABLED = 'false';
  assert.deepEqual(
    await (await h.request(new Request(origin + '/api/quotes/status'))).json(),
    { available: false },
  );
  assert.equal((await h.request(post())).status, 503);
  assert.equal(
    h.sqlite.prepare('SELECT count(*) AS n FROM quote_requests').get().n,
    0,
  );
  await h.close();
});
test('free requests save selections without an object bucket and render all four private build views', async () => {
  const h = harness();
  const f = payload();
  const response = await h.request(post(f));
  assert.equal(response.status, 201);
  const data = await response.json();
  assert.equal(data.received, true);
  assert.match(data.reference, /^AZST-/);
  await h.settle();
  const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
  assert.equal(row.status, 'received');
  assert.equal(row.email_status, 'sent');
  assert.equal(h.sent.length, 1);
  assert.equal(h.sent[0].to, 'Aztruckshootout@gmail.com');
  assert.equal(h.sent[0].replyTo, 'test.customer@example.com');
  assert.match(
    h.sent[0].text,
    /Review the customer details and all four build views/,
  );
  assert.ok(!JSON.stringify(data).includes('token='));
  const link = await privateLink(h.env, row.id);
  const review = await h.request(new Request(link));
  assert.equal(review.status, 200);
  const html = await review.text();
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.equal((html.match(/<figure>/g) || []).length, 4);
  assert.ok(html.includes('Side profile'));
  assert.ok(html.includes('Front three-quarter'));
  assert.match(h.sent[0].text, /photos may arrive separately/);
  assert.match(
    review.headers.get('Content-Security-Policy'),
    /default-src 'none'/,
  );
  const assetUrl = new URL(link);
  assetUrl.pathname += '/assets/0';
  assert.equal((await h.request(new Request(assetUrl))).status, 404);
  assert.equal(
    (await h.request(new Request(origin + '/api/quotes/' + row.id))).status,
    404,
  );
  const tampered = new URL(link);
  tampered.searchParams.set('token', 'a'.repeat(64));
  assert.equal((await h.request(new Request(tampered))).status, 404);
  const expired = await privateLink(h.env, row.id, 1);
  assert.equal((await h.request(new Request(expired))).status, 404);
  await h.close();
});
test('identical retries keep one request and one notification; changed payload cannot replace it', async () => {
  const h = harness();
  const key = crypto.randomUUID();
  const first = await (await h.request(post(payload(), key))).json();
  await h.settle();
  const again = await (await h.request(post(payload(), key))).json();
  assert.deepEqual(again, first);
  assert.equal(
    (await h.request(post(payload({ name: 'Changed customer' }), key))).status,
    409,
  );
  assert.equal(
    h.sqlite.prepare('SELECT count(*) AS n FROM quote_requests').get().n,
    1,
  );
  assert.equal(h.sent.length, 1);
  await h.close();
});
test('square-body quotes preserve the year group, paint and wheel artwork', async () => {
  for (const [years, color, contrastRoof] of [
    ['1977-1979', '#c4a574', true],
    ['1980', '#1678ba', false],
    ['1981-1982', '#e5e7e7', false],
    ['1985-1987', '#17191c', false],
  ]) {
    const version = years === '1977-1979' ? 'v3' : 'v2';
    const wheelVersion = years === '1980' ? 'v1' : 'v2';
    const h = harness();
    const configuration = {
      vehicleId: `Chevrolet-K10-${years}`,
      color,
      secondaryColor: '#b8bec5',
      paintMode: 'Two-tone',
      contrastRoof,
      wheelId: 'kmc-impact-beadlock-machined',
    };
    const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
    assert.equal(response.status, 201);
    await h.settle();
    const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
    const saved = JSON.parse(row.configuration_json);
    for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
    assert.ok(h.sent[0].text.includes(`${years.replace('-', '–')} Chevrolet K10`));
    const review = await h.request(new Request(await privateLink(h.env, row.id)));
    const html = await review.text();
    for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
      assert.ok(html.includes(`/chevrolet-k10-${years}-color-${version}/${view}/paint-mask.png`));
      const quarter = view.includes('quarter');
      const versionId = quarter ? (parseInt(years, 10) <= 1980 ? 'v5' : 'v3') : wheelVersion;
      assert.ok(html.includes(`/chevrolet-k10-${years}-kmc-impact-beadlock-${versionId}/${view}.${quarter ? 'webp' : 'png'}`));
    }
    assert.ok(!html.includes('coys-c70'));
    await h.close();
  }
});
test('1967 and 1968 C10 quote previews keep the COYS wheels, contrasting cab and laying-frame floor', async () => {
  for (const year of [1967, 1968]) {
    const h = harness();
    try {
      const configuration = {
        vehicleId: `Chevrolet-C10-${year}`, stance: 'frame', wheelId: 'coys-c70-xl-20',
        color: '#087fb8', paintMode: 'Two-tone', contrastRoof: true, roofColor: '#f1eee5',
      };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      const html = await review.text();
      assert.match(html, /COYS C-70 XL Forged/);
      for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
        assert.ok(html.includes(`url(#quote-${view}-cab-edge)`));
        assert.ok(html.includes(`url(#quote-${view}-floor-clip)`));
        assert.equal(html.includes(`url(#quote-${view}-photos-arches)`), view !== 'front');
      }
    } finally {
      await h.close();
    }
  }
});
test('COYS quotes retain every C10 and K5 year, height and roof in private previews and notifications', async () => {
  for (const vehicle of vehicles.filter((v) => v.model === 'C10' || v.model === 'K5'))
  for (const stance of ['stock', ...Object.keys(vehicle.views.side.studio.stanceRoots ?? {})])
  for (const roof of vehicle.roofOptions.length ? vehicle.roofOptions : ['Not applicable']) {
    const h = harness();
    try {
      const configuration = { vehicleId: vehicle.id, stance, roof, wheelId: coysC70.id, view: 'rear-quarter' };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes(coysC70.label));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      assert.match(html, /COYS C-70 XL Forged/);
      assert.equal((html.match(/<figure>/g) ?? []).length, 4);
      assert.equal((html.match(/data-layer="wheel-photos"/g) ?? []).length, 3);
      for (const face of ['side', 'front', 'rear']) {
        assert.equal(html.split(`/coys-c70-xl-v1/${face}.webp`).length - 1, 2);
      }
    } finally { await h.close(); }
  }
});
test('C10 and OBS quote reviews keep each wheel and its rear perspective at full drop', async () => {
  for (const [vehicleId, wheelId, folder, rearAngle] of [
    ['Chevrolet-C10-1973-1974', 'uc143-20', 'uc143-scottsdale-v1', 'right'],
    ['Chevrolet-OBS-1988-2002', 'uc143-22', 'uc143-scottsdale-v1', 'left'],
    ['Chevrolet-OBS-1988-2002', 'uc144-20', 'uc144-obs-v1', 'left'],
    ['Chevrolet-OBS-1988-2002', 'vn215-20', 'vn215-torq-thrust-v1', 'left'],
    ['Chevrolet-OBS-1988-2002', 'u111-18', 'u111-rambler-v1', 'left'],
    ['Chevrolet-OBS-1988-2002', 'u121-22', 'u121-rambler-v1', 'left'],
    ['Chevrolet-OBS-1988-2002', 'street-temp', 'obs-stock-v1', 'left'],
  ]) {
    const h = harness();
    try {
      const configuration = { vehicleId, wheelId, stance: 'frame', view: 'rear-quarter' };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      assert.equal(JSON.parse(row.configuration_json).wheelId, wheelId);
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      const photos = [...html.matchAll(/\/designer\/wheels\/([^"]+\.webp)"/g)];
      assert.deepEqual(photos.map((match) => match[1]), [
        'side-front.webp', 'side-rear.webp', 'right-front.webp', 'right-rear.webp',
        `${rearAngle}-front.webp`, `${rearAngle}-rear.webp`,
      ].map((name) => `${folder}/${name}`));
    } finally { await h.close(); }
  }
});
test('3100 quote reviews keep both Torq Thrust II sizes and COYS at each ride height', async () => {
  for (const [wheelId, label] of [
    ['torq-thrust-18', 'American Racing Torq Thrust II · 18″'],
    ['torq-thrust-20', 'American Racing Torq Thrust II · 20″'],
    [coysC70.id, coysC70.label],
  ])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
  for (const paintMode of ['Solid', 'Two-tone']) {
    const h = harness();
    try {
      const configuration = {
        vehicleId: 'Chevrolet-3100-1947-1955', wheelId, stance, view: 'rear-quarter',
        paintMode, twoToneStyle: 'Upper cab', color: '#17594d', secondaryColor: '#fff5dc',
      };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes(label));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      assert.ok(html.includes(label));
      assert.equal((html.match(/data-layer="wheel-photos"/g) ?? []).length, 3);
      assert.equal(html.includes('upper-cab-mask'), paintMode === 'Two-tone');
      assert.ok(html.includes(wheelId === coysC70.id ? '/coys-c70-xl-v1/' : `/c10-1971-torq-v1/${wheelId.slice(-2)}/stock/`));
      for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
        assert.ok(html.includes(`/chevrolet-3100-v1/${view}/studio.png`));
        assert.equal(html.includes(`url(#quote-${view}-photos-face)`), view !== 'front');
      }
    } finally { await h.close(); }
  }
});
test('paired C10 quotes accept old IDs and retain historical private reviews and notifications', async () => {
  for (const firstYear of [1969, 1971]) {
    const groupId = `Chevrolet-C10-${firstYear}-${firstYear + 1}`;
    for (const inputId of [`Chevrolet-C10-${firstYear}`, `Chevrolet-C10-${firstYear + 1}`, groupId]) {
      const h = harness();
      try {
        const sourceYear = firstYear === 1969 ? 1970 : 1971;
        const configuration = {
          vehicleId: inputId, direction: 'Lowered', color: '#38694b', secondaryColor: '#f2eee3',
          roofColor: '#ddbb88', contrastRoof: true, cabPaint: 'Roof and pillars',
          paintMode: 'Two-tone', twoToneStyle: 'Center band', finish: 'Satin',
          wheelId: 'rocket-attack-20', stance: 'frame', view: 'rear-quarter',
        };
        const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
        assert.equal(response.status, 201);
        await h.settle();
        const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
        const saved = JSON.parse(row.configuration_json);
        assert.equal(saved.vehicleId, groupId);
        for (const [key, value] of Object.entries(configuration)) if (key !== 'vehicleId') assert.equal(saved[key], value);
        assert.ok(h.sent[0].text.includes(`${firstYear}–${firstYear + 1} Chevrolet C10`));
        // Emulate an existing pre-grouping record without migrating stored data.
        if (inputId !== groupId) h.sqlite.prepare('UPDATE quote_requests SET configuration_json=? WHERE id=?')
          .run(JSON.stringify({ ...saved, vehicleId: inputId }), row.id);
        const review = await h.request(new Request(await privateLink(h.env, row.id)));
        assert.equal(review.status, 200);
        const html = await review.text();
        assert.ok(html.includes(`${firstYear}–${firstYear + 1} Chevrolet C10`));
        assert.ok(html.includes('#38694b') && html.includes('#f2eee3'));
        assert.equal((html.match(/<figure>/g) || []).length, 4);
        for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
          assert.ok(html.includes(`/chevrolet-c10-${sourceYear}-stance-v1/frame/${view}/paint-mask.png`));
          assert.ok(html.includes(`url(#quote-${view}-cab-edge)`));
          assert.ok(html.includes(`/chevrolet-c10-${sourceYear}-rocket-attack-v1/20/frame/${view}.png`));
        }
        if (inputId !== groupId) {
          h.sqlite.prepare("UPDATE quote_requests SET email_status='pending',email_next_at=0 WHERE id=?").run(row.id);
          await retryNotifications(h.env, h.deps.sendMail);
          assert.equal(h.sent.length, 2);
          assert.ok(h.sent[1].text.includes(`${firstYear}–${firstYear + 1} Chevrolet C10`));
          assert.equal(JSON.parse(h.sqlite.prepare('SELECT configuration_json FROM quote_requests WHERE id=?').get(row.id).configuration_json).vehicleId, inputId);
        }
      } finally {
        await h.close();
      }
    }
  }
});

test('square-body C10 quotes retain the selected 2WD group, street wheels, stance and cab paint', async () => {
  for (const years of ['1973-1974', '1975-1976', '1977-1979', '1980', '1981-1982', '1983-1984', '1985-1987']) {
    for (const [wheelId, stance, wheelPack] of [
      ...['stock', 'drop2', 'drop4', 'frame'].map((stance) => ['street-temp', stance, `stock-rally-v1/${stance}`]),
      ['torq-thrust-18', 'drop2', 'torq-v1/18/drop2'],
      ['rocket-attack-20', 'frame', 'rocket-attack-v1/20/frame'],
    ]) {
      const h = harness();
      const configuration = {
        vehicleId: `Chevrolet-C10-${years}`,
        direction: 'Lowered',
        color: '#325577',
        secondaryColor: '#e8ddc7',
        roofColor: '#f1eee5',
        paintMode: 'Two-tone',
        contrastRoof: true,
        finish: 'Satin',
        wheelId,
        stance,
      };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes(`${years.replace('-', '–')} Chevrolet C10`));
      assert.ok(h.sent[0].text.includes('Street tires; size to be discussed'));
      assert.ok(h.sent[0].text.includes('Roof and cab back; door window frames stay body color'));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      const root = stance === 'stock' ? `color-v1` : `stance-v1/${stance}`;
      for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
        assert.ok(html.includes(`/chevrolet-c10-${years}-${root}/${view}/paint-mask.png`));
        if (view.includes('quarter') && wheelId !== 'street-temp') {
          const donor = wheelId === 'torq-thrust-18' ? 'c10-1971-torq-v1/18' : 'chevrolet-c10-1971-rocket-attack-v1/20';
          assert.ok(html.includes(`id="quote-${view}-rims" href="/designer/wheels/${donor}/stock/front-quarter.png"`));
          assert.ok(html.includes(`/chevrolet-c10-${years}-stock-rally-v1/${stance}/${view}.png`));
        } else {
          assert.ok(html.includes(`/chevrolet-c10-${years}-${wheelPack}/${view}.png`));
        }
        assert.ok(!html.includes(`/chevrolet-c10-${years}-${root}/${view}/studio.png`));
      }
      assert.ok(!html.includes('/chevrolet-k10-'));
      assert.ok(!html.includes('/studio/chevrolet-c10-1971-'));
      assert.ok(!html.includes('coys-c70'));
      await h.close();
    }
  }
});

test('K5 quotes retain stock off-road builds and lowered street wheels across roof states and views', async () => {
  const stockWheelPacks = {
    'street-temp': null,
    'baja-polished': 'baja-v1',
    'baja-black': 'baja-black-v1',
    'kmc-impact-monoblock-machined': 'kmc-impact-monoblock-v1',
    'kmc-impact-beadlock-machined': 'kmc-impact-beadlock-v1',
  };
  for (const year of [1969, 1970, 1971, 1972])
  for (const roof of ['White top', 'Black top', 'Body-color top', 'Top off'])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
  for (const wheelId of stance === 'stock' ? Object.keys(stockWheelPacks)
    : ['street-temp', 'torq-thrust-18', 'torq-thrust-20', 'rocket-attack-18', 'rocket-attack-20']) {
    const h = harness();
    try {
      const configuration = {
        vehicleId: `Chevrolet-K5-${year}`, roof, stance, wheelId,
        direction: stance === 'stock' ? 'Lifted' : 'Lowered',
        color: '#386c47', secondaryColor: '#e8dfca', paintMode: 'Two-tone', finish: 'Satin',
      };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      const expected = year >= 1971 ? { ...configuration, vehicleId: 'Chevrolet-K5-1971-1972' } : configuration;
      for (const [key, value] of Object.entries(expected)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes(`${year >= 1971 ? '1971–1972' : year} Chevrolet K5`));
      assert.ok(h.sent[0].text.includes(`K5 roof: ${roof}`));
      assert.ok(h.sent[0].text.includes(stance === 'stock' ? 'Ride height: As pictured' : 'Street tires; size to be discussed'));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      const sourceYear = year <= 1970 ? 1970 : 1972;
      const top = roof === 'Top off' ? 'top-off' : 'top-on';
      for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
        const cleanedPaint = ['side', 'front-quarter'].includes(view);
        const repairedRoof = top === 'top-on' && stance === 'frame' && view === 'rear-quarter';
        const root = stance === 'stock'
          ? `/designer/studio/chevrolet-k5-${sourceYear}-color-v${cleanedPaint ? 7 : roof === 'Top off' ? 5 : 6}/${top}/${view}`
          : `/designer/studio/chevrolet-k5-${sourceYear}-street-stance-v${repairedRoof ? 4 : 3}/${top}/${stance}/${view}`;
        const scene = wheelId === 'street-temp' ? `${root}/studio.png`
          : stance === 'stock' ? `/designer/wheels/chevrolet-k5-${sourceYear}-${stockWheelPacks[wheelId].replace('-v1', view === 'side' ? '-v2' : '-v1')}/${top}/${view}.png`
          : `/designer/wheels/chevrolet-k5-${sourceYear}-${wheelId.startsWith('torq-thrust') ? 'torq' : 'rocket-attack'}-v${repairedRoof ? 5 : 4}/${top}/${wheelId.slice(-2)}/${stance}/${view}.png`;
        assert.ok(html.includes(scene));
        assert.ok(html.includes(`${root}/paint-mask.png`));
        assert.ok(html.includes(`${root}/roof-mask.png`));
      }
      assert.ok(!html.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
    } finally { await h.close(); }
  }
});

test('1973–1975 K5 quotes retain grouped years, roofs, heights and wheel selections in all private views', async () => {
  const stockWheels = {
    'street-temp': null, 'baja-polished': 'baja', 'baja-black': 'baja-black',
    'kmc-impact-monoblock-machined': 'kmc-impact-monoblock',
    'kmc-impact-beadlock-machined': 'kmc-impact-beadlock',
  };
  for (const years of ['1973-1974', '1975'])
  for (const roof of ['White top', 'Black top', 'Body-color top', 'Top off'])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
  for (const wheelId of stance === 'stock' ? Object.keys(stockWheels)
    : ['street-temp', 'torq-thrust-18', 'torq-thrust-20', 'rocket-attack-18', 'rocket-attack-20']) {
    const h = harness();
    try {
      const configuration = {
        vehicleId: `Chevrolet-K5-${years}`, roof, stance, wheelId,
        color: '#386c47', secondaryColor: '#e8dfca', paintMode: 'Two-tone', finish: 'Satin',
      };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes(`${years.replace('-', '–')} Chevrolet K5`));
      assert.ok(h.sent[0].text.includes(`K5 roof: ${roof}`));
      assert.ok(h.sent[0].text.includes('Blue upholstery and a white roll bar'));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      assert.equal((html.match(/<figure>/g) || []).length, 4);
      const top = roof === 'Top off' ? 'top-off' : 'top-on';
      for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
        const root = stance === 'stock'
          ? `/designer/studio/chevrolet-k5-${years}-color-v2/${top}/${view}`
          : `/designer/studio/chevrolet-k5-${years}-street-stance-v2/${top}/${stance}/${view}`;
        const faces = wheelId !== 'street-temp' && view !== 'front';
        const scene = wheelId === 'street-temp' || faces ? `${root}/studio.png`
          : stance === 'stock' ? `/designer/wheels/chevrolet-k5-${years}-${stockWheels[wheelId]}-v1/${top}/${view}.png`
          : `/designer/wheels/chevrolet-k5-${years}-${wheelId.startsWith('torq-thrust') ? 'torq' : 'rocket-attack'}-v1/${top}/${wheelId.slice(-2)}/${stance}/${view}.png`;
        assert.ok(html.includes(`data-layer="reference-artwork" href="${scene}"`));
        if (faces) {
          const pack = vehicles.find((v) => v.id === configuration.vehicleId).views[view].studio;
          const scenes = roof === 'Top off' ? pack.openTopWheelScenes : pack.wheelScenes;
          assert.ok(html.includes(`id="quote-${view}-rims" href="${scenes[wheelId][stance]}"`));
        }
        for (const file of ['paint-mask', 'center-band-mask', 'cab-mask', 'roof-mask'])
          assert.ok(html.includes(`${root}/${file}.png`));
      }
      assert.ok(!html.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
      assert.ok(!html.includes('chevrolet-k5-1970-') && !html.includes('chevrolet-k5-1972-'));
    } finally { await h.close(); }
  }
});

test('F-100 two-tone quotes preserve height, wheels and contrasting cab paint in the revised packs', async () => {
  for (const year of [1978, 1979])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
  for (const wheelId of ['street-temp', 'torq-thrust-18', 'torq-thrust-20'])
  for (const contrastRoof of [false, true]) {
    const h = harness();
    try {
      const configuration = {
        vehicleId: `Ford-F-100-${year}`, stance, wheelId, contrastRoof,
        color: '#386c47', secondaryColor: '#e8dfca', roofColor: '#ddbb88',
        paintMode: 'Two-tone', finish: 'Satin', cabPaint: 'Roof and pillars',
      };
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes(`${year} Ford F-100`));
      assert.ok(h.sent[0].text.includes(`Contrasting roof: ${contrastRoof ? '#ddbb88' : 'No'}`));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
        const root = `/designer/studio/ford-f100-${year}-${stance === 'stock' ? 'color-v2' : `stance-v${stance === 'frame' ? 3 : 2}/${stance}`}/${view}`;
        const scene = wheelId === 'street-temp' ? `${root}/studio.png`
          : `/designer/wheels/ford-f100-${year}-torq-v${stance === 'frame' ? 2 : 1}/${wheelId.slice(-2)}/${stance}/${view}.png`;
        assert.ok(html.includes(`data-layer="reference-artwork" href="${scene}"`));
        for (const file of ['paint-mask', 'center-band-mask', 'cab-mask', 'roof-mask'])
          assert.ok(html.includes(`${root}/${file}.png`));
      }
    } finally { await h.close(); }
  }
});

test('1979 Bronco quotes preserve wheel and rear hardtop choices in all four private review views', async () => {
  const wheelChoices = {
    'street-temp': ['Stock', null],
    'baja-polished': ['American Racing Baja · Polished', 'baja'],
    'baja-black': ['American Racing Baja - Black', 'baja-black'],
    'kmc-impact-monoblock-machined': ['KMC Impact Forged Monoblock - Raw Machined', 'kmc-impact-monoblock'],
    'kmc-impact-beadlock-machined': ['KMC Impact Forged Beadlock - Raw Machined', 'kmc-impact-beadlock'],
  };
  for (const roof of ['White top', 'Black top', 'Body-color top', 'Top off'])
  for (const [wheelId, [wheelLabel, wheelPack]] of Object.entries(wheelChoices))
  for (const paintMode of ['Solid', 'Two-tone']) {
    const h = harness();
    const configuration = {
      vehicleId: 'Ford-Bronco-1979',
      direction: 'Lifted',
      color: '#386c47',
      secondaryColor: '#e8dfca',
      paintMode,
      finish: 'Satin',
      contrastRoof: false,
      cabPaint: 'Roof only',
      roof,
      wheelId,
      stance: 'stock',
    };
    const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
    assert.equal(response.status, 201);
    await h.settle();
    const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
    const saved = JSON.parse(row.configuration_json);
    for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
    assert.ok(h.sent[0].text.includes('1979 Ford Bronco'));
    assert.ok(h.sent[0].text.includes(`Wheels: ${wheelLabel}`));
    assert.ok(h.sent[0].text.includes(`Rear hardtop: ${roof}`));
    assert.ok(h.sent[0].text.includes('Front cab roof: Body color (fixed steel roof)'));
    assert.ok(h.sent[0].text.includes('Black vinyl upholstery'));
    assert.ok(h.sent[0].text.includes('As pictured (lifted)'));
    const review = await h.request(new Request(await privateLink(h.env, row.id)));
    assert.equal(review.status, 200);
    const html = await review.text();
    assert.equal((html.match(/<figure>/g) || []).length, 4);
    const top = roof === 'Top off' ? 'top-off' : 'top-on';
    for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
      const root = `/designer/studio/ford-bronco-1979-color-v${top === 'top-off' && view === 'rear-quarter' ? 5 : 4}/${top}/${view}`;
      const scene = wheelPack
        ? `/designer/wheels/ford-bronco-1979-${wheelPack}-v${top === 'top-off' && view === 'rear-quarter' ? 3 : view === 'front-quarter' ? 2 : 1}/${top}/${view}.png`
        : `${root}/studio.png`;
      assert.ok(html.includes(`data-layer="reference-artwork" href="${scene}"`));
      assert.ok(html.includes(`${root}/paint-mask.png`));
      assert.ok(html.includes(`${root}/center-band-mask.png`));
      assert.ok(html.includes(`${root}/roof-mask.png`));
    }
    assert.equal((html.match(/data-layer="detail-overlay"/g) || []).length, wheelPack ? 0 : 3);
    assert.equal(html.includes('/ford-bronco-1979-color-v2/wheel-details.png'), !wheelPack);
    assert.ok(!html.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
    assert.ok(!html.includes('/ford-f150-') && !html.includes('/chevrolet-k5-'));
    await h.close();
  }
});

test('1971–1972 K10 quote reviews preserve Center band and Rocker paint with the refined rear pack', async () => {
  for (const twoToneStyle of ['Center band', 'Rocker'])
  for (const wheelId of ['street-temp', 'baja-black']) {
  const h = harness();
  const configuration = {
    vehicleId: 'Chevrolet-K10-1971-1972', paintMode: 'Two-tone', twoToneStyle,
    color: '#497385', secondaryColor: '#f2eee3', wheelId,
    contrastRoof: true, roofColor: '#f2eee3', finish: 'Satin',
  };
  try {
    const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
    assert.equal(response.status, 201);
    await h.settle();
    const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
    const saved = JSON.parse(row.configuration_json);
    assert.equal(saved.vehicleId, 'Chevrolet-K10-1971-1972');
    for (const [key, value] of Object.entries(configuration)) if (key !== 'vehicleId') assert.equal(saved[key], value);
    assert.ok(h.sent[0].text.includes(`Two-tone pattern: ${twoToneStyle}`));
    const review = await h.request(new Request(await privateLink(h.env, row.id)));
    assert.equal(review.status, 200);
    const html = await review.text();
    assert.equal((html.match(/<figure>/g) || []).length, 4);
    for (const view of ['side', 'front-quarter', 'rear-quarter', 'front']) {
      const root = `/designer/studio/chevrolet-k10-1972-color-v${view === 'rear-quarter' ? 5 : 4}/${view}`;
      for (const file of ['paint-texture.png', 'paint-mask.png', 'center-band-mask.png', 'cab-mask.png', 'roof-mask.png'])
        assert.ok(html.includes(`${root}/${file}`));
      assert.equal(html.includes(`${root}/rocker-mask.png`), twoToneStyle === 'Rocker');
      assert.ok(html.includes(wheelId === 'street-temp' ? `${root}/studio.png` : `/designer/wheels/chevrolet-k10-1972-baja-black-v1/${view}.png`));
    }
    assert.equal(/<filter id="[^"]+-center-band-tint"/.test(html), twoToneStyle === 'Center band');
  } finally {
    await h.close();
  }
  }
});

test('every K10 year group retains Rocker and independent roof and wheel choices in quote reviews', async () => {
  for (const years of ['1967', '1968', '1969-1970', '1971-1972', '1973-1974', '1975-1976', '1977-1979', '1980', '1981-1982', '1983-1984', '1985-1987'])
  for (const contrastRoof of [false, true]) {
    const h = harness();
    const configuration = {
      vehicleId: `Chevrolet-K10-${years}`, paintMode: 'Two-tone', twoToneStyle: 'Rocker',
      color: '#205381', secondaryColor: '#f1eee5', contrastRoof, roofColor: '#eeeeee',
      wheelId: contrastRoof ? 'kmc-impact-beadlock-machined' : 'baja-black',
    };
    try {
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      for (const [key, value] of Object.entries(configuration)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes('Two-tone pattern: Rocker'));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      assert.equal((html.match(/<figure>/g) || []).length, 4);
      assert.equal((html.match(/\/rocker-mask\.png/g) || []).length, 4);
      assert.equal((html.match(/-(?:roof|cab)-tint"/g) || []).length, contrastRoof ? 4 : 0);
      assert.ok(!/<filter id="[^"]+-center-band-tint"/.test(html));
    } finally { await h.close(); }
  }
});

test('K5 quote requests retain Rocker paint on closed and open tops at every ride height', async () => {
  for (const year of ['1969', '1970', '1971', '1972', '1973-1974', '1975'])
  for (const roof of ['Body-color top', 'Top off'])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
    const h = harness();
    const configuration = {
      vehicleId: `Chevrolet-K5-${year}`, roof, stance,
      paintMode: 'Two-tone', twoToneStyle: 'Rocker', color: '#3c6254', secondaryColor: '#f1eee5',
      wheelId: stance === 'stock' ? 'baja-black' : 'rocket-attack-20',
    };
    try {
      const response = await h.request(post(payload({ configuration: JSON.stringify(configuration) })));
      assert.equal(response.status, 201);
      await h.settle();
      const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
      const saved = JSON.parse(row.configuration_json);
      const expected = ['1971', '1972'].includes(year) ? { ...configuration, vehicleId: 'Chevrolet-K5-1971-1972' } : configuration;
      for (const [key, value] of Object.entries(expected)) assert.equal(saved[key], value);
      assert.ok(h.sent[0].text.includes('Two-tone pattern: Rocker'));
      const review = await h.request(new Request(await privateLink(h.env, row.id)));
      assert.equal(review.status, 200);
      const html = await review.text();
      assert.equal((html.match(/<figure>/g) || []).length, 4);
      assert.equal((html.match(/\/rocker-mask\.png/g) || []).length, 4);
      assert.ok(!html.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
      if (stance !== 'stock') assert.ok(html.includes(`/${stance}/side/rocker-mask.png`));
    } finally { await h.close(); }
  }
});

test('a free database limit never confirms receipt or sends mail; retry recovers the same reservation', async () => {
  const h = harness({ failSave: true });
  const key = crypto.randomUUID();
  const failed = await h.request(post(payload(), key));
  assert.equal(failed.status, 503);
  assert.equal(h.sent.length, 0);
  assert.equal(
    h.sqlite.prepare('SELECT status FROM quote_requests').get().status,
    'uploading',
  );
  const retry = await h.request(post(payload(), key));
  assert.equal(retry.status, 201);
  await h.close();
});
test('lost database acknowledgement does not delete a successfully saved request', async () => {
  const h = harness({ loseCommit: true });
  const r = await h.request(post());
  assert.equal(r.status, 200);
  assert.equal((await r.json()).received, true);
  await h.close();
});
test('email failure retains the request and scheduled retry sends it later', async () => {
  const h = harness({ failMail: true });
  assert.equal((await h.request(post())).status, 201);
  await h.settle();
  const row = h.sqlite.prepare('SELECT * FROM quote_requests').get();
  assert.equal(row.status, 'received');
  assert.equal(row.email_status, 'pending');
  h.sqlite.prepare('UPDATE quote_requests SET email_next_at=0').run();
  h.setMailHealthy();
  await retryNotifications(h.env, h.deps.sendMail);
  assert.equal(h.sent.length, 1);
  assert.equal(
    h.sqlite.prepare('SELECT email_status FROM quote_requests').get()
      .email_status,
    'sent',
  );
  await h.close();
});

test('an interrupted final notification attempt becomes visibly failed without sending again', async () => {
  const h = harness();
  assert.equal((await h.request(post())).status, 201);
  await h.settle();
  h.sqlite
    .prepare(
      "UPDATE quote_requests SET email_status='sending',email_attempts=8,email_lease_until=0",
    )
    .run();
  await retryNotifications(h.env, h.deps.sendMail);
  assert.equal(h.sent.length, 1);
  assert.equal(
    h.sqlite.prepare('SELECT email_status FROM quote_requests').get()
      .email_status,
    'failed',
  );
  await h.close();
});
test('forged origins, challenges, fields, consent, and all file uploads are rejected', async () => {
  const cases = [
    [payload(), { Origin: 'https://other.example' }, 403],
    [payload({ 'cf-turnstile-response': 'forged' }), {}, 400],
    [payload({ privacyConsent: 'no' }), {}, 400],
    [payload({ email: 'x@example.com\r\nBcc:other@example.com' }), {}, 400],
    [payload({ configuration: '{"vehicleId":"unknown"}' }), {}, 400],
    [payload({ configuration: '{"vehicleId":"Chevrolet-C10-1969-1971"}' }), {}, 400],
    [payload({ companyWebsite: 'spam.example' }), {}, 400],
  ];
  const forged = payload();
  forged.set(
    'preview-side',
    new File(['<svg onload="alert(1)"/>'], 'view.png', { type: 'image/png' }),
  );
  cases.push([forged, {}, 400]);
  for (const [form, headers, status] of cases) {
    const h = harness();
    assert.equal(
      (await h.request(post(form, crypto.randomUUID(), headers))).status,
      status,
    );
    assert.equal(h.sent.length, 0);
    await h.close();
  }
});
test('stream size limits work even when Content-Length is absent', async () => {
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(MAX_REQUEST_BYTES + 1));
      controller.close();
    },
  });
  await assert.rejects(
    () =>
      boundedForm(
        new Request(origin + '/api/quotes', {
          method: 'POST',
          headers: { 'Content-Type': 'multipart/form-data; boundary=x' },
          body,
          duplex: 'half',
        }),
      ),
    (e) => e.status === 413,
  );
});
test('IP abuse limits use hashed identifiers and block excess requests', async () => {
  const h = harness();
  for (let i = 0; i < 10; i++)
    assert.equal(
      (await h.request(post(payload({ 'cf-turnstile-response': 'bad' }))))
        .status,
      400,
    );
  assert.equal((await h.request(post())).status, 429);
  const row = h.sqlite.prepare('SELECT bucket FROM quote_rate_limits').get();
  assert.match(row.bucket, /^[a-f0-9]{64}$/);
  await h.close();
});
test('Turnstile validation checks both hostname and action', async () => {
  const original = globalThis.fetch;
  const h = harness();
  try {
    for (const [data, expected] of [
      [{ success: true, hostname: 'azsporttrucks.com', action: 'quote' }, true],
      [{ success: true, hostname: 'attacker.example', action: 'quote' }, false],
      [
        { success: true, hostname: 'azsporttrucks.com', action: 'other' },
        false,
      ],
    ]) {
      globalThis.fetch = async () => Response.json(data);
      assert.equal(
        await verifyTurnstile('token', '192.0.2.1', h.env),
        expected,
      );
    }
  } finally {
    globalThis.fetch = original;
    await h.close();
  }
});
