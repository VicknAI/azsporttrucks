import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileDesigner } from './compile-designer.mjs';

const temporary = join(compileDesigner(), 'lib/designer');
const {
  vehicles,
  views,
  normalize,
  resolveVehicleId,
  defaultConfiguration,
  allowedStances,
  availableWheelIds,
  coysC70,
  wheelCatalog,
  staggeredWheelSets,
  summary,
} = await import(pathToFileURL(join(temporary, 'manifest.mjs')).href);
const { renderSvg } = await import(
  pathToFileURL(join(temporary, 'render.mjs')).href
);
test('all C10 and F-100 ride heights survive sharing and select matching color layers in every view', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const { shareHash, readShare } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const supported = vehicles.filter((v) => v.model === 'C10' || v.model === 'F-100');
  assert.equal(supported.length, 13);
  for (const vehicle of supported)
  for (const [stance, label] of [['stock', 'Stock'], ['drop2', '2″ lower'], ['drop4', '4″ lower'], ['frame', 'Laying frame']]) {
    const c = normalize({ vehicleId: vehicle.id, stance, color: '#3c6254', paintMode: 'Two-tone', secondaryColor: '#eeeeee', contrastRoof: true, roofColor: '#ffffff' });
    assert.equal(c.stance, stance);
    assert.equal(summary(c)['Ride height'], label);
    assert.deepEqual(readShare(shareHash(c)), c);
    for (const view of views) {
      const svg = renderSvg(c, view);
      const pack = vehicle.views[view].studio;
      const root = stance === 'stock' ? pack.root : pack.stanceRoots[stance];
      if (vehicle.model === 'F-100')
        assert.equal(root, `/designer/studio/ford-f100-${vehicle.year}-${stance === 'stock' ? 'color-v2' : `stance-v${stance === 'frame' ? 3 : 2}/${stance}`}/${view}`);
      assert.ok(svg.includes(pack.wheelScenes?.['street-temp']?.[stance] ?? `${root}/studio.png`));
      assert.ok(svg.includes(`${root}/paint-mask.png`));
      assert.equal(svg.includes(`${root}/center-band-mask.png`), !pack.rockerOnly);
      assert.ok(svg.includes(`${root}/cab-mask.png`));
      const embedded = await embedArtwork(svg, async (path) => {
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
    }
  }
  assert.equal(normalize({ vehicleId: 'Chevrolet-C10-1971', stance: 'lift6' }).stance, 'stock');
  for (const vehicle of vehicles.filter((v) => !['C10', 'F-100', 'K5', '3100', 'OBS'].includes(v.model))) {
    assert.equal(normalize({ vehicleId: vehicle.id, stance: 'frame' }).stance, 'stock');
    assert.ok(views.every((view) => !vehicle.views[view].studio.stanceRoots));
  }
});
test('all C10 and F-100 wheel sizes survive sharing and preserve aligned paint at every stance and angle', async () => {
  const { shareHash, readShare } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const supported = vehicles.filter((v) => v.model === 'C10' || v.model === 'F-100');
  assert.equal(supported.length, 13);
  for (const vehicle of supported)
  for (const wheelId of ['street-temp', 'torq-thrust-18', 'torq-thrust-20'])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
    const c = normalize({ vehicleId: vehicle.id, wheelId, stance, color: '#3c6254', paintMode: 'Two-tone', secondaryColor: '#eeeeee', contrastRoof: true });
    assert.equal(c.wheelId, wheelId);
    assert.deepEqual(readShare(shareHash(c)), c);
    assert.ok(summary(c).Wheels.includes(wheelId === 'street-temp' ? 'Stock' : wheelId.slice(-2)));
    for (const view of views) {
      const pack = vehicle.views[view].studio;
      const root = pack.stanceRoots[stance] ?? pack.root;
      const svg = renderSvg(c, view);
      assert.ok(svg.includes(`${root}/paint-mask.png`));
      assert.ok(svg.includes(`${root}/cab-mask.png`));
      assert.ok(svg.includes(wheelId === 'street-temp'
        ? pack.wheelScenes['street-temp']?.[stance] ?? `${root}/studio.png`
        : pack.wheelScenes[wheelId][stance]));
      const embedded = await embedArtwork(svg, async (path) => {
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
    }
  }
  for (const other of vehicles.filter((v) => !['C10', 'F-100', '3100'].includes(v.model))) {
    assert.equal(normalize({ vehicleId: other.id, wheelId: 'torq-thrust-20' }).wheelId, 'street-temp');
    assert.ok(!availableWheelIds(other, normalize({ vehicleId: other.id })).includes('torq-thrust-20'));
  }
});

test('Rocket Attack 18 and 20 inch C10 wheels retain size, paint, stance and four views in sharing and exports', async () => {
  const { shareHash, readShare } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const supported = vehicles.filter((v) => v.model === 'C10');
  assert.equal(supported.length, 11);
  for (const vehicle of supported)
  for (const size of ['18', '20'])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
    const wheelId = `rocket-attack-${size}`;
    const c = normalize({ vehicleId: vehicle.id, wheelId, stance, color: '#3c6254', paintMode: 'Two-tone', secondaryColor: '#eeeeee', contrastRoof: true });
    assert.equal(c.wheelId, wheelId);
    assert.deepEqual(readShare(shareHash(c)), c);
    assert.equal(summary(c).Wheels, `Rocket Racing Attack · Titanium/Machined · ${size}″`);
    for (const view of views) {
      const pack = vehicle.views[view].studio;
      const root = pack.stanceRoots[stance] ?? pack.root;
      const svg = renderSvg(c, view);
      assert.ok(svg.includes(pack.wheelScenes[wheelId][stance]));
      assert.ok(svg.includes(`${root}/paint-mask.png`));
      assert.ok(svg.includes(`${root}/cab-mask.png`));
      assert.ok(!svg.includes('-torq-v1'));
      const embedded = await embedArtwork(svg, async (path) => {
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
    }
  }
  for (const v of vehicles.filter((v) => v.model !== 'C10')) {
    assert.equal(normalize({ vehicleId: v.id, wheelId: 'rocket-attack-20' }).wheelId, 'street-temp');
    assert.ok(!availableWheelIds(v, normalize({ vehicleId: v.id })).includes('rocket-attack-20'));
  }
});

test('available Baja and KMC wheels remain selected across 4WD years, paint layouts, roof states and exports', async () => {
  const { shareHash, readShare } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const wheelExpectations = {
    'baja-polished': ['American Racing Baja · Polished', '-baja-v1/'],
    'baja-black': ['American Racing Baja - Black', '-baja-black-v1/'],
    'kmc-impact-monoblock-machined': ['KMC Impact Forged Monoblock - Raw Machined', '-kmc-impact-monoblock-v1/'],
    'kmc-impact-beadlock-machined': ['KMC Impact Forged Beadlock - Raw Machined', '-kmc-impact-beadlock-v1/'],
  };
  const supported = vehicles.filter((v) => Object.keys(wheelExpectations).some((id) => v.views.side.studio?.wheelScenes?.[id]));
  assert.equal(supported.filter((v) => v.model !== 'Bronco').length, 17);
  for (const vehicle of supported.filter((v) => v.model !== 'Bronco')) {
    assert.ok(Object.keys(wheelExpectations).every((id) => vehicle.views.side.studio.wheelScenes[id]));
  }
  for (const v of supported)
  for (const [wheelId, [label, folder]] of Object.entries(wheelExpectations).filter(([id]) => v.views.side.studio.wheelScenes[id]))
  for (const roof of v.roofOptions.length ? v.roofOptions : ['Not applicable'])
  for (const paintMode of ['Solid', 'Two-tone']) {
    const c = normalize({ vehicleId: v.id, wheelId, roof, paintMode, color: '#3c6254', secondaryColor: '#eeeeee', stance: 'lift6' });
    assert.equal(c.wheelId, wheelId);
    assert.equal(c.stance, 'stock');
    assert.equal(c.paintMode, paintMode);
    assert.deepEqual(readShare(shareHash(c)), c);
    assert.equal(summary(c).Wheels, label);
    for (const view of views) {
      const pack = v.views[view].studio;
      const root = roof === 'Top off' ? pack.openTopRoot : pack.root;
      const scenes = roof === 'Top off' ? pack.openTopWheelScenes : pack.wheelScenes;
      const retouchedKmc = v.model === 'K10' && v.year >= 1981 && wheelId.startsWith('kmc-impact-') && (view === 'front-quarter' || view === 'rear-quarter');
      const retouchedBaja = v.model === 'K10' && v.year >= 1981 && wheelId === 'baja-polished' && (view === 'front-quarter' || view === 'rear-quarter');
      const retouchedBlackBaja = v.model === 'K10' && v.year >= 1981 && wheelId === 'baja-black' && (view === 'front-quarter' || view === 'rear-quarter');
      const retouchedEarlySquarebody = v.model === 'K10' && v.year >= 1973 && v.year <= 1980 && (view === 'front-quarter' || view === 'rear-quarter');
      const version = retouchedEarlySquarebody ? 'v5' : retouchedBaja ? 'v4' : retouchedKmc || retouchedBlackBaja || (v.model === 'Bronco' && roof === 'Top off' && view === 'rear-quarter')
        ? 'v3' : (v.model === 'Bronco' && view === 'front-quarter') || (v.model === 'K5' && v.year <= 1972 && view === 'side')
        ? 'v2' : v.model === 'K10' && v.year === 1973 ? 'v4' : v.model === 'K10' && ([1975, 1977].includes(v.year) || v.year >= 1981) ? 'v2' : 'v1';
      const faceVersion = (v.id === 'Chevrolet-K10-1969-1970' || (v.model === 'K5' && v.year >= 1973)) && view !== 'front'
        ? view === 'side' || wheelId === 'baja-polished' ? 'v4' : 'v3'
        : version;
      const expectedFolder = folder.replace('-v1/', `-${faceVersion}/`);
      assert.ok(scenes[wheelId].stock.includes(expectedFolder));
      const svg = renderSvg(c, view);
      assert.ok(svg.includes(scenes[wheelId].stock));
      assert.ok(svg.includes(`${root}/paint-mask.png`));
      const stock = renderSvg(normalize({ ...c, wheelId: 'street-temp' }), view);
      assert.ok(stock.includes(`${root}/studio.png`));
      assert.ok(!stock.includes('-baja-v'));
      assert.ok(!stock.includes('-baja-black-v'));
      assert.ok(!stock.includes('-kmc-impact-'));
      const embedded = await embedArtwork(svg, async (path) => {
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        if (path.endsWith('.webp')) {
          assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
          assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
          assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ');
          assert.equal(bytes.readUInt16LE(26) & 0x3fff, 1536);
          assert.equal(bytes.readUInt16LE(28) & 0x3fff, 1024);
          return `data:image/webp;base64,${bytes.toString('base64')}`;
        }
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
    }
  }
  for (const v of vehicles.filter((v) => !Object.keys(wheelExpectations).some((id) => v.views.side.studio?.wheelScenes?.[id]))) {
    for (const wheelId of Object.keys(wheelExpectations)) {
      assert.equal(normalize({ vehicleId: v.id, wheelId }).wheelId, 'street-temp');
    }
  }
});
test('1967 and 1971–1972 C10 have complete, distinct studio packs with valid PNG assets', () => {
  const roots = new Set();
  for (const id of ['Chevrolet-C10-1967', 'Chevrolet-C10-1971-1972']) {
    const vehicle = vehicles.find((v) => v.id === id);
    assert.ok(vehicle);
    for (const view of views) {
      const pack = vehicle.views[view].studio;
      assert.ok(pack);
      roots.add(pack.root);
      for (const name of pack.paintScene
        ? [
            'studio.png',
            'paint-texture.png',
            'paint-mask.png',
            'center-band-mask.png',
            'cab-mask.png',
            'roof-mask.png',
          ]
        : [
            'body.png',
            ...[
              'paint',
              'secondary',
              'center-band',
              'roof',
              'cab',
              'grille',
              'bumper',
            ].map((n) => `${n}-mask.png`),
            ...pack.wheels.map((w) => w.file),
          ]) {
        const bytes = readFileSync(
          new URL(`../public${pack.root}/${name}`, import.meta.url),
        );
        assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
      }
      assert.ok(pack.viewport[2] > 0 && pack.viewport[3] > 0);
    }
  }
  assert.equal(roots.size, 8);
});
const { shareHash, readShare } = await import(
  pathToFileURL(join(temporary, 'storage.mjs')).href
);
const { prepareQuoteEmail, quoteRecipient } = await import(
  pathToFileURL(join(temporary, 'quote.mjs')).href
);
const { embedArtwork } = await import(
  pathToFileURL(join(temporary, 'export.mjs')).href
);
test('exact years and vehicle year groups have distinct manifests and four anchor packs', () => {
  assert.equal(vehicles.length, 37);
  assert.equal(new Set(vehicles.map((v) => v.id)).size, vehicles.length);
  for (const [model, years] of [
    ['C10', [1967, 1968, 1980]],
    ['K10', [1967, 1968, 1980]],
    ['K5', [1975]],
    ['F-100', [1978, 1979]],
    ['F-150', [1978, 1979]],
    ['Bronco', [1979]],
  ])
    assert.deepEqual(
      vehicles.filter((v) => v.model === model && !v.yearEnd).map((v) => v.year),
      years,
    );
  for (const vehicle of vehicles)
    for (const view of views) {
      assert.ok(vehicle.views[view].assetRoot.includes(String(vehicle.year)));
      assert.ok(vehicle.views[view].anchors.length >= 2);
    }
});
test('incompatible ride heights are rejected across every model', () => {
  for (const vehicle of vehicles) {
    for (const direction of vehicle.directions) {
      const c = normalize({
        ...defaultConfiguration(vehicle),
        direction,
        stance: direction === 'Lowered' ? 'lift6' : 'drop6',
      });
      assert.equal(c.stance, 'stock');
      assert.equal(
        allowedStances(direction).length,
        direction === 'Lowered' ? 5 : 3,
      );
    }
  }
});
test('legacy shared customization cannot change fixed reference hardware or stance', () => {
  for (const vehicle of vehicles) {
    const base = normalize(defaultConfiguration(vehicle));
    const legacy = normalize({
      ...base,
      stance: vehicle.directions[0] === 'Lowered' ? 'drop6' : 'lift6',
      wheelId: 'offroad-temp',
      tire: 'Mud-terrain',
      trimMode: 'Customize It',
      trim: {
        ...base.trim,
        grille: 'Black',
        bumper: 'Removed',
        sideMolding: 'Removed',
      },
    });
    assert.deepEqual(legacy, base);
    assert.deepEqual(readShare(shareHash(legacy)), base);
    for (const view of views)
      assert.equal(renderSvg(base, view), renderSvg(legacy, view));
  }
});
test('all configurations retain selections in all four distinct views', () => {
  for (const vehicle of vehicles) {
    const c = normalize({
      ...defaultConfiguration(vehicle),
      paintMode: 'Two-tone',
      color: '#123abc',
      secondaryColor: '#fedcba',
      finish: 'Satin',
      trimMode: 'Customize It',
      trim: {
        grille: 'Black',
        headlights: 'Model-year placeholder',
        sideMolding: 'Removed',
        badges: 'Removed',
        tailgate: 'Removed',
        bumper: 'Black',
      },
    });
    const before = JSON.stringify(c);
    const outputs = views.map((v) => renderSvg(c, v, v));
    assert.equal(new Set(outputs).size, 4);
    assert.equal(JSON.stringify(c), before);
    for (const [index, svg] of outputs.entries()) {
      if (vehicle.views[views[index]].studio?.fixedAppearance) {
        assert.equal(
          svg,
          renderSvg({ ...c, color: '#ffffff' }, views[index], views[index]),
        );
        assert.ok(svg.includes('data-layer="reference-artwork"'));
        continue;
      }
      if (vehicle.views[views[index]].studio) {
        assert.notEqual(
          svg,
          renderSvg({ ...c, color: '#ffffff' }, views[index], views[index]),
        );
        const secondaryChanged = renderSvg(
          { ...c, secondaryColor: '#ffffff' }, views[index], views[index],
        );
        if (vehicle.views[views[index]].studio.solidOnly) assert.equal(svg, secondaryChanged);
        else assert.notEqual(svg, secondaryChanged);
      } else {
        assert.ok(svg.includes('#123abc'));
        assert.ok(svg.includes('#fedcba'));
      }
      assert.ok(svg.includes('data-layer="roof"'));
    }
  }
});
test('shared data is normalized and cannot inject artwork or extra contact fields', () => {
  const c = normalize({
    vehicleId: 'no-such-truck',
    color: '"><script>alert(1)</script>',
    name: 'Private name',
    trimMode: 'Customize It',
    trim: { grille: '<img>' },
  });
  assert.equal(c.color, '#63aba6');
  assert.equal('name' in c, false);
  assert.equal(c.trim.grille, 'Chrome');
  assert.deepEqual(readShare(shareHash(c)), c);
  assert.throws(() => readShare('#build=%broken'));
});
test('factory mode applies package and never invents verified products', () => {
  const c = normalize({
    trimMode: 'Match My Truck',
    trim: { grille: 'Black' },
  });
  assert.equal(c.trim.grille, 'Chrome');
  for (const v of vehicles)
    assert.ok(v.packages.every((p) => p.verified === false));
  for (const w of wheelCatalog) {
    assert.equal(w.sku, null);
    assert.equal(w.diameter, null);
    assert.equal(w.productUrl, null);
  }
});
test('K5 top-off has a distinct interior state and roof color choices', () => {
  const v = vehicles.find((v) => v.model === 'K5');
  const c = defaultConfiguration(v);
  const on = renderSvg({ ...c, roof: 'White top' }, 'side');
  const off = renderSvg({ ...c, roof: 'Top off' }, 'side');
  assert.notEqual(on, off);
  assert.ok(off.includes('/top-off/side/studio.png'));
  assert.ok(on.includes('/top-on/side/studio.png'));
  assert.notEqual(renderSvg({ ...c, roof: 'Black top' }, 'side'), on);
});

test('quote email retains complete selections and long customer messages without adding recipients', () => {
  const configuration = defaultConfiguration(
    vehicles.find((v) => v.model === 'F-150' && v.year === 1979),
  );
  const description =
    'Paint & suspension = priority.\n' + 'Detailed project notes. '.repeat(150);
  const result = prepareQuoteEmail({
    buildNumber: 'AZST-test',
    configuration,
    photoCount: 2,
    contact: { name: 'Test & Example', email: 'test@example.com', description },
  });
  assert.ok(result.subject.includes('1979 Ford F-150'));
  assert.ok(result.body.includes(description));
  assert.ok(result.body.includes('2 truck photos separately'));
  assert.ok(result.body.includes(configuration.color));
  const mail = new URL(result.href);
  assert.equal(mail.pathname, quoteRecipient);
  assert.equal(mail.searchParams.has('bcc'), false);
  assert.equal(mail.searchParams.has('body'), false);
  assert.ok(result.href.length < 1800);
});

test('downloaded artwork is self-contained and rejects invalid image responses', async () => {
  const input =
    '<svg><image href="/designer/study/body.png"/><image href="/designer/study/body.png"/></svg>';
  let calls = 0;
  const output = await embedArtwork(input, async () => {
    calls++;
    return 'data:image/png;base64,AAAA';
  });
  assert.equal(calls, 1);
  assert.equal(output.includes('/designer/'), false);
  assert.equal((output.match(/data:image\/png/g) || []).length, 2);
  await assert.rejects(
    embedArtwork(input, async () => '<html>Not found</html>'),
  );
  await assert.rejects(
    embedArtwork(
      '<image href="/designer/../private.png"/>',
      async () => 'data:image/png;base64,AAAA',
    ),
  );
});

test('all K5 years retain colors and embed the paired studio artwork offline', async () => {
  for (const year of [1969, 1970, 1971, 1972]) {
  for (const roof of ['White top', 'Black top', 'Body-color top', 'Top off']) {
    const c = normalize({ vehicleId: `Chevrolet-K5-${year}`, roof, color: '#386c47', secondaryColor: '#e8dfca', paintMode: 'Two-tone' });
    assert.equal(c.roof, roof);
    assert.equal(c.twoToneStyle, 'Center band');
    assert.deepEqual(readShare(shareHash(c)), c);
    for (const view of views) {
      const svg = renderSvg(c, view);
      const version = ['side', 'front-quarter'].includes(view) ? 7 : roof === 'Top off' ? 5 : 6;
      assert.ok(svg.includes(`chevrolet-k5-${year <= 1970 ? 1970 : 1972}-color-v${version}`));
      assert.ok(svg.includes(`/${roof === 'Top off' ? 'top-off' : 'top-on'}/${view}/studio.png`));
      assert.notEqual(svg, renderSvg({ ...c, color: '#000000' }, view));
      assert.notEqual(svg, renderSvg({ ...c, roof: roof === 'Top off' ? 'White top' : 'Top off' }, view));
      const embedded = await embedArtwork(svg, async (path) => {
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
    }
  }
  }
});

test('K5 ride-height transitions offer only wheels with matching roof and stance artwork', () => {
  const stockWheels = ['street-temp', 'baja-polished', 'baja-black', 'kmc-impact-monoblock-machined', 'kmc-impact-beadlock-machined'];
  const streetWheels = ['street-temp', 'torq-thrust-18', 'torq-thrust-20', 'rocket-attack-18', 'rocket-attack-20'];
  for (const vehicle of vehicles.filter((v) => v.model === 'K5' && v.year <= 1975)) {
    const initial = defaultConfiguration(vehicle);
    assert.equal(initial.stance, 'stock');
    assert.equal(initial.wheelId, 'street-temp');
    assert.equal(summary(initial)['Ride height'], 'As pictured');
    assert.equal(summary(initial).Wheels, 'Stock');
    assert.equal(summary(initial).Tires, 'As pictured; size to be discussed');
    for (const roof of vehicle.roofOptions) {
      assert.deepEqual(availableWheelIds(vehicle, { stance: 'stock', roof }), [...stockWheels, coysC70.id]);
      for (const stance of ['drop2', 'drop4', 'frame']) {
        assert.deepEqual(availableWheelIds(vehicle, { stance, roof }), [...streetWheels, coysC70.id]);
        for (const wheelId of stockWheels.slice(1)) {
          const lowered = normalize({ ...initial, direction: 'Lifted', roof, stance, wheelId });
          assert.equal(lowered.wheelId, 'street-temp');
          assert.equal(lowered.direction, 'Lowered');
          assert.equal(summary(lowered).Wheels, 'Street wheels');
          assert.equal(summary(lowered).Tires, 'Street tires; size to be discussed');
        }
        for (const wheelId of streetWheels.slice(1)) {
          const selected = normalize({ ...initial, roof, stance, wheelId });
          assert.equal(selected.wheelId, wheelId);
          assert.equal(normalize({ ...selected, stance: 'stock' }).wheelId, 'street-temp');
          assert.equal(normalize({ ...selected, stance: stance === 'drop2' ? 'drop4' : 'drop2' }).wheelId, wheelId);
          assert.equal(normalize({ ...selected, roof: roof === 'Top off' ? 'White top' : 'Top off' }).wheelId, wheelId);
        }
      }
      for (const stance of ['drop6', 'lift3', 'lift6', 'unknown']) {
        const c = normalize({ ...initial, direction: 'Lifted', roof, stance, wheelId: 'baja-black' });
        assert.equal(c.stance, 'stock');
        assert.equal(c.wheelId, 'baja-black');
      }
    }
  }
  const partial = structuredClone(vehicles.find((v) => v.model === 'K5'));
  delete partial.views.front.studio.openTopWheelScenes['rocket-attack-20'].drop4;
  assert.ok(!availableWheelIds(partial, { stance: 'drop4', roof: 'Top off' }).includes('rocket-attack-20'));
  assert.ok(availableWheelIds(partial, { stance: 'drop4', roof: 'White top' }).includes('rocket-attack-20'));
});

test('all lowered K5 years retain street wheels and roof-specific paint layers in drafts, shares and exports', async () => {
  const { readDraft, draftKey } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let savedDraft;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, draftKey); return savedDraft; },
  } });
  try {
    for (const year of [1969, 1970, 1971, 1972])
    for (const roof of ['White top', 'Black top', 'Body-color top', 'Top off'])
    for (const [stance, label] of [['drop2', '2″ lower'], ['drop4', '4″ lower'], ['frame', 'Laying frame']])
    for (const wheelId of ['street-temp', 'torq-thrust-18', 'torq-thrust-20', 'rocket-attack-18', 'rocket-attack-20'])
    for (const paintMode of ['Solid', 'Two-tone']) {
      const input = {
        vehicleId: `Chevrolet-K5-${year}`, roof, stance, wheelId, paintMode,
        color: '#386c47', secondaryColor: '#e8dfca', finish: paintMode === 'Solid' ? 'Gloss' : 'Satin',
      };
      const c = normalize(input);
      const expected = { ...input, vehicleId: year < 1971 ? 'Chevrolet-K5-1969-1970' : 'Chevrolet-K5-1971-1972' };
      for (const [key, value] of Object.entries(expected)) assert.equal(c[key], value);
      assert.equal(c.direction, 'Lowered');
      assert.equal(summary(c)['Ride height'], label);
      assert.equal(summary(c)['K5 roof'], roof);
      assert.deepEqual(readShare(shareHash(c)), c);
      savedDraft = JSON.stringify(input);
      assert.deepEqual(readDraft(), c);
      const sourceYear = year <= 1970 ? 1970 : 1972;
      const top = roof === 'Top off' ? 'top-off' : 'top-on';
      for (const view of views) {
        const repairedRoof = top === 'top-on' && stance === 'frame' && view === 'rear-quarter';
        const root = `/designer/studio/chevrolet-k5-${sourceYear}-street-stance-v${repairedRoof ? 4 : 3}/${top}/${stance}/${view}`;
        const scene = wheelId === 'street-temp' ? `${root}/studio.png`
          : `/designer/wheels/chevrolet-k5-${sourceYear}-${wheelId.startsWith('torq-thrust') ? 'torq' : 'rocket-attack'}-v${repairedRoof ? 5 : 4}/${top}/${wheelId.slice(-2)}/${stance}/${view}.png`;
        const svg = renderSvg(c, view);
        assert.ok(svg.includes(scene));
        for (const file of ['paint-texture', 'paint-mask', 'center-band-mask', 'cab-mask', 'roof-mask'])
          assert.ok(svg.includes(`${root}/${file}.png`));
        assert.ok(!svg.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
        assert.ok(!svg.includes('-color-v') && !svg.includes('-baja-') && !svg.includes('-kmc-impact-'));
        assert.notEqual(svg, renderSvg({ ...c, color: '#992200' }, view));
        if (paintMode === 'Two-tone') assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#114477' }, view));
        assert.notEqual(svg, renderSvg({ ...c, roof: roof === 'Top off' ? 'Body-color top' : 'Top off' }, view));
        if (year === sourceYear && ['White top', 'Top off'].includes(roof) && paintMode === 'Two-tone') {
          const embedded = await embedArtwork(svg, async (path) => {
            const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
            assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
            assert.equal(bytes.readUInt32BE(16), 768);
            assert.equal(bytes.readUInt32BE(20), 512);
            return `data:image/png;base64,${bytes.toString('base64')}`;
          });
          assert.ok(!embedded.includes('/designer/'));
        }
      }
    }
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
});

test('1973–1975 K5 selections retain independent roof, height and wheel artwork in saved builds and exports', async () => {
  const { readDraft, draftKey } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const stockWheels = {
    'street-temp': null, 'baja-polished': 'baja', 'baja-black': 'baja-black',
    'kmc-impact-monoblock-machined': 'kmc-impact-monoblock',
    'kmc-impact-beadlock-machined': 'kmc-impact-beadlock',
  };
  const streetWheels = ['street-temp', 'torq-thrust-18', 'torq-thrust-20', 'rocket-attack-18', 'rocket-attack-20'];
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let savedDraft;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, draftKey); return savedDraft; },
  } });
  const exportedAssets = new Set();
  try {
    for (const years of ['1973-1974', '1975']) {
      const vehicle = vehicles.find((v) => v.id === `Chevrolet-K5-${years}`);
      assert.ok(vehicle);
      assert.equal(vehicle.year, Number(years.slice(0, 4)));
      assert.equal(vehicle.yearEnd, years === '1973-1974' ? 1974 : undefined);
      const initial = defaultConfiguration(vehicle);
      assert.equal(initial.stance, 'stock');
      assert.equal(initial.wheelId, 'street-temp');
      assert.equal(initial.roof, 'White top');
      assert.equal(initial.color, '#176572');
      assert.equal(initial.secondaryColor, '#f1eee5');
      assert.equal(initial.paintMode, 'Two-tone');
      assert.equal(initial.twoToneStyle, 'Center band');
      assert.equal(summary(initial)['Ride height'], 'As pictured');
      assert.equal(summary(initial).Interior, 'Blue upholstery and a white roll bar');
      for (const roof of ['White top', 'Black top', 'Body-color top', 'Top off'])
      for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
      for (const wheelId of stance === 'stock' ? Object.keys(stockWheels) : streetWheels)
      for (const paintMode of ['Solid', 'Two-tone']) {
        const c = normalize({ ...initial, roof, stance, wheelId, paintMode,
          color: '#386c47', secondaryColor: '#e8dfca', finish: paintMode === 'Solid' ? 'Gloss' : 'Satin' });
        assert.equal(c.vehicleId, vehicle.id);
        assert.equal(c.stance, stance);
        assert.equal(c.wheelId, wheelId);
        assert.equal(c.roof, roof);
        assert.deepEqual(availableWheelIds(vehicle, c), [...(stance === 'stock' ? Object.keys(stockWheels) : streetWheels), coysC70.id]);
        assert.deepEqual(readShare(shareHash(c)), c);
        savedDraft = JSON.stringify(c);
        assert.deepEqual(readDraft(), c);
        assert.equal(summary(c).Vehicle, `${years.replace('-', '–')} Chevrolet K5`);
        const top = roof === 'Top off' ? 'top-off' : 'top-on';
        for (const view of views) {
          const root = stance === 'stock'
            ? `/designer/studio/chevrolet-k5-${years}-color-v2/${top}/${view}`
            : `/designer/studio/chevrolet-k5-${years}-street-stance-v2/${top}/${stance}/${view}`;
          const svg = renderSvg(c, view);
          const replacement = wheelId !== 'street-temp';
          const faces = replacement && view !== 'front';
          const grounded = stance !== 'stock' && view !== 'front';
          const reference = !replacement || faces ? `${root}/studio.png`
            : stance === 'stock' ? `/designer/wheels/chevrolet-k5-${years}-${stockWheels[wheelId]}-v1/${top}/front.png`
            : `/designer/wheels/chevrolet-k5-${years}-${wheelId.startsWith('torq-thrust') ? 'torq' : 'rocket-attack'}-v1/${top}/${wheelId.slice(-2)}/${stance}/front.png`;
          assert.ok(svg.includes(`data-layer="reference-artwork" href="${reference}"`));
          assert.equal(svg.includes('data-layer="grounded-wheels"'), grounded);
          assert.equal(svg.includes('data-layer="wheel-faces"'), faces);
          if (grounded) {
            assert.ok(svg.includes(`/designer/studio/chevrolet-k5-${years}-color-v2/${top}/${view}/studio.png`));
            const offsets = { side: [10, 20, 77], 'front-quarter': [12, 24, 88], 'rear-quarter': [11, 22, 80] };
            const offset = offsets[view][['drop2', 'drop4', 'frame'].indexOf(stance)];
            assert.ok(svg.includes(`transform="translate(0 ${offset})"`));
          }
          if (faces) {
            const centers = {
              side: [[133.6, 339.6], [576.7, 339.6]],
              'front-quarter': [[389.3, 368.8], [657.3, 321.4]],
              'rear-quarter': [[421.2, 343.4], [690.2, 306.2]],
            };
            assert.equal(svg.match(/<use href="#truck-rims"/g)?.length, 2);
            for (const [x, y] of centers[view]) assert.ok(svg.includes(`<ellipse cx="${x}" cy="${y}"`));
            const pack = vehicle.views[view].studio;
            const scenes = roof === 'Top off' ? pack.openTopWheelScenes : pack.wheelScenes;
            const source = scenes[wheelId][stance];
            assert.ok(svg.includes(`id="truck-rims" href="${source}"`));
            if (grounded) {
              assert.ok(source.includes(wheelId.startsWith('torq-') ? '-torq-' : '-rocket-attack-'));
              assert.ok(source.includes(`/${wheelId.slice(-2)}/stock/`));
            }
          }
          for (const file of ['paint-texture', 'paint-mask', 'center-band-mask', 'cab-mask', 'roof-mask'])
            assert.ok(svg.includes(`${root}/${file}.png`));
          assert.ok(!svg.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
          assert.ok(!svg.includes('chevrolet-k5-1970-') && !svg.includes('chevrolet-k5-1972-'));
          assert.notEqual(svg, renderSvg({ ...c, color: '#dd5500' }, view));
          assert.notEqual(svg, renderSvg({ ...c, roof: roof === 'Top off' ? 'White top' : 'Top off' }, view));
          if (paintMode === 'Two-tone') assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#111111' }, view));
          else assert.equal(svg, renderSvg({ ...c, secondaryColor: '#111111' }, view));
          if (['White top', 'Top off'].includes(roof) && paintMode === 'Two-tone') {
            const embedded = await embedArtwork(svg, async (path) => {
              exportedAssets.add(path);
              const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
              if (path.endsWith('.webp')) {
                assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
                assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
                assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ');
                assert.equal(bytes.readUInt16LE(26) & 0x3fff, 1536);
                assert.equal(bytes.readUInt16LE(28) & 0x3fff, 1024);
                return `data:image/webp;base64,${bytes.toString('base64')}`;
              }
              assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
              assert.equal(bytes.readUInt32BE(16), 768);
              assert.equal(bytes.readUInt32BE(20), 512);
              return `data:image/png;base64,${bytes.toString('base64')}`;
            });
            assert.ok(!embedded.includes('/designer/'));
          }
        }
      }
    }
    // Six base layers per truck, top, stance and view, plus head-on wheel
    // scenes, three angles of 4WD rims and two angles of street rims.
    assert.equal(exportedAssets.size, 64 * 6 + 64 + 3 * 4 + 2 * 4);
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
});

test('1973–1975 K5 trim corrections preserve source artwork, Rocker paint and open-top framing', () => {
  for (const year of ['1973-1974', '1975'])
  for (const top of ['top-on', 'top-off'])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
  for (const view of views) {
    const family = `/designer/studio/chevrolet-k5-${year}`;
    const root = (version) => stance === 'stock'
      ? `${family}-color-v${version}/${top}/${view}`
      : `${family}-street-stance-v${version}/${top}/${stance}/${view}`;
    const files = ['studio', 'paint-texture', 'rocker-mask'];
    if (top === 'top-off' || view === 'rear-quarter')
      files.push('paint-mask', 'roof-mask', 'cab-mask');
    if (view === 'rear-quarter' || view === 'front') files.push('center-band-mask');
    for (const file of files) {
      const original = readFileSync(new URL(`../public${root(1)}/${file}.png`, import.meta.url));
      const updated = readFileSync(new URL(`../public${root(2)}/${file}.png`, import.meta.url));
      assert.deepEqual(updated, original, `Unrelated artwork changed: ${root(2)}/${file}`);
    }
  }
});

test('1979 Bronco wheels and rear hardtops retain paint and saved choices in every exported view', async () => {
  const { readDraft, draftKey } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const bronco = vehicles.find((vehicle) => vehicle.id === 'Ford-Bronco-1979');
  const wheelChoices = {
    'street-temp': ['Stock', null],
    'baja-polished': ['American Racing Baja · Polished', 'baja'],
    'baja-black': ['American Racing Baja - Black', 'baja-black'],
    'kmc-impact-monoblock-machined': ['KMC Impact Forged Monoblock - Raw Machined', 'kmc-impact-monoblock'],
    'kmc-impact-beadlock-machined': ['KMC Impact Forged Beadlock - Raw Machined', 'kmc-impact-beadlock'],
  };
  assert.ok(bronco);
  assert.equal(vehicles.filter((vehicle) => vehicle.manufacturer === 'Ford').length, 5);
  assert.equal(vehicles.filter((vehicle) => vehicle.model === 'C10').length, 11);
  assert.deepEqual(vehicles.filter((vehicle) => vehicle.model === 'Bronco').map((vehicle) => vehicle.year), [1979]);
  assert.deepEqual(bronco.directions, ['Lifted']);
  assert.deepEqual(bronco.roofOptions, ['White top', 'Black top', 'Body-color top', 'Top off']);
  assert.equal(bronco.contrastingRoof, false);
  const initial = defaultConfiguration(bronco);
  assert.equal(initial.paintMode, 'Two-tone');
  assert.equal(initial.color, '#1f4e73');
  assert.equal(initial.secondaryColor, '#e5e7e7');
  assert.equal(initial.roof, 'White top');
  assert.equal(initial.contrastRoof, false);
  assert.equal(initial.wheelId, 'street-temp');
  assert.equal(initial.stance, 'stock');
  assert.equal(summary(initial).Wheels, 'Stock');
  assert.equal(summary(initial)['Ride height'], 'As pictured (lifted)');
  assert.equal(summary(initial).Interior, 'Black vinyl upholstery');
  assert.equal(normalize({ ...initial, roof: 'Unsupported top' }).roof, 'White top');
  const invalid = normalize({ ...initial, direction: 'Lowered', stance: 'frame', wheelId: 'torq-thrust-20', contrastRoof: true, cabPaint: 'Roof and pillars' });
  assert.equal(invalid.direction, 'Lifted');
  assert.equal(invalid.stance, 'stock');
  assert.equal(invalid.wheelId, 'street-temp');
  assert.equal(invalid.contrastRoof, false);
  assert.equal(invalid.cabPaint, 'Roof only');
  for (const view of views) assert.equal(renderSvg(invalid, view), renderSvg(initial, view));
  for (const roof of bronco.roofOptions) {
    assert.deepEqual(availableWheelIds(bronco, { stance: 'stock', roof }), Object.keys(wheelChoices));
    assert.deepEqual(availableWheelIds(bronco, { stance: 'frame', roof }), ['street-temp']);
  }
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let savedDraft;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, draftKey); return savedDraft; },
  } });
  try {
    for (const roof of bronco.roofOptions)
    for (const [wheelId, [wheelLabel, wheelPack]] of Object.entries(wheelChoices))
    for (const paintMode of ['Solid', 'Two-tone'])
    for (const finish of ['Gloss', 'Satin']) {
      const c = normalize({ ...initial, roof, wheelId, paintMode, finish, color: '#386c47', secondaryColor: '#e8dfca' });
      assert.equal(c.roof, roof);
      assert.equal(c.wheelId, wheelId);
      assert.equal(c.paintMode, paintMode);
      assert.equal(c.finish, finish);
      assert.deepEqual(readShare(shareHash(c)), c);
      savedDraft = JSON.stringify(c);
      assert.deepEqual(readDraft(), c);
      assert.equal(summary(c).Vehicle, '1979 Ford Bronco');
      assert.equal(summary(c).Wheels, wheelLabel);
      assert.equal(summary(c)['Rear hardtop'], roof);
      assert.equal(summary(c)['Front cab roof'], 'Body color (fixed steel roof)');
      assert.equal(summary(c)['Cab paint coverage'], 'Body color');
      assert.ok(!Object.hasOwn(summary(c), 'K5 roof'));
      for (const view of views) {
        const pack = bronco.views[view].studio;
        assert.equal(pack.stanceRoots, undefined);
        assert.equal(pack.root, `/designer/studio/ford-bronco-1979-color-v4/top-on/${view}`);
        assert.equal(pack.openTopRoot, `/designer/studio/ford-bronco-1979-color-v${view === 'rear-quarter' ? 5 : 4}/top-off/${view}`);
        const root = roof === 'Top off' ? pack.openTopRoot : pack.root;
        const scene = wheelPack
          ? `/designer/wheels/ford-bronco-1979-${wheelPack}-v${roof === 'Top off' && view === 'rear-quarter' ? 3 : view === 'front-quarter' ? 2 : 1}/${roof === 'Top off' ? 'top-off' : 'top-on'}/${view}.png`
          : `${root}/studio.png`;
        const svg = renderSvg(c, view);
        assert.ok(svg.includes(`data-layer="reference-artwork" href="${scene}"`));
        assert.ok(svg.includes(`${root}/paint-mask.png`));
        assert.ok(svg.includes(`${root}/roof-mask.png`));
        assert.ok(!svg.includes(`/${roof === 'Top off' ? 'top-on' : 'top-off'}/`));
        assert.equal(Boolean(pack.detailOverlay), view !== 'front');
        if (pack.detailOverlay) {
          assert.equal(pack.detailOverlay.file, '/designer/studio/ford-bronco-1979-color-v2/wheel-details.png');
          assert.equal(pack.detailOverlay.baseSceneOnly, true);
        }
        const hasStockDetails = !wheelPack && Boolean(pack.detailOverlay);
        if (hasStockDetails) {
          assert.ok(svg.includes(`href="${pack.detailOverlay.file}"`));
          assert.ok(svg.indexOf('data-layer="detail-overlay"') > svg.indexOf('data-layer="roof"'));
          const wheelDetails = (image) => image.slice(image.indexOf('<g data-layer="detail-overlay">'));
          assert.equal(wheelDetails(svg), wheelDetails(renderSvg({ ...c, color: '#dd5500', secondaryColor: '#111111', finish: finish === 'Gloss' ? 'Satin' : 'Gloss' }, view)));
          assert.equal(wheelDetails(svg), wheelDetails(renderSvg({ ...c, roof: roof === 'Top off' ? 'White top' : 'Top off' }, view)));
        } else {
          assert.ok(!svg.includes('data-layer="detail-overlay"'));
          assert.ok(!svg.includes('/wheel-details.png'));
        }
        assert.ok(!svg.includes('ford-f150-') && !svg.includes('ford-f100-') && !svg.includes('chevrolet-k5-'));
        assert.notEqual(svg, renderSvg({ ...c, roof: roof === 'Top off' ? 'White top' : 'Top off' }, view));
        assert.equal(svg, renderSvg({ ...c, contrastRoof: true, roofColor: '#ff00ff', cabPaint: 'Roof and pillars' }, view));
        assert.notEqual(svg, renderSvg({ ...c, color: '#dd5500' }, view));
        if (paintMode === 'Two-tone') assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#111111' }, view));
        else assert.equal(svg, renderSvg({ ...c, secondaryColor: '#111111' }, view));
        const loaded = [];
        const embedded = await embedArtwork(svg, async (path) => {
          loaded.push(path);
          const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
          assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
          const overlay = path === pack.detailOverlay?.file;
          assert.equal(bytes.readUInt32BE(16), overlay ? 1536 : 768);
          assert.equal(bytes.readUInt32BE(20), overlay ? 1024 : 512);
          return `data:image/png;base64,${bytes.toString('base64')}`;
        });
        assert.ok(!embedded.includes('/designer/'));
        assert.ok(loaded.includes(scene));
        assert.equal(loaded.includes(pack.detailOverlay?.file), hasStockDetails);
      }
    }
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
});

test('Bronco and F-100 two-tone trim packs preserve every non-band artwork layer', () => {
  const roots = [];
  for (const year of [1978, 1979])
  for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
  for (const view of views) {
    const family = `/designer/studio/ford-f100-${year}`;
    roots.push(stance === 'stock'
      ? [`${family}-color-v1/${view}`, `${family}-color-v2/${view}`]
      : [`${family}-stance-v1/${stance}/${view}`, `${family}-stance-v2/${stance}/${view}`]);
  }
  for (const top of ['top-on', 'top-off'])
  for (const view of views) roots.push([
    `/designer/studio/ford-bronco-1979-color-v${top === 'top-off' || view === 'front' ? 2 : 3}/${top}/${view}`,
    `/designer/studio/ford-bronco-1979-color-v4/${top}/${view}`,
  ]);
  assert.equal(roots.length, 40);
  for (const [previous, current] of roots) {
    for (const file of ['studio', 'paint-texture', 'paint-mask', 'cab-mask', 'roof-mask']) {
      const original = readFileSync(new URL(`../public${previous}/${file}.png`, import.meta.url));
      const updated = readFileSync(new URL(`../public${current}/${file}.png`, import.meta.url));
      assert.deepEqual(updated, original, `Only center-band coverage may change: ${current}/${file}.png`);
    }
    const band = readFileSync(new URL(`../public${current}/center-band-mask.png`, import.meta.url));
    assert.equal(band.subarray(1, 4).toString(), 'PNG');
    assert.equal(band.readUInt32BE(16), 768);
    assert.equal(band.readUInt32BE(20), 512);
  }
});

test('F-100 laying-frame wheel cleanup preserves all five paint layers including the refined two-tone band', () => {
  for (const year of [1978, 1979]) {
    const vehicle = vehicles.find((v) => v.id === `Ford-F-100-${year}`);
    for (const view of views) {
      const root = vehicle.views[view].studio.stanceRoots.frame;
      assert.equal(root, `/designer/studio/ford-f100-${year}-stance-v3/frame/${view}`);
      for (const file of ['paint-texture', 'paint-mask', 'center-band-mask', 'cab-mask', 'roof-mask']) {
        const original = readFileSync(new URL(`../public/designer/studio/ford-f100-${year}-stance-v2/frame/${view}/${file}.png`, import.meta.url));
        const current = readFileSync(new URL(`../public${root}/${file}.png`, import.meta.url));
        assert.deepEqual(current, original, `Laying-frame wheel cleanup must preserve ${year}/${view}/${file}`);
      }
    }
  }
});

test('1979 F-100 finishes preserve two-tone and cab colors across shares and exports', async () => {
  const vehicle = vehicles.find((v) => v.id === 'Ford-F-100-1979');
  assert.equal(defaultConfiguration(vehicle).paintMode, 'Solid');
  const c = normalize({ vehicleId: vehicle.id, color: '#226644', secondaryColor: '#ddeeff', roofColor: '#eeddaa', finish: 'Satin', paintMode: 'Two-tone', contrastRoof: true });
  assert.equal(c.paintMode, 'Two-tone');
  assert.equal(c.contrastRoof, true);
  assert.equal(c.cabPaint, 'Roof and pillars');
  assert.equal(c.twoToneStyle, 'Center band');
  assert.equal(c.color, '#226644');
  assert.deepEqual(readShare(shareHash(c)), c);
  for (const view of views) {
    const svg = renderSvg(c, view);
    assert.ok(svg.includes('/ford-f100-1979-color-v2/'));
    assert.notEqual(svg, renderSvg({ ...c, color: '#ff0000' }, view));
    assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#000000' }, view));
    assert.notEqual(svg, renderSvg({ ...c, roofColor: '#000000' }, view));
    const solid = normalize({ ...c, paintMode: 'Solid', contrastRoof: false });
    assert.equal(solid.paintMode, 'Solid');
    assert.equal(solid.contrastRoof, false);
    assert.equal(renderSvg(solid, view), renderSvg({ ...solid, secondaryColor: '#000000', roofColor: '#000000' }, view));
    for (const file of ['studio.png', 'paint-texture.png', 'paint-mask.png']) {
      const previous = readFileSync(new URL(`../public/designer/studio/ford-f100-1979-solid-v2/${view}/${file}`, import.meta.url));
      const current = readFileSync(new URL(`../public/designer/studio/ford-f100-1979-color-v2/${view}/${file}`, import.meta.url));
      assert.deepEqual(current, previous, `Existing solid appearance must be preserved: ${view}/${file}`);
    }
    const embedded = await embedArtwork(svg, async (path) => {
      const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
      assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
      assert.equal(bytes.readUInt32BE(16), 768);
      assert.equal(bytes.readUInt32BE(20), 512);
      return `data:image/png;base64,${bytes.toString('base64')}`;
    });
    assert.ok(!embedded.includes('/designer/'));
  }
});

test('1979 F-150 finishes preserve two-tone and cab colors without changing approved solid artwork', async () => {
  const vehicle = vehicles.find((v) => v.id === 'Ford-F-150-1979');
  const initial = defaultConfiguration(vehicle);
  assert.equal(initial.paintMode, 'Solid');
  assert.equal(initial.contrastRoof, false);
  assert.equal(initial.color, '#1678ba');
  const c = normalize({ vehicleId: vehicle.id, color: '#226644', secondaryColor: '#ddeeff', roofColor: '#eeddaa', finish: 'Satin', paintMode: 'Two-tone', contrastRoof: true });
  assert.equal(c.paintMode, 'Two-tone');
  assert.equal(c.contrastRoof, true);
  assert.equal(c.cabPaint, 'Roof and pillars');
  assert.equal(c.twoToneStyle, 'Center band');
  assert.equal(c.color, '#226644');
  assert.equal(c.finish, 'Satin');
  assert.equal(c.secondaryColor, '#ddeeff');
  assert.equal(c.roofColor, '#eeddaa');
  assert.deepEqual(readShare(shareHash(c)), c);
  const sources = new Set();
  for (const view of views) {
    const svg = renderSvg(c, view);
    assert.ok(svg.includes('/ford-f150-1979-color-v1/'));
    assert.notEqual(svg, renderSvg({ ...c, color: '#ff0000' }, view));
    assert.notEqual(svg, renderSvg({ ...c, finish: 'Gloss' }, view));
    assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#ff00ff' }, view));
    assert.notEqual(svg, renderSvg({ ...c, roofColor: '#ffff00' }, view));
    const solid = normalize({ ...c, paintMode: 'Solid', contrastRoof: false });
    assert.equal(solid.paintMode, 'Solid');
    assert.equal(solid.contrastRoof, false);
    assert.equal(renderSvg(solid, view), renderSvg({ ...solid, secondaryColor: '#ff00ff', roofColor: '#ffff00' }, view));
    for (const file of ['studio.png', 'paint-texture.png', 'paint-mask.png']) {
      const previous = readFileSync(new URL(`../public/designer/studio/ford-f150-1979-solid-v1/${view}/${file}`, import.meta.url));
      const current = readFileSync(new URL(`../public/designer/studio/ford-f150-1979-color-v1/${view}/${file}`, import.meta.url));
      assert.deepEqual(current, previous, `Existing solid appearance must be preserved: ${view}/${file}`);
    }
    const embedded = await embedArtwork(svg, async (path) => {
      const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
      assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
      assert.equal(bytes.readUInt32BE(16), 768);
      assert.equal(bytes.readUInt32BE(20), 512);
      if (path.endsWith('/studio.png')) sources.add(bytes.toString('base64'));
      return `data:image/png;base64,${bytes.toString('base64')}`;
    });
    assert.ok(!embedded.includes('/designer/'));
  }
  assert.equal(sources.size, 4);
});

test('square-body K10 groups retain their own paint, artwork and summaries', () => {
  for (const [first, last, version, color, contrastRoof] of [
    [1973, 1974, 'v5', '#237cae', true],
    [1975, 1976, 'v3', '#d34b20', false],
    [1977, 1979, 'v3', '#c4a574', true],
    [1980, undefined, 'v2', '#1678ba', false],
    [1981, 1982, 'v2', '#e5e7e7', false],
    [1983, 1984, 'v2', '#263d58', false],
    [1985, 1987, 'v2', '#17191c', false],
  ]) {
    const years = last ? `${first}-${last}` : `${first}`;
    const label = last ? `${first}–${last}` : `${first}`;
    const group = vehicles.find((v) => v.id === `Chevrolet-K10-${years}`);
    assert.equal(group.label, `${label} K10`);
    assert.equal(group.yearEnd, last);
    if (last) assert.ok(!vehicles.some((v) => [`Chevrolet-K10-${first}`, `Chevrolet-K10-${last}`].includes(v.id)));
    const initial = defaultConfiguration(group);
    assert.equal(initial.paintMode, [1980, 1981, 1985].includes(first) ? 'Solid' : 'Two-tone');
    assert.equal(initial.color, color);
    assert.equal(initial.contrastRoof, contrastRoof);
    if (first === 1977) {
      assert.equal(initial.secondaryColor, '#f1eee5');
      assert.equal(initial.roofColor, initial.secondaryColor);
      assert.equal(group.referencePaint.label, 'Tan / white reference look');
    }
    if (first === 1983) {
      assert.equal(initial.secondaryColor, '#b8bec5');
      assert.equal(group.referencePaint.label, 'Navy / silver reference look');
    }
    if (first === 1985) {
      assert.equal(group.referencePaint.label, 'Black reference look');
      assert.equal(group.referencePaint.paintMode, 'Solid');
      assert.equal(initial.secondaryColor, '#b8bec5');
    }
    for (const paintMode of ['Solid', 'Two-tone']) {
      const c = normalize({ ...initial, paintMode, contrastRoof: paintMode === 'Two-tone', color: '#3c6254', secondaryColor: '#f1eee5' });
      assert.deepEqual(readShare(shareHash(c)), c);
      assert.equal(summary(c).Vehicle, `${label} Chevrolet K10`);
      if (c.contrastRoof) assert.equal(summary(c)['Cab paint coverage'], 'Roof and cab back; door window frames stay body color');
      for (const view of views) {
        const svg = renderSvg(c, view);
        assert.ok(svg.includes(`/chevrolet-k10-${years}-color-${version}/`));
        if (paintMode === 'Solid') assert.equal(svg, renderSvg({ ...c, secondaryColor: '#ff00ff', roofColor: '#ff00ff' }, view));
        else assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#ff00ff' }, view));
      }
    }
  }
});

test('square-body C10 groups use independent 2WD art and keep their defaults, paint and cab coverage', () => {
  const groups = [
    ['1973-1974', 1973, 1974, '#237cae', 'Two-tone', true],
    ['1975-1976', 1975, 1976, '#d34b20', 'Two-tone', false],
    ['1977-1979', 1977, 1979, '#c4a574', 'Two-tone', true],
    ['1980', 1980, undefined, '#1678ba', 'Solid', false],
    ['1981-1982', 1981, 1982, '#e5e7e7', 'Solid', false],
    ['1983-1984', 1983, 1984, '#263d58', 'Two-tone', false],
    ['1985-1987', 1985, 1987, '#17191c', 'Solid', false],
  ];
  assert.deepEqual(vehicles.filter((v) => v.model === 'C10' && v.year >= 1973).map((v) => v.id),
    groups.map(([years]) => `Chevrolet-C10-${years}`));
  for (const [years, first, last, color, paintMode, contrastRoof] of groups) {
    const vehicle = vehicles.find((v) => v.id === `Chevrolet-C10-${years}`);
    const source = vehicles.find((v) => v.id === `Chevrolet-K10-${years}`);
    assert.equal(vehicle.year, first);
    assert.equal(vehicle.yearEnd, last);
    assert.equal(vehicle.label, `${years.replace('-', '–')} C10`);
    assert.deepEqual(vehicle.directions, ['Lowered']);
    if (last) assert.ok(!vehicles.some((v) => [`Chevrolet-C10-${first}`, `Chevrolet-C10-${last}`].includes(v.id)));
    const initial = defaultConfiguration(vehicle);
    assert.equal(initial.color, color);
    assert.equal(initial.paintMode, paintMode);
    assert.equal(initial.contrastRoof, contrastRoof);
    assert.equal(initial.stance, 'stock');
    assert.equal(initial.wheelId, 'street-temp');
    assert.equal(summary(initial)['Ride height'], 'Stock');
    assert.equal(summary(initial).Tires, 'Street tires; size to be discussed');
    assert.equal(normalize({ ...initial, direction: 'Lifted', stance: 'lift6', wheelId: 'baja-polished' }).direction, 'Lowered');
    assert.equal(normalize({ ...initial, stance: 'lift6', wheelId: 'baja-polished' }).stance, 'stock');
    assert.equal(normalize({ ...initial, wheelId: 'baja-polished' }).wheelId, 'street-temp');
    for (const view of views) {
      const pack = vehicle.views[view].studio;
      assert.notEqual(vehicle.views[view], source.views[view]);
      assert.notEqual(pack, source.views[view].studio);
      assert.equal(pack.root, `/designer/studio/chevrolet-c10-${years}-color-v1/${view}`);
      assert.equal(pack.cabMaskExtension, undefined, 'C10 cab corrections are baked into its stance-specific masks');
      for (const [stance, root] of Object.entries(pack.stanceRoots)) {
        assert.equal(root, `/designer/studio/chevrolet-c10-${years}-stance-v1/${stance}/${view}`);
      }
      for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
        const scene = `/designer/wheels/chevrolet-c10-${years}-stock-rally-v1/${stance}/${view}.png`;
        assert.equal(pack.wheelScenes['street-temp'][stance], scene);
        const stock = normalize({ ...initial, stance });
        assert.deepEqual(readShare(shareHash(stock)), stock);
        const svg = renderSvg(stock, view);
        assert.ok(svg.includes(scene));
        assert.ok(svg.includes(`${pack.stanceRoots[stance] ?? pack.root}/paint-mask.png`));
        assert.ok(!svg.includes('/studio.png'));
        assert.ok(!svg.includes('data-layer="wheel-faces"'));
        for (const [style, folder] of [['torq-thrust', 'torq'], ['rocket-attack', 'rocket-attack']])
        for (const size of ['18', '20']) {
          const wheelId = `${style}-${size}`;
          const original = `/designer/wheels/chevrolet-c10-${years}-${folder}-v1/${size}/${stance}/${view}.png`;
          const wheels = renderSvg(normalize({ ...stock, wheelId }), view);
          if (view === 'side' || view === 'front') {
            assert.ok(wheels.includes(original));
            assert.ok(!wheels.includes('data-layer="wheel-faces"'));
            continue;
          }
          const donor = vehicles.find((v) => v.id === 'Chevrolet-C10-1971-1972').views['front-quarter'].studio;
          const rim = donor.wheelScenes[wheelId].stock;
          assert.ok(wheels.includes(scene) && !wheels.includes(original));
          assert.equal(wheels.split(rim).length - 1, 1);
          assert.ok(wheels.includes('-rims-arches') && wheels.includes('data-layer="wheel-faces"'));
          assert.equal(pack.wheelFaces.length, 2);
          for (const [i, { target: [x, y] }] of pack.wheelFaces.entries()) {
            const [cx, cy] = pack.rimMount.hubs[i];
            assert.ok(Math.hypot(cx - x, cy - y) < 2, 'Rim must stay centered on the stock tire');
            assert.ok(wheels.includes(`-rim-${i}-edge`));
          }
        }
      }
      const solid = normalize({ ...initial, paintMode: 'Solid', contrastRoof: false });
      assert.equal(renderSvg(solid, view), renderSvg({ ...solid, secondaryColor: '#aabbcc', roofColor: '#123456' }, view));
      const contrast = normalize({ ...initial, color: '#325577', paintMode: 'Two-tone', secondaryColor: '#f1eee5', contrastRoof: true, roofColor: '#eeeeee' });
      assert.deepEqual(readShare(shareHash(contrast)), contrast);
      assert.equal(summary(contrast)['Cab paint coverage'], 'Roof and cab back; door window frames stay body color');
      const svg = renderSvg(contrast, view);
      assert.ok(svg.includes(`${pack.root}/paint-mask.png`));
      assert.ok(!svg.includes('chevrolet-k10-'));
      assert.ok(!svg.includes('c10-1971-'));
      assert.notEqual(svg, renderSvg({ ...contrast, color: '#aa6600' }, view));
      assert.notEqual(svg, renderSvg({ ...contrast, secondaryColor: '#222222' }, view));
      assert.notEqual(svg, renderSvg({ ...contrast, roofColor: '#222222' }, view));
    }
  }
  for (const vehicle of vehicles.filter((v) => v.model !== 'C10' || v.year < 1973))
    for (const view of views) assert.equal(vehicle.views[view].studio.wheelScenes?.['street-temp'], undefined);
});

test('paired C10 years migrate legacy builds without changing paint, wheels, heights or exported artwork', async () => {
  const { readDraft, draftKey } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let savedDraft;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, draftKey); return savedDraft; },
  } });
  try {
    for (const firstYear of [1969, 1971]) {
      const groupId = `Chevrolet-C10-${firstYear}-${firstYear + 1}`;
      const vehicle = vehicles.find((v) => v.id === groupId);
      assert.ok(vehicle);
      assert.equal(vehicle.yearEnd, firstYear + 1);
      const sourceYear = firstYear === 1969 ? 1970 : 1971;
      const colorVersion = firstYear === 1969 ? 4 : 6;
      for (const inputId of [`Chevrolet-C10-${firstYear}`, `Chevrolet-C10-${firstYear + 1}`, groupId]) {
        assert.equal(resolveVehicleId(inputId), groupId);
        if (inputId !== groupId) assert.ok(!vehicles.some((v) => v.id === inputId));
        for (const wheelId of ['street-temp', ...Object.keys(vehicle.views.side.studio.wheelScenes)])
        for (const stance of ['stock', 'drop2', 'drop4', 'frame'])
        for (const paintMode of ['Solid', 'Two-tone']) {
          const selection = {
            vehicleId: inputId, color: '#38694b', secondaryColor: '#f2eee3',
            roofColor: '#ddbb88', contrastRoof: true, cabPaint: 'Roof and pillars',
            finish: 'Satin', paintMode, twoToneStyle: 'Center band', wheelId, stance,
            view: 'rear-quarter',
          };
          const c = readShare('#build=' + encodeURIComponent(JSON.stringify(selection)));
          assert.equal(c.vehicleId, groupId);
          for (const [key, value] of Object.entries(selection)) if (key !== 'vehicleId') assert.equal(c[key], value);
          savedDraft = JSON.stringify(selection);
          assert.deepEqual(readDraft(), c);
          assert.deepEqual(readShare(shareHash(c)), c);
          assert.equal(summary(c).Vehicle, `${firstYear}–${firstYear + 1} Chevrolet C10`);
          for (const view of views) {
            const svg = renderSvg(c, view);
            const root = `/designer/studio/chevrolet-c10-${sourceYear}-${stance === 'stock' ? `color-v${colorVersion}` : `stance-v1/${stance}`}/${view}`;
            assert.ok(svg.includes(`${root}/paint-mask.png`));
            assert.ok(svg.includes(wheelId === 'street-temp' ? `${root}/studio.png` : vehicle.views[view].studio.wheelScenes[wheelId][stance]));
            if (wheelId === 'rocket-attack-20' && stance === 'frame' && paintMode === 'Two-tone') {
              const embedded = await embedArtwork(svg, async (path) => {
                const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
                assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
                return `data:image/png;base64,${bytes.toString('base64')}`;
              });
              assert.ok(!embedded.includes('/designer/'));
            }
          }
        }
      }
    }
    for (const id of ['Chevrolet-C10-1969-1971', 'Chevrolet-C10-1970-1972', 'unknown', '', null, 1971])
      assert.equal(resolveVehicleId(id), undefined);
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
});

test('paired K5 years show one option per pair and preserve all four years of shared builds', () => {
  const blazers = vehicles.filter((v) => v.model === 'K5');
  assert.deepEqual(blazers.map((v) => v.label), [
    '1969–1970 K5', '1971–1972 K5', '1973–1974 K5', '1975 K5',
    '1976–1980 K5', '1981–1988 K5', '1989–1991 K5', '1992–1994 K5',
  ]);
  for (const [first, last] of [[1969, 1970], [1971, 1972]]) {
    const id = `Chevrolet-K5-${first}-${last}`;
    for (const vehicleId of [`Chevrolet-K5-${first}`, `Chevrolet-K5-${last}`, id])
    for (const [stance, roof, wheelId] of [
      ['stock', 'White top', 'baja-polished'],
      ['drop4', 'Top off', 'rocket-attack-18'],
    ]) {
      const selection = { vehicleId, stance, roof, wheelId, color: '#386c47', view: 'rear-quarter' };
      assert.equal(resolveVehicleId(vehicleId), id);
      const build = readShare(shareHash(selection));
      assert.deepEqual(build, normalize({ ...selection, vehicleId: id }));
      assert.equal(build.vehicleId, id);
      assert.equal(summary(build).Vehicle, `${first}–${last} Chevrolet K5`);
      assert.equal(build.wheelId, wheelId);
      assert.equal(build.roof, roof);
      for (const view of views) assert.ok(renderSvg(build, view).includes(`/chevrolet-k5-${last}-`));
    }
  }
  assert.equal(resolveVehicleId('Chevrolet-K5-1970-1971'), undefined);
});

test('paired K10 years load legacy shared links and saved drafts without losing customization', async () => {
  const { readDraft, draftKey } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  assert.deepEqual(vehicles.filter((v) => v.model === 'K10').map((v) => v.label), [
    '1967 K10', '1968 K10', '1969–1970 K10', '1971–1972 K10', '1973–1974 K10', '1975–1976 K10', '1977–1979 K10', '1980 K10', '1981–1982 K10', '1983–1984 K10', '1985–1987 K10',
  ]);
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let savedDraft;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, draftKey); return savedDraft; },
  } });
  try {
    for (const year of [1969, 1970, 1971, 1972])
    for (const wheelId of ['street-temp', 'baja-polished', 'baja-black', 'kmc-impact-monoblock-machined', 'kmc-impact-beadlock-machined'])
    for (const paintMode of ['Solid', 'Two-tone']) {
      const pair = year <= 1970 ? '1969-1970' : '1971-1972';
      const oldId = `Chevrolet-K10-${year}`;
      const selection = {
        vehicleId: oldId, color: '#224466', secondaryColor: '#e8dcc9',
        roofColor: '#ffeecc', contrastRoof: true, cabPaint: 'Roof and pillars',
        finish: 'Satin', paintMode, wheelId, view: 'rear-quarter',
      };
      assert.ok(!vehicles.some((v) => v.id === oldId));
      const c = readShare('#build=' + encodeURIComponent(JSON.stringify(selection)));
      assert.equal(c.vehicleId, `Chevrolet-K10-${pair}`);
      for (const [key, value] of Object.entries(selection)) {
        if (key !== 'vehicleId') assert.equal(c[key], value);
      }
      savedDraft = JSON.stringify(selection);
      assert.deepEqual(readDraft(), c);
      assert.deepEqual(readShare(shareHash(c)), c);
      assert.equal(summary(c).Vehicle, `${pair.replace('-', '–')} Chevrolet K10`);
      assert.equal(summary(c)['Cab paint coverage'], 'Roof and pillars');
      for (const view of views) {
        const svg = renderSvg(c, view);
        const source = year <= 1970 ? '1970-color-v5' : view === 'rear-quarter' ? '1972-color-v5' : '1972-color-v4';
        assert.ok(svg.includes(`/chevrolet-k10-${source}/${view}/paint-mask.png`));
      }
    }
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
});

test('1969–1970 K10 keeps its original tires, body and paint edges across wheel selections', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const vehicle = vehicles.find((v) => v.id === 'Chevrolet-K10-1969-1970');
  const initial = normalize({ vehicleId: vehicle.id, contrastRoof: true, paintMode: 'Two-tone' });
  const hubs = {
    side: [[160.6, 339.6], [588, 341.4]],
    'front-quarter': [[416.4, 352.8], [665, 333.7]],
    'rear-quarter': [[523.6, 348.6], [671, 334]],
  };
  const wheels = availableWheelIds(vehicle, initial);
  assert.equal(wheels.length, 5);
  for (const view of views) for (const wheelId of wheels) {
    const pack = vehicle.views[view].studio;
    const config = { ...initial, wheelId };
    const svg = renderSvg(config, view);
    const replacement = wheelId !== 'street-temp' && view !== 'front';
    assert.equal(svg.includes('data-layer="wheel-faces"'), replacement);
    if (view !== 'front') {
      assert.ok(svg.includes(`data-layer="reference-artwork" href="${pack.root}/studio.png"`));
      if (replacement) {
        assert.equal(svg.match(/<use href="#truck-rims"/g)?.length, 2);
        for (const [x, y] of hubs[view]) assert.ok(svg.includes(`<ellipse cx="${x}" cy="${y}"`));
      }
    }
    if (view === 'front-quarter') {
      assert.ok(pack.paintMaskExtension.includes(pack.centerBandMaskExtension.path));
      assert.ok(svg.includes(pack.cabMaskExtension));
      assert.ok(!renderSvg({ ...config, contrastRoof: false }, view).includes(pack.cabMaskExtension));
      for (const twoToneStyle of ['Center band', 'Rocker']) {
        const preview = renderSvg({ ...config, twoToneStyle }, view);
        assert.ok(preview.includes(pack.paintMaskExtension));
        assert.equal(preview.includes('-rocker-tint'), twoToneStyle === 'Rocker');
        assert.equal(preview.includes('-center-band-tint'), twoToneStyle === 'Center band');
      }
    }
    const embedded = await embedArtwork(svg, async (path) => {
      const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
      return `data:image/${path.endsWith('.webp') ? 'webp' : 'png'};base64,${bytes.toString('base64')}`;
    });
    assert.ok(!embedded.includes('/designer/'));
  }
});

test('COYS C-70 stays on every C10, K5 and 3100 through sharing, quotes and export', async () => {
  const supported = vehicles.filter((v) => ['C10', 'K5', '3100'].includes(v.model));
  assert.equal(supported.length, 20);
  const files = new Set();
  let combinations = 0;
  for (const vehicle of vehicles) {
    const enabled = supported.includes(vehicle);
    for (const roof of vehicle.roofOptions.length ? vehicle.roofOptions : ['Not applicable'])
    for (const stance of ['stock', ...Object.keys(vehicle.views.side.studio?.stanceRoots ?? {})]) {
      const c = normalize({ vehicleId: vehicle.id, stance, roof, wheelId: coysC70.id });
      assert.equal(availableWheelIds(vehicle, c).includes(coysC70.id), enabled);
      assert.equal(c.wheelId === coysC70.id, enabled);
      if (!enabled) continue;
      combinations++;
      assert.equal(c.stance, stance);
      assert.equal(c.roof, roof);
      assert.deepEqual(readShare(shareHash(c)), c);
      assert.match(summary(c).Wheels, /COYS C-70 XL Forged.*20″ Chrome/);
      assert.match(summary(c).Tires, /thin white stripe/);
      const draft = prepareQuoteEmail({ configuration: c, buildNumber: 'test', contact: {}, photoCount: 0 });
      assert.ok(draft.body.includes(coysC70.label));
      for (const view of views) {
        const svg = renderSvg(c, view);
        if (view === 'front') {
          assert.equal(svg, renderSvg({ ...c, wheelId: 'street-temp' }, view));
          continue;
        }
        const names = [...svg.matchAll(/href="[^"]*\/coys-c70-xl-v1\/(\w+)\.webp"/g)].map((m) => m[1]);
        const mirrored = view === 'rear-quarter' && (vehicle.model === '3100' || (vehicle.model === 'K5' && vehicle.year >= 1976));
        assert.deepEqual(names, view === 'side' ? ['side', 'side']
          : view === 'front-quarter' || mirrored ? ['front', 'rear'] : ['rear', 'front']);
        assert.equal((svg.match(/rotate\([^)]+\) scale\(-/g) ?? []).length, mirrored ? 2 : 0);
        const photos = svg.indexOf('data-layer="wheel-photos"');
        const paint = svg.indexOf('data-layer="paint-mask"');
        assert.ok(photos >= 0 && paint >= 0);
        const grounded = vehicle.model === 'K5' && vehicle.year >= 1973 && vehicle.year <= 1975 && stance !== 'stock';
        if (vehicle.model === '3100') {
          assert.equal(photos > paint, stance === 'stock');
          assert.equal(svg.includes('clip-path="url(#truck-photos-arches)"'), stance === 'stock');
        } else if (grounded) {
          assert.ok(paint < svg.indexOf('data-layer="grounded-wheels"'));
          assert.ok(svg.indexOf('clip-path="url(#truck-openings)"') > paint);
          assert.ok(photos > svg.indexOf('clip-path="url(#truck-openings)"'));
        } else {
          assert.ok(photos < paint);
          assert.equal(svg.includes('clip-path="url(#truck-photos-arches)"'), vehicle.model === 'C10' || stance !== 'stock');
        }
        const embedded = await embedArtwork(svg, async (path) => {
          if (!path.endsWith('.webp')) return 'data:image/png;base64,AAAA';
          const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
          assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
          files.add(path);
          return `data:image/webp;base64,${bytes.toString('base64')}`;
        });
        assert.ok(!embedded.includes('/designer/'));
        assert.ok(embedded.includes('data:image/webp;base64,'));
      }
    }
  }
  assert.equal(combinations, 122);
  assert.equal(files.size, 3);
  const partial = structuredClone(supported.find((v) => v.model === 'K5' && v.year === 1973));
  delete partial.views['rear-quarter'].studio.wheelPhotos[coysC70.id].drop2;
  assert.ok(!availableWheelIds(partial, { stance: 'drop2', roof: 'Top off' }).includes(coysC70.id));
  assert.ok(availableWheelIds(partial, { stance: 'stock', roof: 'Top off' }).includes(coysC70.id));
});

test('early C10 cab paint follows the body without covering the glass', () => {
  const offsets = { side: [0, 8, 16, 36], 'front-quarter': [0, 10, 20, 41],
    'rear-quarter': [0, 10, 20, 41], front: [0, 9, 18, 30] };
  const windows = new Set();
  for (const year of [1967, 1968]) {
    const vehicle = vehicles.find((v) => v.id === `Chevrolet-C10-${year}`);
    windows.add(vehicle.views['rear-quarter'].studio.cabBoundary.glass);
    for (const [i, stance] of ['stock', 'drop2', 'drop4', 'frame'].entries()) {
      const base = normalize({ vehicleId: vehicle.id, stance, paintMode: 'Two-tone', contrastRoof: true });
      for (const view of views) {
        const edge = vehicle.views[view].studio.cabBoundary.path;
        const svg = renderSvg(base, view);
        assert.ok(svg.includes(`d="${edge}" clip-rule="evenodd" transform="translate(0 ${offsets[view][i]})"`));
        assert.ok(svg.includes('clip-path="url(#truck-paint-edge)"'));
        assert.ok(svg.includes('clip-path="url(#truck-cab-edge)"'));
        const cabMask = svg.match(/<mask id="truck-cab-mask"[\s\S]*?<\/mask>/)?.[0];
        assert.match(cabMask, /cab-mask\.png[\s\S]*?paint-mask\.png/);
        assert.ok(!cabMask.includes('mask="url(#truck-paint-mask)"'));
        assert.ok(!renderSvg({ ...base, contrastRoof: false }, view).includes('truck-cab-edge'));
      }
    }
  }
  assert.equal(windows.size, 2);
});

test('the C10 floor follows each camera angle and works with every wheel only at full drop', () => {
  for (const truck of vehicles.filter((v) => v.model === 'C10')) {
    for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
      const base = normalize({ vehicleId: truck.id, stance });
      for (const view of views) {
        const floor = truck.views[view].studio.frameFloor;
        for (const wheelId of availableWheelIds(truck, base)) {
          const rendered = renderSvg({ ...base, wheelId }, view);
          assert.equal(rendered.includes('data-layer="frame-floor"'), stance === 'frame');
          if (stance !== 'frame') continue;
          assert.ok(rendered.includes('mask="url(#truck-floor-clip)"'));
          assert.ok(rendered.includes('href="#truck-scene"'));
          assert.ok(rendered.includes(`d="${floor.edge}"`));
          assert.ok(rendered.includes(`d="${floor.shadow}"`));
        }
      }
    }
  }
});

test('1967–1972 C10 tire gaps are shaded only inside the affected lowered views', async () => {
  const trucks = vehicles.filter((v) => v.model === 'C10' && v.year <= 1972);
  assert.equal(trucks.length, 4);
  for (const truck of trucks) for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
    const base = normalize({ vehicleId: truck.id, stance, color: '#176572', paintMode: 'Two-tone' });
    for (const view of views) {
      const expected = view === 'side' ? stance !== 'stock' : view !== 'front' && stance === 'frame';
      const wheels = availableWheelIds(truck, base);
      assert.equal(wheels.length, 6);
      const paths = new Set();
      for (const wheelId of wheels) {
        const svg = renderSvg({ ...base, wheelId }, view);
        const layer = svg.match(/<path data-layer="wheel-well-shadow"[^>]+\/>/)?.[0];
        assert.equal(Boolean(layer), expected, [truck.id, view, stance, wheelId].join(' '));
        if (!layer) continue;
        paths.add(layer);
        assert.ok(svg.indexOf('data-layer="reference-artwork"') < svg.indexOf(layer));
        assert.ok(svg.indexOf(layer) < svg.indexOf('data-layer="paint-mask"'));
        assert.ok(renderSvg({ ...base, wheelId, paintMode: 'Solid' }, view).includes(layer));
        const exported = await embedArtwork(svg, async () => 'data:image/png;base64,AAAA');
        assert.ok(exported.includes(layer));
      }
      assert.equal(paths.size, expected ? 1 : 0);
    }
  }
});

test('1971–1972 C10 side center band follows the lower molding at every height', () => {
  const vehicle = vehicles.find((v) => v.id === 'Chevrolet-C10-1971-1972');
  const { path } = vehicle.views.side.studio.centerBandMaskExtension;
  for (const [stance, offset] of Object.entries({ stock: 0, drop2: 8, drop4: 16, frame: 38 })) {
    const base = normalize({ vehicleId: vehicle.id, stance, paintMode: 'Two-tone', twoToneStyle: 'Center band' });
    for (const wheelId of availableWheelIds(vehicle, base)) {
      const c = { ...base, wheelId };
      const svg = renderSvg(c, 'side');
      assert.ok(svg.includes(`mask="url(#truck-paint-mask)"><path d="${path}" transform="translate(0 ${offset})"`));
      assert.ok(svg.includes('-center-band-tint'));
      assert.ok(!renderSvg({ ...c, paintMode: 'Solid' }, 'side').includes('-center-band-tint'));
      assert.ok(!renderSvg(c, 'rear-quarter').includes(path));
    }
  }
});

test('1969–1972 C10 contrast paint stops at the window sills at every ride height', () => {
  const offsets = { side: [0, 8, 16, 38], 'front-quarter': [0, 9, 18, 46],
    'rear-quarter': [0, 10, 20, 48], front: [0, 9, 18, 48] };
  for (const years of ['1969-1970', '1971-1972']) {
    const vehicleId = `Chevrolet-C10-${years}`;
    for (const [i, stance] of ['stock', 'drop2', 'drop4', 'frame'].entries()) {
      const c = normalize({ vehicleId, stance, contrastRoof: true, color: '#d34b20', roofColor: '#f1eee5' });
      for (const view of views) {
        const svg = renderSvg(c, view);
        const edge = svg.match(/<clipPath id="truck-cab-edge">([\s\S]*?)<\/clipPath>/)?.[1];
        assert.ok(edge?.includes(`transform="translate(0 ${offsets[view][i]})"`));
        // Leave the door between the two pillars outside the contrast color.
        if (view === 'front-quarter') assert.match(edge, /L572 182 H554 .* H496 L478 180\.5/);
        if (view === 'side') assert.match(edge, /V189\.5 H403 .* H324 L273 189\.5/);
        assert.match(svg, /<mask id="truck-cab-mask"[^>]*>\s*<g clip-path="url\(#truck-cab-edge\)"/);
        assert.ok(!svg.includes('-cab-repair'));
        assert.ok(!renderSvg({ ...c, contrastRoof: false }, view).includes('truck-cab-edge'));
      }
    }
  }
});

test('1971–1972 C10 front-quarter center band follows the body independently of the contrasting cab', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const vehicle = vehicles.find((v) => v.id === 'Chevrolet-C10-1971-1972');
  for (const [stance, offset] of Object.entries({ stock: 0, drop2: 9, drop4: 18, frame: 46 })) {
    const initial = normalize({ vehicleId: vehicle.id, stance });
    for (const wheelId of availableWheelIds(vehicle, initial)) {
      for (const paintMode of ['Solid', 'Two-tone']) for (const contrastRoof of [false, true]) {
        const c = normalize({ ...initial, wheelId, paintMode, contrastRoof });
        const svg = renderSvg(c, 'front-quarter');
        assert.equal(svg.includes('-center-band-repair'), paintMode === 'Two-tone');
        assert.equal(svg.includes('-cab-edge'), contrastRoof);
        if (contrastRoof || paintMode === 'Two-tone') {
          assert.ok(svg.includes(`translate(0 ${offset})`));
          const embedded = await embedArtwork(svg, async () => 'data:image/png;base64,AAAA');
          assert.ok(!embedded.includes('/designer/'));
          assert.equal(embedded.includes('-center-band-repair'), paintMode === 'Two-tone');
          assert.equal(embedded.includes('-cab-edge'), contrastRoof);
        }
        for (const view of ['front', 'side', 'rear-quarter'])
          assert.ok(!renderSvg(c, view).includes('-repair'));
      }
    }
  }
});

test('1967 and 1968 C10 and K10 use only Rocker for two-tone builds, shared links and exports', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const { readShare, shareHash } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  for (const model of ['C10', 'K10']) for (const year of [1967, 1968]) {
    const vehicle = vehicles.find((v) => v.id === `Chevrolet-${model}-${year}`);
    const initial = defaultConfiguration(vehicle);
    assert.equal(initial.twoToneStyle, 'Rocker');
    assert.equal(initial.paintMode, 'Solid');
    for (const stance of model === 'K10' ? ['stock'] : ['stock', 'drop2', 'drop4', 'frame']) {
      for (const wheelId of availableWheelIds(vehicle, { ...initial, stance })) {
        const legacy = { ...normalize(initial), stance, wheelId, paintMode: 'Two-tone', twoToneStyle: 'Center band',
          secondaryColor: '#fcbe42', contrastRoof: true, roofColor: '#234567' };
        const c = readShare(shareHash(legacy));
        assert.deepEqual(c, { ...legacy, twoToneStyle: 'Rocker' });
        assert.equal(summary(c)['Two-tone pattern'], 'Rocker');
        for (const view of views) {
          const svg = renderSvg(c, view);
          assert.match(svg, /-rocker-tint/);
          assert.doesNotMatch(svg, /center-band/);
          assert.equal(svg.includes('rocker-mask.png'), model === 'K10');
          if (model === 'C10') assert.match(svg, /clip-path="url\(#[^"]+-rocker-mask\)"/);
          assert.doesNotMatch(renderSvg({ ...c, paintMode: 'Solid' }, view), /rocker-tint/);
          const embedded = await embedArtwork(svg, async () => 'data:image/png;base64,AAAA');
          assert.ok(!embedded.includes('/designer/'));
          assert.match(embedded, /-rocker-tint/);
        }
      }
    }
  }
});

test('1971–1972 K10 Center band and Rocker paint retain the refined rear pack in saved builds and exports', async () => {
  const { readDraft, draftKey } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const target = vehicles.find((vehicle) => vehicle.id === 'Chevrolet-K10-1971-1972');
  assert.equal(defaultConfiguration(target).twoToneStyle, 'Center band');
  for (const view of views)
    assert.equal(target.views[view].studio.root, `/designer/studio/chevrolet-k10-1972-color-v${view === 'rear-quarter' ? 5 : 4}/${view}`);
  for (const vehicle of vehicles) {
    const supported = ['K10', 'K5', 'OBS'].includes(vehicle.model);
    assert.equal(normalize({ vehicleId: vehicle.id, twoToneStyle: 'Rocker' }).twoToneStyle, supported || (vehicle.model === 'C10' && [1967, 1968].includes(vehicle.year)) ? 'Rocker' : vehicle.model === '3100' ? 'Upper cab' : 'Center band');
    for (const view of views) assert.equal(!!vehicle.views[view].studio.rockerPaint, supported);
  }
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let savedDraft;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, draftKey); return savedDraft; },
  } });
  try {
    for (const vehicleId of [target.id, 'Chevrolet-K10-1971', 'Chevrolet-K10-1972']) {
      const selection = { vehicleId, paintMode: 'Two-tone', twoToneStyle: 'Rocker', color: '#497385', secondaryColor: '#f2eee3', roofColor: '#f2eee3', contrastRoof: true, finish: 'Satin' };
      const c = normalize(selection);
      assert.equal(c.vehicleId, target.id);
      assert.equal(c.twoToneStyle, 'Rocker');
      assert.equal(summary(c)['Two-tone pattern'], 'Rocker');
      assert.deepEqual(readShare(shareHash(c)), c);
      savedDraft = JSON.stringify(selection);
      assert.deepEqual(readDraft(), c);
    }
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
  const rearAssets = new Set();
  for (const wheelId of ['street-temp', ...Object.keys(target.views.side.studio.wheelScenes)])
  for (const twoToneStyle of ['Center band', 'Rocker']) {
    const c = normalize({ vehicleId: target.id, paintMode: 'Two-tone', twoToneStyle, color: '#497385', secondaryColor: '#f2eee3', wheelId });
    for (const view of views) {
      const svg = renderSvg(c, view);
      const root = target.views[view].studio.root;
      const rocker = twoToneStyle === 'Rocker';
      assert.equal(svg.includes(`${root}/rocker-mask.png`), rocker);
      assert.equal(/<filter id="[^"]+-rocker-tint"/.test(svg), rocker);
      assert.equal(/<filter id="[^"]+-center-band-tint"/.test(svg), !rocker);
      assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#d5253a' }, view));
      assert.ok(svg.includes(wheelId === 'street-temp' ? `${root}/studio.png` : target.views[view].studio.wheelScenes[wheelId].stock));
      const embedded = await embedArtwork(svg, async (path) => {
        if (view === 'rear-quarter' && path.startsWith(`${root}/`)) rearAssets.add(path.slice(root.length + 1));
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
      assert.ok(!renderSvg(normalize({ ...c, twoToneStyle: 'Center band' }), view).includes('rocker-mask'));
      const solid = normalize({ ...c, paintMode: 'Solid' });
      assert.ok(!renderSvg(solid, view).includes('rocker-mask'));
      assert.equal(renderSvg(solid, view), renderSvg({ ...solid, secondaryColor: '#ff00ff' }, view));
    }
  }
  assert.deepEqual(rearAssets, new Set(['studio.png', 'paint-texture.png', 'paint-mask.png', 'center-band-mask.png', 'cab-mask.png', 'roof-mask.png', 'rocker-mask.png']));
});

test('all 1967–1987 K10 groups retain Rocker across year changes, cab colors, wheels and exports', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const trucks = vehicles.filter((vehicle) => vehicle.model === 'K10');
  assert.equal(trucks.length, 11);
  const exportedRoots = new Set();
  let lastBuild = normalize({ vehicleId: trucks[0].id, paintMode: 'Two-tone', twoToneStyle: 'Rocker' });
  for (const vehicle of trucks) {
    lastBuild = normalize({ ...lastBuild, vehicleId: vehicle.id });
    assert.equal(lastBuild.twoToneStyle, 'Rocker', `Year transition lost Rocker: ${vehicle.id}`);
    const rockerOnly = [1967, 1968].includes(vehicle.year);
    assert.equal(defaultConfiguration(vehicle).twoToneStyle, rockerOnly ? 'Rocker' : 'Center band');
    for (const contrastRoof of [false, true])
    for (const wheelId of availableWheelIds(vehicle, lastBuild)) {
      const c = normalize({ ...lastBuild, wheelId, contrastRoof, color: '#205381', secondaryColor: '#f1eee5', roofColor: '#e5e7e7' });
      assert.equal(c.wheelId, wheelId);
      assert.equal(c.contrastRoof, contrastRoof);
      assert.deepEqual(readShare(shareHash(c)), c);
      assert.equal(summary(c)['Two-tone pattern'], 'Rocker');
      for (const view of views) {
        const pack = vehicle.views[view].studio;
        const scene = pack.wheelScenes?.[wheelId]?.stock ?? `${pack.root}/studio.png`;
        const svg = renderSvg(c, view);
        assert.ok(svg.includes(`${pack.root}/rocker-mask.png`));
        assert.ok(svg.includes(`href="${scene}"`));
        assert.ok(/<filter id="[^"]+-rocker-tint"/.test(svg));
        assert.ok(!/<filter id="[^"]+-center-band-tint"/.test(svg));
        assert.equal(/-(?:roof|cab)-tint"/.test(svg), contrastRoof);
        assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#bc252c' }, view));
        assert.ok(!renderSvg({ ...c, paintMode: 'Solid' }, view).includes('rocker-mask.png'));
        const legacy = { ...c, twoToneStyle: 'Center band' };
        assert.equal(renderSvg(legacy, view).includes('rocker-mask.png'), rockerOnly);
        assert.equal(readShare(shareHash(legacy)).twoToneStyle, rockerOnly ? 'Rocker' : 'Center band');
        if (!exportedRoots.has(pack.root)) {
          const embedded = await embedArtwork(svg, async (path) => {
            const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
            assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
            assert.equal(bytes.readUInt32BE(16), 768);
            assert.equal(bytes.readUInt32BE(20), 512);
            return `data:image/png;base64,${bytes.toString('base64')}`;
          });
          assert.ok(!embedded.includes('/designer/'));
          exportedRoots.add(pack.root);
        }
      }
    }
  }
  assert.equal(exportedRoots.size, 44);
  for (const year of [1969, 1970, 1971, 1972])
    assert.equal(normalize({ vehicleId: `Chevrolet-K10-${year}`, twoToneStyle: 'Rocker' }).twoToneStyle, 'Rocker');
});

test('1969–1975 K5 Rocker patterns follow the selected roof, height and wheels in shares and exports', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const exportedRoots = new Set();
  const blazers = vehicles.filter((vehicle) => vehicle.model === 'K5' && vehicle.year <= 1975);
  assert.equal(blazers.length, 4);
  for (const vehicle of blazers)
  for (const roof of vehicle.roofOptions)
  for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
    const base = normalize({ vehicleId: vehicle.id, roof, stance, paintMode: 'Two-tone', twoToneStyle: 'Rocker', color: '#3c6254', secondaryColor: '#f1eee5' });
    assert.equal(base.twoToneStyle, 'Rocker');
    assert.equal(base.roof, roof);
    assert.equal(base.stance, stance);
    assert.equal(summary(base)['Two-tone pattern'], 'Rocker');
    for (const wheelId of availableWheelIds(vehicle, base)) {
      const c = normalize({ ...base, wheelId });
      assert.equal(c.wheelId, wheelId);
      assert.deepEqual(readShare(shareHash(c)), c);
      for (const view of views) {
        const pack = vehicle.views[view].studio;
        const open = roof === 'Top off';
        const root = open ? pack.openTopStanceRoots?.[stance] ?? pack.openTopRoot : pack.stanceRoots?.[stance] ?? pack.root;
        const wheelScenes = open ? pack.openTopWheelScenes : pack.wheelScenes;
        const scene = wheelScenes?.[wheelId]?.[stance] ?? `${root}/studio.png`;
        const svg = renderSvg(c, view);
        assert.ok(svg.includes(`${root}/rocker-mask.png`));
        assert.ok(svg.includes(`href="${scene}"`));
        assert.ok(/<filter id="[^"]+-rocker-tint"/.test(svg));
        assert.ok(!/<filter id="[^"]+-center-band-tint"/.test(svg));
        assert.equal(svg.includes('-roof-tint"'), !open);
        assert.notEqual(svg, renderSvg({ ...c, secondaryColor: '#bd252c' }, view));
        assert.ok(!renderSvg({ ...c, paintMode: 'Solid' }, view).includes('rocker-mask.png'));
        assert.ok(!renderSvg({ ...c, twoToneStyle: 'Center band' }, view).includes('rocker-mask.png'));
        if (!exportedRoots.has(root)) {
          const embedded = await embedArtwork(svg, async (path) => {
            const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
            assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
            assert.equal(bytes.readUInt32BE(16), 768);
            assert.equal(bytes.readUInt32BE(20), 512);
            return `data:image/png;base64,${bytes.toString('base64')}`;
          });
          assert.ok(!embedded.includes('/designer/'));
          exportedRoots.add(root);
        }
      }
    }
  }
  assert.equal(exportedRoots.size, 128);
});

test('1978 Ford studio variants preserve finishes, shares and offline artwork', async () => {
  for (const [model, asset] of [['F-100', 'f100'], ['F-150', 'f150']]) {
    const version = model === 'F-100' ? 2 : 1;
    const vehicle = vehicles.find((v) => v.id === `Ford-${model}-1978`);
    const initial = defaultConfiguration(vehicle);
    assert.equal(initial.color, '#1678ba');
    assert.equal(initial.paintMode, 'Solid');
    assert.equal(initial.contrastRoof, false);
    const c = normalize({ vehicleId: vehicle.id, color: '#2c6648', secondaryColor: '#eee3d1', roofColor: '#dfbe28', finish: 'Satin', paintMode: 'Two-tone', contrastRoof: true, cabPaint: 'Roof only' });
    assert.equal(c.cabPaint, 'Roof and pillars');
    assert.equal(c.twoToneStyle, 'Center band');
    assert.deepEqual(readShare(shareHash(c)), c);
    const scenes = new Set();
    for (const view of views) {
      const svg = renderSvg(c, view);
      assert.ok(svg.includes(`/ford-${asset}-1978-color-v${version}/`));
      for (const change of [{ color: '#ff0000' }, { secondaryColor: '#0000ff' }, { roofColor: '#ffffff' }, { finish: 'Gloss' }])
        assert.notEqual(svg, renderSvg({ ...c, ...change }, view));
      const solid = normalize({ ...c, paintMode: 'Solid', contrastRoof: false });
      assert.equal(renderSvg(solid, view), renderSvg({ ...solid, secondaryColor: '#ff00ff', roofColor: '#000000' }, view));
      for (const file of ['studio.png', 'paint-texture.png', 'paint-mask.png', 'center-band-mask.png', 'cab-mask.png', 'roof-mask.png']) {
        const bytes = readFileSync(new URL(`../public/designer/studio/ford-${asset}-1978-color-v${version}/${view}/${file}`, import.meta.url));
        const previous = readFileSync(new URL(`../public/designer/studio/ford-${asset}-1979-color-v${version}/${view}/${file}`, import.meta.url));
        if (view === 'side' || view === 'rear-quarter' || file === 'paint-texture.png') assert.deepEqual(bytes, previous);
        if ((view === 'front' || view === 'front-quarter') && file === 'studio.png') assert.notDeepEqual(bytes, previous);
      }
      const embedded = await embedArtwork(svg, async (path) => {
        const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
        assert.equal(bytes.readUInt32BE(16), 768);
        assert.equal(bytes.readUInt32BE(20), 512);
        if (path.endsWith('/studio.png')) scenes.add(bytes.toString('base64'));
        return `data:image/png;base64,${bytes.toString('base64')}`;
      });
      assert.ok(!embedded.includes('/designer/'));
    }
    assert.equal(scenes.size, 4);
  }
  assert.ok(vehicles.every((vehicle) => views.every((view) => vehicle.views[view].studio?.paintScene)));
});

test('approved pickup scenes preserve editable paints across shares and offline exports', async () => {
  for (const model of ['C10', 'K10'])
    for (const year of model === 'C10' ? [1967, 1968, 1969, 1970, 1971, 1972] : [1967, 1968, 1969, 1970, 1971, 1972]) {
      const c = normalize({
        vehicleId: `Chevrolet-${model}-${year}`,
        color: '#00ff00',
        paintMode: 'Two-tone',
        contrastRoof: true,
      });
      assert.equal(c.color, '#00ff00');
      assert.equal(c.contrastRoof, true);
      assert.equal(c.paintMode, 'Two-tone');
      assert.deepEqual(readShare(shareHash(c)), c);
      const images = [];
      for (const view of views) {
        const svg = renderSvg(c, view);
        const embedded = await embedArtwork(svg, async (path) => {
          const bytes = readFileSync(
            new URL(`../public${path}`, import.meta.url),
          );
          assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
          assert.equal(bytes.readUInt32BE(16), 768);
          assert.equal(bytes.readUInt32BE(20), 512);
          images.push(bytes.toString('base64'));
          return `data:image/png;base64,${bytes.toString('base64')}`;
        });
        assert.ok(!embedded.includes('/designer/'));
      }
      assert.ok(new Set(images).size >= 4);
      for (const view of views) {
        const base = renderSvg(c, view);
        assert.notEqual(base, renderSvg({ ...c, color: '#000000' }, view));
        assert.notEqual(
          base,
          renderSvg({ ...c, secondaryColor: '#0000ff' }, view),
        );
        assert.notEqual(base, renderSvg({ ...c, roofColor: '#ff00ff' }, view));
        assert.notEqual(base, renderSvg({ ...c, contrastRoof: false }, view));
      }
    }
});


test('Chevrolet Connect & Cruise recommendations use only the selected vendor packages', async () => {
  const { packageGroups, recommendedParts } = await import(pathToFileURL(join(temporary, 'parts.mjs')).href);
  const groups = {
    'LS automatic': ['LS362L2WDw6L80-E', 'LS362L4WDw6L80-E', 'LS37648062L2WDw6L80-E', 'LS37652562L2WDw6L80-E'],
    'LT automatic': ['L8T66L2WDw6L80-E', 'L8P66L2WDw6L80-E', 'LT162LWetSump2WDw6L80-E', 'LT162LWetSumpw10L90-E', 'LT462LSCWetSump2WDw6L80-E', 'LT462LSCWetSumpw10L90-E'],
    'LS manual': ['LS376480w6-Speed', 'LS376515w6-Speed', 'LS376525w6-Speed'],
    'LT manual': ['LT162LWetSumpw6-Speed', 'LT462LSCWetSumpw6-Speed'],
  };
  assert.deepEqual(packageGroups, ['All packages', ...Object.keys(groups)]);
  for (const vehicle of vehicles) {
    for (const group of packageGroups) {
      const results = recommendedParts(vehicle, group);
      const expected = vehicle.manufacturer !== 'Chevrolet' ? []
        : group === 'All packages' ? Object.values(groups).flat() : [...groups[group]];
      assert.equal(results.length, expected.length);
      assert.deepEqual(new Set(results.map(r => r.sku)), new Set(expected));
      for (const part of results) {
        assert.equal(part.url, 'https://www.gmperformancemotor.com/parts/' + part.sku + '.html');
        assert.equal(part.drive === '4WD', part.sku === 'LS362L4WDw6L80-E');
        assert.equal(part.transmission === 'T56 Super Magnum', part.sku.endsWith('w6-Speed'));
      }
      if (results.length && group === 'All packages')
        assert.equal(results[0].drive, ['K10', 'K5'].includes(vehicle.model) ? '4WD' : '2WD');
    }
  }
});

test('chassis suggestions stay within the guide application and respond to ride height', async () => {
  const { recommendedChassis } = await import(pathToFileURL(join(temporary, 'parts.mjs')));
  for (const vehicle of vehicles) {
    const { model, year } = vehicle;
    const app = model === 'C10' ? year < 1973 ? 'c67' : 'c73'
      : model === 'K10' ? year < 1973 ? 'k67' : year < 1981 ? 'k73' : 'k81'
      : model === 'K5' && year <= 1972 ? 'b69' : null;
    const items = recommendedChassis(vehicle, 'stock');
    assert.equal(items.length > 0, Boolean(app), vehicle.id);
    assert.ok(items.every(item => item.apps.includes(app)), vehicle.id);
    if (model === 'C10') {
      assert.equal(items[0].id, 'rs-spec-' + app);
      assert.match(recommendedChassis(vehicle, 'frame')[0].id, /^(tci-grounded|revb)$/);
    }
    if (model === 'K5') assert.deepEqual(recommendedChassis(vehicle, 'drop2'), []);
  }
  for (const vehicle of [
    { manufacturer: 'Chevrolet', model: 'C10', year: 1972, yearEnd: 1973 },
    { manufacturer: 'Ford', model: 'K10', year: 1979 },
    { manufacturer: 'Chevrolet', model: 'K5', year: 1972, yearEnd: 1975 },
  ]) assert.deepEqual(recommendedChassis(vehicle, 'stock'), []);
});

test('a quote carries the exact package and chassis through sharing, summaries and email', async () => {
  const { preparePartsEmail } = await import(pathToFileURL(join(temporary, 'quote.mjs')));
  const parts = { engine: 'LS362L4WDw6L80-E', chassis: 'tci-pro-blazer' };
  const config = normalize({ vehicleId: 'Chevrolet-K5-1969', parts });
  assert.deepEqual(readShare(shareHash(config)).parts, parts);
  const details = summary(config);
  assert.match(details['Engine package'], /LS3 \+ 6L80-E · 4WD · LS362L4WDw6L80-E/);
  assert.equal(details.Chassis, 'TCI Engineering Pro 4×4');
  const email = preparePartsEmail(config);
  const link = new URL(email.href);
  assert.equal(link.pathname, quoteRecipient);
  assert.equal(link.searchParams.get('body'), email.body);
  assert.match(email.subject, /Parts pricing.*1969–1970 Chevrolet K5/);
  const build = prepareQuoteEmail({ configuration: config, buildNumber: 'AZST-test', contact: {}, photoCount: 0 });
  for (const message of [email.body, build.body]) {
    assert.ok(message.includes(details['Engine package']));
    assert.ok(message.includes(details.Chassis));
    assert.ok(message.includes(details.Wheels));
  }
  assert.deepEqual(normalize({ ...config, stance: 'drop4' }).parts, { engine: parts.engine });
  assert.equal(normalize({ vehicleId: 'Ford-F-150-1979', parts }).parts, undefined);
  assert.equal(normalize({ ...config, parts: { chassis: 'tci-classic', engine: 'unknown' } }).parts, undefined);
  assert.deepEqual(normalize({ vehicleId: 'Ford-F-150-1979', parts: {
    chassis: 'ask', engine: 'ask', email: 'untrusted@example.com',
  } }).parts, { chassis: 'ask', engine: 'ask' });
  assert.match(preparePartsEmail(defaultConfiguration()).body, /help me choose/);
});

function wheelWebp(path) {
  const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  return `data:image/webp;base64,${bytes.toString('base64')}`;
}

function assertMountedRims(svg, folder, obs, view) {
  const angle = view === 'side' ? 'side' : obs && view === 'rear-quarter' ? 'left' : 'right';
  const photos = [...svg.matchAll(/href="\/designer\/wheels\/([^"]+\.webp)"/g)];
  assert.deepEqual(photos.map((match) => match[1]), view === 'front' ? []
    : [`${folder}/${angle}-front.webp`, `${folder}/${angle}-rear.webp`]);
}

test('OBS and later Blazers keep supported paint and roof options in shares and four offline views', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const additions = vehicles.filter((v) => v.model === 'OBS' || (v.model === 'K5' && v.year >= 1976));
  assert.deepEqual(additions.map((v) => v.id), [
    'Chevrolet-K5-1976-1980', 'Chevrolet-K5-1981-1988', 'Chevrolet-K5-1989-1991',
    'Chevrolet-K5-1992-1994', 'Chevrolet-OBS-1988-2002',
  ]);
  const roots = new Set();
  for (const vehicle of additions) {
    const hardtop = vehicle.model === 'K5' && vehicle.year <= 1991;
    assert.deepEqual(vehicle.roofOptions, hardtop ? ['White top', 'Black top', 'Body-color top'] : []);
    const initial = defaultConfiguration(vehicle);
    const c = normalize({ ...initial, stance: 'frame', roof: 'Top off', wheelId: 'rocket-attack-18' });
    assert.equal(c.roof, hardtop ? 'White top' : 'Not applicable');
    assert.equal(c.stance, vehicle.model === 'OBS' ? 'frame' : 'stock');
    assert.deepEqual(availableWheelIds(vehicle, c), vehicle.model === 'OBS'
      ? ['street-temp', ...staggeredWheelSets.map((set) => set.id)] : ['street-temp', coysC70.id]);
    assert.equal(c.wheelId, 'street-temp');
    assert.equal(summary(c).Vehicle, vehicle.label.replace(' ', ' Chevrolet '));
    for (const view of views) {
      const root = vehicle.views[view].studio.root;
      roots.add(root);
      for (const twoToneStyle of ['Rocker', 'Center band']) {
        const build = normalize({ ...c, view, paintMode: 'Two-tone', twoToneStyle, roof: 'Black top', contrastRoof: true });
        assert.equal(build.contrastRoof, vehicle.model === 'OBS');
        assert.equal(build.twoToneStyle, vehicle.model === 'OBS' ? 'Rocker' : twoToneStyle);
        assert.deepEqual(readShare(shareHash(build)), build);
        const svg = renderSvg(build, view);
        assert.notEqual(svg, renderSvg({ ...build, secondaryColor: '#143550' }, view));
        if (hardtop) assert.notEqual(svg, renderSvg({ ...build, roof: 'Body-color top' }, view));
        assert.equal(svg.includes('/roof-mask.png'), hardtop || vehicle.model === 'OBS');
        if (vehicle.model === 'OBS') assertMountedRims(svg, 'obs-stock-v1', true, view);
        const offline = await embedArtwork(svg, async (path) => {
          if (vehicle.model === 'OBS' && path.startsWith('/designer/wheels/obs-stock-v1/')) return wheelWebp(path);
          assert.ok(path.startsWith(root + '/'));
          const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
          assert.equal(bytes.readUInt32BE(16), 768);
          assert.equal(bytes.readUInt32BE(20), 512);
          return `data:image/png;base64,${bytes.toString('base64')}`;
        });
        assert.ok(!offline.includes('/designer/'));
      }
    }
  }
  assert.equal(roots.size, 20);
});

test('staggered wheel diameters follow wheelbase and perspective at both axles', () => {
  const trucks = vehicles.filter((v) => availableWheelIds(v, defaultConfiguration(v)).includes('uc143-20'));
  assert.equal(trucks.length, 8);
  for (const truck of trucks) {
    const base = defaultConfiguration(truck);
    const side = truck.views.side.studio.rimMount.hubs;
    const wheelbase = Math.abs(side[1][0] - side[0][0]);
    for (const { id, diameter } of staggeredWheelSets) {
      if (!availableWheelIds(truck, base).includes(id)) continue;
      for (const view of ['side', 'front-quarter', 'rear-quarter']) {
        const svg = renderSvg({ ...base, wheelId: id }, view);
        const layer = svg.split('data-layer="staggered-rims"')[1];
        const mounts = [...layer.matchAll(/translate\(([^ ]+) ([^)]+)\) rotate\([^)]+\) scale\(([^ ]+) ([^)]+)\)/g)];
        assert.equal(mounts.length, 2);
        for (const [index, match] of mounts.entries()) {
          const [x, y, width, height] = match.slice(1).map(Number);
          const [cx, cy, , ry] = truck.views[view].studio.rimMount.hubs[index];
          assert.deepEqual([x, y], [cx, cy]);
          if (view === 'side') assert.equal(width, height);
          const localWheelbase = wheelbase * ry / side[index][3];
          const inches = 2 * height / 1.06 * 117.5 / localWheelbase - 1;
          assert.ok(Math.abs(inches - diameter) < 0.01, `${truck.label} ${id} ${view} axle ${index}`);
        }
      }
    }
  }
});

test('staggered wheels stay with the correct OBS and square-body C10 builds', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const packs = {
    vn215: 'vn215-torq-thrust-v1', u111: 'u111-rambler-v1', u121: 'u121-rambler-v1',
    uc144: 'uc144-obs-v1', uc143: 'uc143-scottsdale-v1',
  };
  const expected = {
    'vn215-20': '20×8 front / 20×10 rear', 'vn215-22': '22×9 front / 22×11 rear',
    'u111-18': '18×8 front / 18×9.5 rear', 'u111-20': '20×8 front / 20×9.5 rear',
    'u111-22': '22×9 front / 22×11 rear', 'u121-20': '20×8 front / 20×9.5 rear',
    'u121-22': '22×9 front / 22×11 rear', 'uc144-20': '20×8 front / 20×10 rear',
    'uc144-22': '22×9 front / 22×10.5 rear', 'uc143-20': '20×8.5 front / 20×10 rear',
    'uc143-22': '22×9 front / 22×10.5 rear',
  };
  assert.deepEqual(Object.fromEntries(staggeredWheelSets.map((set) => [set.id, set.label])), expected);
  for (const v of vehicles) {
    const obs = v.model === 'OBS';
    const squarebody = v.model === 'C10' && v.year >= 1973;
    const base = defaultConfiguration(v);
    assert.equal(base.wheelId, 'street-temp');
    for (const wheelId of ['vn215-18', 'u121-18', 'uc143-18', 'uc144-18', 'uc143-24'])
      assert.equal(normalize({ ...base, wheelId }).wheelId, 'street-temp');
    for (const { id: wheelId, style } of staggeredWheelSets) {
      const supported = obs || (squarebody && style.id === 'uc143');
      assert.equal(availableWheelIds(v, base).includes(wheelId), supported);
      if (!supported) {
        assert.equal(normalize({ ...base, wheelId }).wheelId, 'street-temp');
        continue;
      }
      const url = new URL(obs ? style.url : style.c10Url);
      assert.equal(url.origin, 'https://azproperformance.com');
      assert.ok(url.pathname.includes(style.id) && url.pathname.includes(obs ? '88-98-obs' : '63-87-c10'));
      for (const stance of ['stock', 'drop2', 'drop4', 'frame']) {
        const c = normalize({ ...base, wheelId, stance, contrastRoof: true, paintMode: 'Two-tone' });
        assert.equal(c.wheelId, wheelId);
        assert.equal(c.stance, stance);
        assert.equal(summary(c).Wheels, `${style.brand} ${style.label} · ${expected[wheelId]}`);
        assert.deepEqual(readShare(shareHash(c)), c);
        for (const view of views) {
          const svg = renderSvg(c, view);
          const stock = renderSvg({ ...c, wheelId: 'street-temp' }, view);
          assert.equal(svg === stock, view === 'front');
          assertMountedRims(svg, packs[style.id], obs, view);
          if (view !== 'front') {
            assert.ok(svg.includes(`data-wheel="${wheelId}"`));
            if (squarebody) assert.ok(svg.includes('-stock-rally-v1/') && svg.includes('-arches'));
            if (obs && stance !== 'stock') assert.ok(svg.indexOf('data-wheel=') < svg.indexOf('data-drop='));
          }
          assert.ok(!svg.includes('https://azproperformance.com'));
          const offline = await embedArtwork(svg, async (path) => {
            if (path.endsWith('.webp')) return wheelWebp(path);
            const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
            return `data:image/png;base64,${bytes.toString('base64')}`;
          });
          assert.equal((offline.match(/data:image\/webp;base64,/g) ?? []).length, view === 'front' ? 0 : 2);
          assert.ok(!offline.includes('/designer/'));
        }
      }
    }
  }
});

test('OBS shares C10 ride heights and uses rocker-only two-tone at every angle', async () => {
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const obs = vehicles.find((v) => v.model === 'OBS');
  const base = defaultConfiguration(obs);
  assert.equal(base.twoToneStyle, 'Rocker');
  const legacy = { ...normalize(base), paintMode: 'Two-tone', twoToneStyle: 'Center band', secondaryColor: '#efbe37' };
  assert.deepEqual(readShare(shareHash(legacy)), { ...legacy, twoToneStyle: 'Rocker' });
  for (const stance of ['drop6', 'lift3', 'lift6'])
    assert.equal(normalize({ ...base, stance }).stance, 'stock');

  for (const view of views) {
    const pack = obs.views[view].studio;
    const drop = pack.bodyDrop;
    assert.ok(drop.frame > drop.drop4 && drop.drop4 === 2 * drop.drop2 && drop.drop2 > 0);
    for (const [stance, label] of [['stock', 'Stock'], ['drop2', '2″ lower'], ['drop4', '4″ lower'], ['frame', 'Laying frame']]) {
      for (const paintMode of ['Solid', 'Two-tone']) {
        const c = normalize({ ...legacy, view, stance, paintMode, contrastRoof: true });
        assert.equal(c.stance, stance);
        assert.equal(summary(c)['Ride height'], label);
        assert.equal(summary(c)['Two-tone pattern'], paintMode === 'Solid' ? 'Not applicable' : 'Rocker');
        assert.deepEqual(readShare(shareHash(c)), c);
        const svg = renderSvg(c, view);
        assert.ok(!svg.includes('center-band'));
        assert.equal(svg.includes('/rocker-mask.png'), paintMode === 'Two-tone');
        assert.ok(svg.includes('/roof-mask.png'));
        assert.equal(svg.includes('data-drop='), stance !== 'stock');
        assertMountedRims(svg, 'obs-stock-v1', true, view);
        if (stance !== 'stock') {
          assert.ok(svg.includes(`data-drop="${drop[stance]}" transform="translate(0 ${drop[stance]})"`));
          assert.ok(svg.indexOf('/studio.png') < svg.indexOf('data-drop='));
          assert.ok(svg.indexOf('data-drop=') < svg.indexOf('data-layer="paint-mask"'));
        }
        const offline = await embedArtwork(svg, async (path) => {
          if (path.startsWith('/designer/wheels/obs-stock-v1/')) return wheelWebp(path);
          assert.ok(path.startsWith(pack.root + '/'));
          const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
          return `data:image/png;base64,${bytes.toString('base64')}`;
        });
        assert.ok(!offline.includes('/designer/'));
      }
    }
  }
});

test('3100 keeps stock, Torq Thrust II and COYS on fixed hubs across heights, paint, shares and exports', async () => {
  const { shareHash, readShare } = await import(pathToFileURL(join(temporary, 'storage.mjs')).href);
  const { embedArtwork } = await import(pathToFileURL(join(temporary, 'export.mjs')).href);
  const v = vehicles.find((vehicle) => vehicle.model === '3100');
  assert.deepEqual([v.year, v.yearEnd], [1947, 1955]);
  const base = defaultConfiguration(v);
  assert.equal(base.paintMode, 'Two-tone');
  for (const stance of ['drop6', 'lift6'])
    assert.equal(normalize({ ...base, stance }).stance, 'stock');
  const wheels = {
    'street-temp': 'Stock',
    'torq-thrust-18': 'American Racing Torq Thrust II · 18″',
    'torq-thrust-20': 'American Racing Torq Thrust II · 20″',
    [coysC70.id]: coysC70.label,
  };
  assert.equal(base.wheelId, 'street-temp');
  assert.equal(normalize({ ...base, wheelId: 'rocket-attack-20' }).wheelId, 'street-temp');
  for (const [stance, label] of [['stock', 'Stock'], ['drop2', '2″ lower'], ['drop4', '4″ lower'], ['frame', 'Laying frame']])
  for (const [wheelId, wheelLabel] of Object.entries(wheels))
  for (const paintMode of ['Solid', 'Two-tone']) {
    const c = normalize({ ...base, stance, wheelId, paintMode, contrastRoof: true, color: '#145bac', secondaryColor: '#ffae21' });
    assert.deepEqual(availableWheelIds(v, c), Object.keys(wheels));
    assert.equal(c.wheelId, wheelId);
    assert.equal(summary(c).Wheels, wheelLabel);
    assert.deepEqual([c.stance, c.paintMode, c.contrastRoof], [stance, paintMode, false]);
    assert.equal(summary(c)['Ride height'], label);
    assert.equal(summary(c)['Two-tone pattern'], paintMode === 'Solid' ? 'Not applicable' : 'Upper cab');
    assert.deepEqual(readShare(shareHash(c)), c);
    for (const view of views) {
      const svg = renderSvg(c, view);
      const replacement = wheelId !== 'street-temp' && view !== 'front';
      const stockWheel = renderSvg({ ...c, wheelId: 'street-temp' }, view);
      assert.equal(svg !== stockWheel, replacement);
      assert.equal(svg.includes('data-layer="wheel-photos"'), replacement);
      assert.ok(svg.includes(`data-layer="reference-artwork" href="/designer/studio/chevrolet-3100-v1/${view}/studio.png"`));
      if (replacement) {
        const at = svg.indexOf('data-layer="wheel-photos"');
        if (stance === 'stock') assert.ok(at > svg.indexOf('data-layer="paint-mask"'));
        else assert.ok(at < svg.indexOf('data-drop='));
        const transforms = (s) => [...s.matchAll(/<g transform="(translate\([^)]+\) rotate\([^)]+\) scale\([^)]+\))"/g)].map((m) => m[1]);
        const hubs = transforms(svg);
        assert.equal(hubs.length, 2);
        assert.deepEqual(hubs, transforms(renderSvg({ ...c, stance: 'stock' }, view)));
        assert.equal(hubs.filter((t) => t.includes('scale(-')).length, view === 'rear-quarter' ? 2 : 0);
        if (wheelId.startsWith('torq-thrust-')) {
          const source = view === 'side' ? 'side' : 'front-quarter';
          assert.ok(svg.includes(`/c10-1971-torq-v1/${wheelId.slice(-2)}/stock/${source}.png`));
          assert.ok(!svg.includes('/coys-c70-'));
        } else assert.ok(svg.includes('/coys-c70-xl-v1/'));
      }
      assert.notEqual(svg, renderSvg({ ...c, color: '#ffffff' }, view));
      const drop = v.views[view].studio.bodyDrop;
      assert.ok(drop.frame > drop.drop4 && drop.drop4 === 2 * drop.drop2 && drop.drop2 > 0);
      if (stance !== 'stock') {
        const stock = renderSvg({ ...c, stance: 'stock' }, view);
        const assets = (markup) => [...new Set([...markup.matchAll(/href="(\/designer\/[^"]+)"/g)].map((m) => m[1]))];
        assert.deepEqual(assets(svg), assets(stock));
        assert.ok(svg.includes(drop.edge));
        assert.ok(stock.includes('data-drop=') === false);
        if (paintMode === 'Two-tone') assert.ok(svg.includes(v.views[view].studio.upperCab));
      }
      assert.equal(svg.includes('data-drop='), stance !== 'stock');
      if (drop[stance]) assert.ok(svg.includes('data-drop="' + drop[stance] + '"'));
      assert.equal(svg.includes('upper-cab-mask'), paintMode === 'Two-tone');
      assert.equal(svg === renderSvg({ ...c, secondaryColor: '#ffffff' }, view), paintMode === 'Solid');
      const embedded = await embedArtwork(svg, async (path) => {
        assert.ok(path.includes('/chevrolet-3100-v1/' + view + '/') ||
          (replacement && path.includes(wheelId === coysC70.id ? '/coys-c70-xl-v1/' : '/c10-1971-torq-v1/')));
        return `data:image/${path.endsWith('.webp') ? 'webp' : 'png'};base64,` + readFileSync(resolve('public' + path)).toString('base64');
      });
      assert.ok(!embedded.includes('/designer/'));
    }
  }
});
