'use client';
import {
  useEffect,
  useId,
  useState,
  type SyntheticEvent,
  type ReactNode,
} from 'react';
import Image from 'next/image';
import { Download, Share2, RotateCcw, Save, ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  paintPresetsFor,
  coysC70,
  kmcWheelOptions,
  staggeredWheelSets,
  staggeredWheelStyles,
  titan7Packages,
  sizedWheelOptions,
  pickupStanceOptions,
  availableWheelIds,
  defaultConfiguration,
  fitmentNotice,
  manufacturers,
  normalize,
  summary,
  vehicles,
  viewLabels,
  views,
  type Configuration,
} from '@/lib/designer/manifest';
import { escapeHtml, renderSvg } from '@/lib/designer/render';
import { embedArtwork } from '@/lib/designer/export';
import { partDetails } from '@/lib/designer/parts';
import { RecommendedParts } from './recommended-parts';
import { QuoteRequest } from './quote-request';
import {
  preparePartsEmail,
  prepareQuoteEmail,
  quoteRecipient,
  type QuoteEmail,
  type QuoteIntent,
} from '@/lib/designer/quote';
import {
  draftKey,
  readDraft,
  readShare,
  shareHash,
  storeLead,
  type MockLead,
} from '@/lib/designer/storage';

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly (string | { id: string; label: string })[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="design-field">
      <label htmlFor={id}>{label}</label>
      <NativeSelect
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option
            key={typeof o === 'string' ? o : o.id}
            value={typeof o === 'string' ? o : o.id}
          >
            {typeof o === 'string' ? o : o.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
function Category({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={id}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>
        <div className="category-fields">{children}</div>
      </AccordionContent>
    </AccordionItem>
  );
}
function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="design-color">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="color"
        value={value}
        onInput={(e) => onChange(e.currentTarget.value)}
        onChange={(e) => onChange(e.target.value)}
      />
      <span>{value.toUpperCase()}</span>
    </div>
  );
}
function BuildSummary({ config }: { config: Configuration }) {
  return (
    <dl className="design-summary">
      {Object.entries(summary(config)).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
const actions = {
  save: 'Save Build',
  download: 'Download Build',
  quote: 'Request a Quote',
};
type Action = keyof typeof actions;

// Keep funnel events free of contact info, truck details and request references.
function trackQuote(
  event: 'designer_quote_start' | 'designer_quote_received' | 'designer_email_draft',
  intent: QuoteIntent,
  { parts }: Configuration,
) {
  const layer = (window as Window & { dataLayer?: unknown[] }).dataLayer;
  if (!Array.isArray(layer)) return;
  const interest = parts?.engine ? (parts.chassis ? 'both' : 'engine') : parts?.chassis ? 'chassis' : 'none';
  layer.push({ event, quote_type: intent, part_interest: interest });
}

export function Designer({ children }: { children?: ReactNode }) {
  const [config, setConfig] = useState<Configuration>(defaultConfiguration());
  // The Cybertruck is a temporary preview. Keep the real build intact for drafts and quotes.
  const [cybertruck, setCybertruck] = useState<'loading' | 'ready' | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const [readyDownload, setReadyDownload] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [review, setReview] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [quoteEmail, setQuoteEmail] = useState<QuoteEmail | null>(null);
  const [quoteIntent, setQuoteIntent] = useState<QuoteIntent>('build');
  const [directQuote, setDirectQuote] = useState(false);
  const [quoteSiteKey, setQuoteSiteKey] = useState('');
  useEffect(() => {
    const abort = new AbortController();
    fetch('/api/quotes/status', { cache: 'no-store', signal: abort.signal })
      .then(response => response.ok ? response.json() : null)
      .then((status: unknown) => {
        if (status && typeof status === 'object' && 'available' in status && status.available === true &&
            'siteKey' in status && typeof status.siteKey === 'string') setQuoteSiteKey(status.siteKey);
      })
      .catch(() => {});
    return () => abort.abort();
  }, []);
  const vehicle = vehicles.find((v) => v.id === config.vehicleId)!;
  const modelVehicles = vehicles.filter(
    (v) => v.manufacturer === vehicle.manufacturer && v.model === vehicle.model,
  );
  const availableWheels = availableWheelIds(vehicle, config);
  const offersCoys = availableWheels.includes(coysC70.id);
  const availableSets = staggeredWheelSets.filter((set) => availableWheels.includes(set.id));
  const selectedSet = availableSets.find((set) => set.id === config.wheelId);
  const titan7Package = titan7Packages.find((wheelPackage) => wheelPackage.id === config.wheelId);
  const sizedWheel = sizedWheelOptions.find((wheel) => config.wheelId.startsWith(`${wheel.id}-`));
  const availableSizedWheels = sizedWheelOptions.filter((wheel) => availableWheels.includes(`${wheel.id}-18`));
  const loweredK5 = vehicle.model === 'K5' && config.stance !== 'stock';
  const squarebodyPickup = ['C10', 'K10'].includes(vehicle.model) && vehicle.year >= 1973;
  const squarebodyC10 = squarebodyPickup && vehicle.model === 'C10';
  const blueSquarebodyPickup = squarebodyPickup && vehicle.year === 1973;
  const fixedAppearance = Boolean(vehicle.views.side.studio?.fixedAppearance);
  const paintScene = Boolean(vehicle.views.side.studio?.paintScene);
  const studioView = Boolean(vehicle.views[config.view].studio);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const shared = readShare(location.hash);
        const saved = shared || readDraft();
        if (saved) setConfig(saved);
        if (shared)
          setNotice(
            'Shared configuration loaded. Contact information is never included in a build link.',
          );
      } catch {
        setNotice(
          'The saved build or shared link could not be read. A fresh build is ready.',
        );
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(config));
    } catch {
      queueMicrotask(() =>
        setNotice(
          'Browser storage is unavailable. Your current build still works, but will not survive a refresh.',
        ),
      );
    }
  }, [config, ready]);
  useEffect(
    () => () => {
      if (readyDownload) URL.revokeObjectURL(readyDownload.url);
    },
    [readyDownload],
  );
  function update(patch: Partial<Configuration>) {
    setConfig((c) => normalize({ ...c, ...patch }));
    setShareUrl('');
    setSuccess('');
  }
  function changeVehicle(id: string) {
    const v = vehicles.find((v) => v.id === id)!;
    setShareUrl('');
    setSuccess('');
    setConfig((c) =>
      normalize({
        ...c,
        vehicleId: v.id,
        parts: undefined,
        direction: v.directions.includes(c.direction)
          ? c.direction
          : v.directions[0],
        stance: 'stock',
        trimPackage: 'unverified',
        trim: defaultConfiguration(v).trim,
      }),
    );
    setNotice(
      'Vehicle changed. Ride height, trim and parts selections have been reset.',
    );
  }
  function begin(which: Action, intent: QuoteIntent = 'build') {
    setReview(false);
    setSuccess('');
    setFormError('');
    setPhotos([]);
    setQuoteEmail(null);
    if (which === 'quote') {
      setQuoteIntent(intent);
      trackQuote('designer_quote_start', intent, config);
      if (quoteSiteKey) {
        setDirectQuote(true);
        return;
      }
      if (intent === 'parts') {
        setQuoteEmail(preparePartsEmail(config));
        trackQuote('designer_email_draft', intent, config);
        return;
      }
    }
    setAction(which);
  }
  async function share() {
    const url = location.origin + location.pathname + shareHash(config);
    setShareUrl(url);
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Build link copied. It includes your configuration only.');
    } catch {
      setNotice(
        'Copy the build link below. It includes your configuration only.',
      );
    }
  }
  async function downloadLead(lead: MockLead) {
    const cache = new Map<string, Promise<string>>();
    const loadImage = (path: string) => {
      if (!cache.has(path))
        cache.set(
          path,
          (async () => {
            const response = await fetch(path);
            if (!response.ok)
              throw new Error(
                'The artwork could not be loaded. Try preparing your build again.',
              );
            const blob = await response.blob();
            return new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') resolve(reader.result);
                else reject(new Error('The artwork could not be read.'));
              };
              reader.onerror = () =>
                reject(
                  new Error('The build sheet artwork could not be prepared.'),
                );
              reader.readAsDataURL(blob);
            });
          })(),
        );
      return cache.get(path)!;
    };
    const exportStates = await Promise.all(
      lead.renderStates.map(async (state) => ({
        ...state,
        svg: await embedArtwork(state.svg, loadImage),
      })),
    );
    const lines = Object.entries(summary(lead.configuration))
      .map(
        ([k, v]) =>
          `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`,
      )
      .join('');
    const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${lead.buildNumber} — AZ Sport Trucks</title><style>body{font:16px Arial;margin:32px auto;max-width:1000px;padding:20px;color:#222}h1{font-size:32px}th,td{text-align:left;padding:8px;border-bottom:1px solid #ddd}svg{width:100%;height:auto}article{break-inside:avoid}p{line-height:1.6}@media print{button{display:none}}</style><h1>AZ SPORT TRUCKS</h1><h2>${lead.buildNumber}</h2><p>Build preview — no quote submitted. Artwork and fitment are illustrative and must be confirmed with AZ Sport Trucks.</p><table>${lines}</table>${exportStates.map((r) => `<article><h2>${escapeHtml(viewLabels[r.view as keyof typeof viewLabels])}</h2>${r.svg}</article>`).join('')}<p>${fitmentNotice}</p><p>Contact Nick: Aztruckshootout@gmail.com</p></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${lead.buildNumber}.html`;
    setReadyDownload({ url, name: anchor.download });
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }
  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action || busy) return;
    setBusy(true);
    setFormError('');
    const form = new FormData(event.currentTarget);
    const contact = Object.fromEntries(
      [
        'name',
        'email',
        'phone',
        'location',
        'ownsTruck',
        'budget',
        'timeline',
        'description',
      ].map((k) => [
        k,
        typeof form.get(k) === 'string' ? (form.get(k) as string).trim() : '',
      ]),
    );
    const lead: MockLead = {
      buildNumber: `AZST-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
      action,
      contact,
      configuration: config,
      renderStates: views.map((v) => ({
        view: v,
        svg: renderSvg(config, v, `export-${v}`),
      })),
      photos,
      mock: true,
    };
    try {
      if (action === 'quote') {
        const email = prepareQuoteEmail({ ...lead, photoCount: photos.length });
        await downloadLead(lead);
        setQuoteEmail(email);
        trackQuote('designer_email_draft', 'build', config);
        setSuccess(
          'Your quote email is ready. Open your email app, attach the build sheet and any truck photos, then send it to Nick. Nothing has been sent yet.',
        );
        setAction(null);
        return;
      }
      await storeLead(lead);
      if (action === 'download') await downloadLead(lead);
      setSuccess(
        `${action === 'download' ? 'Build sheet prepared and saved locally' : 'Build saved locally'}. Build number: ${lead.buildNumber}. Nothing has been sent to Nick.`,
      );
      setAction(null);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Unable to save. Nothing was submitted.',
      );
    } finally {
      setBusy(false);
    }
  }
  const heading = (
    <div className="design-heading">
      <div>
        <p className="eyebrow">CLASSIC TRUCK COLOR VISUALIZER</p>
        <h1>
          DESIGN YOUR <em>BUILD.</em>
        </h1>
      </div>
      <p>Old-school soul. Your direction.</p>
    </div>
  );
  const controlsHeading = (
    <div className="controls-heading">
      <h2>MAKE IT YOURS</h2>
      <span>Selections stay with your build</span>
    </div>
  );
  const manufacturerChoice = (
    <Choice
      label="Manufacturer"
      value={cybertruck ? 'Tesla' : vehicle.manufacturer}
      options={[...manufacturers, 'Tesla']}
      onChange={(value) => {
        setCybertruck(value === 'Tesla' ? 'loading' : null);
        if (value !== 'Tesla' && value !== vehicle.manufacturer) {
          changeVehicle(vehicles.find((v) => v.manufacturer === value)!.id);
        }
      }}
    />
  );

  if (cybertruck) {
    return (
      <main id="main" className="designer" data-cybertruck={cybertruck}>
        {heading}
        <div className="designer-grid">
          <section className="design-stage" aria-label="Vehicle preview">
            <div className="render-dock">
              <div className="render-heading">
                <h2>Tesla Cybertruck</h2>
              </div>
              <div className="truck-render cybertruck-render" aria-live="polite">
                <Image
                  src="/designer/cybertruck.webp"
                  alt="GTFO"
                  width={1942}
                  height={809}
                  unoptimized
                  onLoad={() => setCybertruck('ready')}
                />
              </div>
            </div>
          </section>
          <aside className="design-controls" aria-label="Build configuration">
            {controlsHeading}
            <Accordion defaultValue={['vehicle']} multiple>
              <Category id="vehicle" title="01 / Vehicle">
                {manufacturerChoice}
                <div className="design-field">
                  <label htmlFor="cybertruck-model">Model</label>
                  <NativeSelect id="cybertruck-model">
                    <option>Cybertruck</option>
                  </NativeSelect>
                </div>
                <button
                  type="button"
                  className="design-button primary"
                  onClick={() => setCybertruck(null)}
                >
                  <ArrowLeft size={16} aria-hidden /> Back to my build
                </button>
              </Category>
            </Accordion>
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="designer">
      {heading}
      <div className="designer-grid">
        <section className="design-stage" aria-label="Vehicle preview">
          <div className="render-dock">
            <div className="render-heading">
              <div>
                <h2>{vehicle.label}</h2>
                <span>
                  {vehicle.manufacturer} · {vehicle.model}
                  {vehicle.manufacturer === 'Ford' && ['F-100', 'F-150'].includes(vehicle.model)
                    ? ' · Regular-cab short-bed'
                    : ''}
                </span>
              </div>
              <span className="preview-tag">
                {studioView ? 'STUDIO STUDY' : 'MOCK ARTWORK'}
              </span>
            </div>
            <div
              className="truck-render"
              dangerouslySetInnerHTML={{
                __html: renderSvg(config, config.view, 'main'),
              }}
            />
            <fieldset className="view-buttons" aria-label="Vehicle view">
              {views.map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-pressed={config.view === v}
                  onClick={() => update({ view: v })}
                >
                  {viewLabels[v]}
                </button>
              ))}
            </fieldset>
          </div>
          <div className="render-meta">
            <span>{summary(config)['Ride height']}</span>
            <span>
              {config.finish} · {config.paintMode}
            </span>
            <span>{vehicle.yearEnd ? `${vehicle.year}–${vehicle.yearEnd} group` : `${vehicle.year} selected separately`}</span>
          </div>
          <p className="design-note">
            {vehicle.model === '3100'
              ? 'Advance Design through 1955 First Series. Try a contrasting upper cab and compare stock, Torq Thrust II, and COYS wheels at four ride heights.'
              : vehicle.model === 'OBS'
              ? 'Regular cab, short box, Fleetside bed. Try contrasting rockers, change the cab roof color, and compare stock or staggered wheels at four ride heights.'
              : vehicle.model === 'K5' && vehicle.year >= 1976
              ? vehicle.roofOptions.length
                ? 'Choose a paint layout and rear hardtop color. Compare the original wheels with chrome COYS at the pictured ride height.'
                : 'This two-door Blazer has a fixed steel roof. Compare the original wheels with chrome COYS at the pictured ride height.'
              : fixedAppearance
              ? '1972 K10 reference artwork, shared with the 1971 body style. Paint, chrome trim, wheels, tires, and stance stay as pictured.'
              : vehicle.views.side.studio?.solidOnly
                ? 'Preview single-color paint in gloss or satin. Two-tone finishes are coming later. Trim, wheels, tires, and stance stay as pictured.'
              : vehicle.views.side.studio?.stanceRoots
                ? vehicle.views.side.studio?.wheelScenes
                  ? 'Preview paint, two-tone, roof color, four ride heights, and wheel options.'
                  : 'Preview paint, two-tone, roof color, and four ride heights. OEM wheels and chrome trim stay with your build.'
              : vehicle.views.side.studio?.wheelScenes
                ? titan7Package
                  ? 'Preview paint, two-tone, and roof color with Titan7 T-AK1 wheels and your selected 37-inch BFGoodrich Baja T/A tires.'
                  : 'Preview paint, two-tone, roof color, and wheel options with the pictured tires and stance.'
              : studioView
                ? 'Studio artwork study: preview paint, two-tone, and roof color. Exterior trim, wheels, tires, and stance stay as pictured. Details are not factory-verified.'
                : 'Schematic preview artwork is shared across these years. Grilles, lighting, trim, and proportions are not factory-accurate.'}
          </p>
          <div className="build-current">
            <div>
              <span className="eyebrow">YOUR CURRENT BUILD</span>
              <p>
                {vehicle.label} ·{' '}
                {fixedAppearance
                  ? 'Red / white reference look'
                  : config.color.toUpperCase()}
              </p>
            </div>
            <button className="design-button" onClick={() => setReview(true)}>
              Review build <ArrowUpRight size={16} />
            </button>
          </div>
          <p className="fitment-note">{fitmentNotice}</p>
          <div className="secondary-actions">
            <button onClick={() => begin('download')}>
              <Download size={16} />
              Download Build
            </button>
            <button onClick={share}>
              <Share2 size={16} />
              Share Build
            </button>
            <button
              onClick={() => {
                setConfig(defaultConfiguration());
                setNotice(
                  'Configuration reset. Previously saved lead records remain on this device.',
                );
                setShareUrl('');
                history.replaceState(null, '', location.pathname);
              }}
            >
              <RotateCcw size={16} />
              Reset design
            </button>
          </div>
          {shareUrl && (
            <label className="share-field" htmlFor="share-link">
              Configuration-only link
              <Input
                id="share-link"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
              />
              <small>
                Anyone with this link can view your selected colors and
                configuration. Contact details are not included.
              </small>
            </label>
          )}
        </section>
        <aside className="design-controls" aria-label="Build configuration">
          {controlsHeading}
          <Accordion defaultValue={['vehicle']} multiple>
            <Category id="vehicle" title="01 / Vehicle">
              {manufacturerChoice}
              <Choice
                label="Model"
                value={vehicle.model}
                options={[
                  ...new Set(
                    vehicles
                      .filter((v) => v.manufacturer === vehicle.manufacturer)
                      .map((v) => v.model),
                  ),
                ]}
                onChange={(value) =>
                  changeVehicle(
                    vehicles.find(
                      (v) =>
                        v.manufacturer === vehicle.manufacturer &&
                        v.model === value,
                    )!.id,
                  )
                }
              />
              <Choice
                label={modelVehicles.some((v) => v.yearEnd) ? 'Year / year group' : 'Exact model year'}
                value={vehicle.id}
                options={modelVehicles.map((v) => ({
                  id: v.id,
                  label: v.yearEnd ? `${v.year}–${v.yearEnd}` : String(v.year),
                }))}
                onChange={changeVehicle}
              />
              {vehicle.manufacturer === 'Ford' && !vehicle.views.side.studio && (
                <p className="design-note">
                  F-100 / F-150 coverage is still to be selected. No badge or
                  fitment is confirmed.
                </p>
              )}
            </Category>
            <Category id="paint" title="02 / Paint & finish">
              {fixedAppearance ? (
                <p className="design-note">
                  Red body, white center band, and red cab roof stay as
                  pictured. Custom paint previews are being refined; tell Nick
                  your preferred colors in your build request.
                </p>
              ) : (
                <>
                  {(['C10', 'K10', 'Bronco'].includes(vehicle.model) || vehicle.referencePaint) && (
                    <button
                      className="design-button"
                      onClick={() =>
                        vehicle.referencePaint ? update({
                          color: vehicle.referencePaint.color,
                          secondaryColor: vehicle.referencePaint.secondaryColor,
                          roofColor: vehicle.referencePaint.secondaryColor,
                          paintMode: vehicle.referencePaint.paintMode ?? 'Two-tone',
                          twoToneStyle: vehicle.views.side.studio?.rockerOnly ? 'Rocker' : 'Center band',
                          contrastRoof: vehicle.referencePaint.contrastRoof,
                          cabPaint: vehicle.roofOptions.length ? 'Roof only' : 'Roof and pillars',
                          ...(vehicle.roofOptions.length ? { roof: 'White top' } : {}),
                        }) : update({
                          color: blueSquarebodyPickup ? '#237cae' : vehicle.id === 'Chevrolet-K10-1967' ? '#087ca2' : vehicle.id === 'Chevrolet-K10-1968' ? '#20584b' : vehicle.id === 'Chevrolet-C10-1967' ? '#63aba6' : vehicle.id === 'Chevrolet-C10-1968' ? '#087fb8' : '#d34b20',
                          secondaryColor: '#f1eee5',
                          roofColor: '#f1eee5',
                          paintMode: ['Chevrolet-K10-1967', 'Chevrolet-K10-1968', 'Chevrolet-C10-1967', 'Chevrolet-C10-1968'].includes(vehicle.id) ? 'Solid' : 'Two-tone',
                          twoToneStyle: vehicle.views.side.studio?.rockerOnly ? 'Rocker' : 'Center band',
                          contrastRoof: !['Chevrolet-C10-1968', 'Chevrolet-K10-1967', 'Chevrolet-K10-1968', 'Chevrolet-K10-1975-1976'].includes(vehicle.id),
                          cabPaint: 'Roof and pillars',
                        })
                      }
                    >
                      {vehicle.referencePaint?.label ?? (blueSquarebodyPickup ? 'Blue / white reference look' : vehicle.id === 'Chevrolet-K10-1967' ? 'Blue-green reference look' : vehicle.id === 'Chevrolet-K10-1968' ? 'Green reference look' : vehicle.id === 'Chevrolet-C10-1967' ? 'Seafoam / white reference look' : vehicle.id === 'Chevrolet-C10-1968' ? 'Blue reference look' : 'Orange / white reference look')}
                    </button>
                  )}
                  {vehicle.manufacturer === 'Ford' && vehicle.model === 'F-100' && (
                    <button
                      className="design-button"
                      onClick={() => update({
                        color: '#b3b3b3',
                        secondaryColor: '#17355b',
                        paintMode: 'Two-tone',
                        twoToneStyle: 'Center band',
                        contrastRoof: false,
                        cabPaint: 'Roof and pillars',
                      })}
                    >
                      Silver / navy reference look
                    </button>
                  )}
                  <fieldset
                    className="paint-presets"
                    aria-label="Paint presets"
                  >
                    {paintPresetsFor(vehicle).map((color) => (
                      <button
                        key={color.hex}
                        title={color.name}
                        aria-label={color.name}
                        aria-pressed={config.color === color.hex}
                        style={{ background: color.hex }}
                        onClick={() => update({ color: color.hex })}
                      >
                        {config.color === color.hex ? '✓' : ''}
                      </button>
                    ))}
                  </fieldset>
                  <ColorField
                    label="Body color"
                    value={config.color}
                    onChange={(value) => update({ color: value })}
                  />
                  <Choice
                    label="Finish"
                    value={config.finish}
                    options={['Gloss', 'Satin']}
                    onChange={(value) =>
                      update({ finish: value as Configuration['finish'] })
                    }
                  />
                  <Choice
                    label="Paint layout"
                    value={config.paintMode}
                    options={vehicle.views.side.studio?.solidOnly ? ['Solid'] : ['Solid', 'Two-tone']}
                    onChange={(value) =>
                      update({ paintMode: value as Configuration['paintMode'] })
                    }
                  />
                  {config.paintMode === 'Two-tone' && (
                    <>
                      {vehicle.model !== 'OBS' && (vehicle.views.side.studio?.rockerPaint || ['C10', 'K10'].includes(vehicle.model)) && (
                        <Choice
                          label="Two-tone pattern"
                          value={config.twoToneStyle}
                          options={
                            vehicle.views.side.studio?.rockerOnly ? ['Rocker'] : paintScene
                              ? vehicle.views.side.studio?.rockerPaint
                                ? ['Center band', 'Rocker']
                                : ['Center band']
                              : ['Center band', 'Lower body']
                          }
                          onChange={(value) =>
                            update({
                              twoToneStyle:
                                value as Configuration['twoToneStyle'],
                            })
                          }
                        />
                      )}
                      <ColorField
                        label={vehicle.model === '3100' ? 'Upper cab color' : vehicle.model === 'OBS' ? 'Rocker color' : 'Secondary color'}
                        value={config.secondaryColor}
                        onChange={(value) => update({ secondaryColor: value })}
                      />
                    </>
                  )}
                  {vehicle.roofOptions.length > 0 && (
                    <>
                      <Choice
                        label={vehicle.model === 'K5' ? 'K5 roof option' : 'Rear hardtop'}
                        value={config.roof}
                        options={vehicle.roofOptions}
                        onChange={(value) => update({ roof: value })}
                      />
                      <p className="design-note">
                        {vehicle.roofDescription ?? (vehicle.model === 'Bronco'
                          ? 'Choose a white, black, or body-color rear hardtop, or Top off to reveal the black vinyl interior. The fixed steel front cab stays body color.'
                          : vehicle.views.side.studio?.openTopRoot
                          ? 'Choose a white, black, or body-color full hardtop, or remove it to reveal the open cabin. Black dash and roll bar, with gray/black patterned seat centers.'
                          : 'Top off uses a separate interior and bed-rail placeholder. Final seating, shadows, and roof details are pending artwork.')}
                      </p>
                    </>
                  )}
                  {!vehicle.roofOptions.length && vehicle.contrastingRoof && (
                    <>
                      <Choice
                        label="Contrasting cab roof"
                        value={config.contrastRoof ? 'Yes' : 'No'}
                        options={['No', 'Yes']}
                        onChange={(value) =>
                          update({
                            contrastRoof: value === 'Yes',
                            ...(value === 'Yes' &&
                            ['C10', 'K10'].includes(vehicle.model)
                              ? { cabPaint: 'Roof and pillars' as const }
                              : {}),
                          })
                        }
                      />
                      {config.contrastRoof && (
                        <>
                          <ColorField
                            label="Roof color"
                            value={config.roofColor}
                            onChange={(value) => update({ roofColor: value })}
                          />
                          {squarebodyPickup && <p className="design-note">Colors the roof and cab back. Door window frames retain the body color.</p>}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </Category>
            <Category id="stance" title="03 / Stance">
              {vehicle.views.side.studio?.stanceRoots ? (
                <>
                  <Choice
                    label="Ride height"
                    value={config.stance}
                    options={vehicle.model === 'K5'
                      ? pickupStanceOptions.map((stance) => stance.id === 'stock' ? { ...stance, label: 'As pictured' } : stance)
                      : pickupStanceOptions}
                    onChange={(stance) => update({ stance })}
                  />
                  <p className="design-note">
                    {vehicle.model === '3100'
                      ? 'All four ride heights keep your wheel choice. Laying frame shows the truck parked with the suspension fully lowered.'
                      : vehicle.model === 'K5'
                       ? loweredK5
                         ? config.stance === 'frame'
                           ? 'Laying frame shows the Blazer parked with air suspension fully lowered and street tires.'
                           : 'Lowered previews use street tires with the selected wheels. Nick will confirm suspension and fitment.'
                         : vehicle.picturedStanceDescription ?? 'As pictured keeps the original off-road tires. Choose a lower ride height for street tires. The COYS C-70 is available at every height.'
                       : config.stance === 'frame'
                      ? 'Laying frame shows the truck parked with air suspension fully lowered.'
                      : squarebodyC10 && config.stance === 'stock'
                      ? 'Stock shows a factory-style two-wheel-drive height with street tires. Ride-height previews are illustrative; Nick will confirm suspension and fitment.'
                      : 'Compare ride heights with your selected wheels and tires.'}
                  </p>
                </>
              ) : <p className="design-note">
                {vehicle.model === 'Bronco'
                  ? 'This preview keeps the reference Bronco’s lifted stance and pictured tires. Discuss suspension changes with Nick when planning your build.'
                  : 'The preview keeps its pictured stance. Suspension changes can be discussed with Nick when planning your build.'}
              </p>}
            </Category>
            <Category id="wheels" title="04 / Wheels & tires">
              {availableWheels.length > 1 && (
                <Choice
                  label="Wheel style"
                  value={selectedSet?.style.id ?? sizedWheel?.id ?? config.wheelId}
                  options={[{ id: 'street-temp', label: loweredK5 ? 'Street' : 'Stock' },
                    ...[{ id: 'baja-polished', label: 'American Racing Baja — Polished' }, { id: 'baja-black', label: 'American Racing Baja - Black' }, ...kmcWheelOptions, ...titan7Packages].filter((wheel) => availableWheels.includes(wheel.id)),
                    ...availableSizedWheels,
                    ...(offersCoys ? [coysC70] : []),
                    ...staggeredWheelStyles.filter((style) => availableSets.some((set) => set.style.id === style.id))]}
                  onChange={(style) => {
                    const sets = availableSets.filter((set) => set.style.id === style);
                    if (sets.length) {
                      const diameter = selectedSet?.diameter ?? 20;
                      const next = sets.find((set) => set.diameter === diameter) ?? sets[0];
                      update({ wheelId: next.id });
                    } else if (availableSizedWheels.some((wheel) => wheel.id === style)) {
                      update({ wheelId: `${style}-${config.wheelId.endsWith('-20') || selectedSet ? '20' : '18'}` });
                    } else {
                      update({ wheelId: style });
                    }
                  }}
                />
              )}
              {selectedSet && (
                <Choice label="Wheel size" value={selectedSet.id}
                  options={availableSets.filter((set) => set.style.id === selectedSet.style.id)}
                  onChange={(wheelId) => update({ wheelId })} />
              )}
              {sizedWheel && (
                <Choice label="Wheel size" value={config.wheelId}
                  options={[{ id: `${sizedWheel.id}-18`, label: '18″' }, { id: `${sizedWheel.id}-20`, label: '20″' }].filter((wheel) => availableWheels.includes(wheel.id))}
                  onChange={(wheelId) => update({ wheelId })} />
              )}
              <p className="design-note">
                {config.wheelId === coysC70.id ? (
                  <>
                    Chrome with a deeper rear lip and a thin white stripe on the tire. COYS sells the Chevy center decal separately.
                    {vehicle.model === 'K5' && ' Confirm the bolt pattern, hub clearance, and tire size with Nick for your Blazer.'}
                    <br />
                    <a href={coysC70.url} target="_blank" rel="noopener noreferrer" className="underline">
                      See the C-70 mounted on a Chevy at COYS <ArrowUpRight size={14} className="inline" aria-hidden="true" />
                    </a>
                  </>
                ) : selectedSet ? (
                  <>
                    {selectedSet.style.brand} {selectedSet.style.label} · 5×5 shown. {selectedSet.style.id === 'uc143' && 'Also offered in 6×5.5. '}
                    {squarebodyC10
                      ? 'Confirm tire size and clearance with Nick for your ride height.'
                      : <>Pro Performance lists this set for 1988–1998 OBS pickups. {selectedSet.diameter === 22
                        ? 'The 22″ set requires extensive fender trimming. Check wheel tub clearance with Nick.'
                        : 'The vendor calls for rolled or trimmed fenders. Confirm fitment with Nick.'}</>}
                    <br />
                    <a href={squarebodyC10 && 'c10Url' in selectedSet.style ? selectedSet.style.c10Url : selectedSet.style.url}
                      target="_blank" rel="noopener noreferrer" className="underline">
                      See reference photos at Pro Performance <ArrowUpRight size={14} className="inline" aria-hidden="true" />
                    </a>
                  </>
                ) : vehicle.model === 'OBS'
                  ? 'Try American Racing or US Mag wheels with wider rears. Switch to a side or three-quarter view to compare wheel faces.'
                  : titan7Package
                  ? `17″ Titan7 T-AK1 wheels in Satin Titanium with ${titan7Package.tire} tires. This package changes both wheels and tires in all four views.`
                  : titan7Packages.some((wheelPackage) => availableWheels.includes(wheelPackage.id))
                  ? 'Compare Stock, American Racing Baja, KMC Impact, or Titan7 T-AK1 with 37″ BFG Project or KR EVO 2.0 tires.'
                  : vehicle.model === '3100'
                  ? 'Choose stock wheels, American Racing Torq Thrust II in 18″ or 20″, or the 20″ chrome COYS C-70 XL Forged. Use a side or three-quarter view to compare the rims.'
                  : offersCoys && vehicle.model === 'K5' && !loweredK5
                  ? availableWheels.includes('baja-polished')
                    ? 'Compare stock wheels, Baja, KMC Impact, and the 20″ chrome COYS C-70 XL Forged at the pictured ride height.'
                    : 'Choose the original Blazer wheels or the 20″ chrome COYS C-70 XL Forged. Use a side or three-quarter view to see the wheel faces.'
                  : availableWheels.includes('baja-polished')
                  ? 'Compare Stock, American Racing Baja, and KMC Impact wheels. Tire size and ride height stay as pictured.'
                  : squarebodyC10
                  ? 'Compare stock wheels, the 20″ chrome COYS C-70 XL Forged, 18″ or 20″ Torq Thrust II and Rocket Racing Attack, or the silver UC143 Scottsdale in 20″ or 22″.'
                  : offersCoys
                  ? 'Try the 20″ COYS C-70 XL Forged in chrome, or compare Torq Thrust II and Rocket Racing Attack in 18″ or 20″.'
                  : availableWheels.includes('rocket-attack-18')
                  ? `Compare ${loweredK5 ? 'Street' : 'Stock'}, Torq Thrust II, and Rocket Racing Attack. Choose 18″ or 20″ wheels; the 20″ option has a shorter tire sidewall. Nick will confirm final sizes and fitment.`
                  : vehicle.views.side.studio?.wheelScenes
                  ? 'Compare Stock with Torq Thrust II in 18″ or 20″. Nick will help confirm tire sizes and fitment for your build.'
                  : 'Wheels and tires stay as pictured. Nick can help select sizes and fitment for your build.'}
              </p>
              {config.wheelId === 'kmc-impact-beadlock-machined' && (
                <p className="design-note">KMC designates the Forged Beadlock for off-road use only. Nick can help confirm fitment for your build.</p>
              )}
              {titan7Package && (
                <p className="design-note">These Baja T/A KR tires are non-DOT competition tires. Wheel fitment and clearance for 37″ tires require a custom build; Nick will confirm the hub pattern, suspension, and clearances.</p>
              )}
            </Category>
          </Accordion>
        </aside>
      </div>
      <div className="design-status" aria-live="polite">
        {success ||
          notice ||
          (ready
            ? 'Your draft is kept on this device. No contact details are needed to design.'
            : 'Loading your draft…')}
      </div>
      {readyDownload && (
        <a
          className="design-button"
          href={readyDownload.url}
          download={readyDownload.name}
        >
          Download prepared build sheet <Download size={17} />
        </a>
      )}
      <div className="designer-actions">
        <div>
          <strong>{vehicle.label}</strong>
          <span>
            {summary(config)['Ride height']}{config.parts && ' · Parts selected'}
          </span>
        </div>
        <button
          className="design-button parts-jump"
          aria-controls="build-parts"
          aria-label="Parts & pricing"
          onClick={() => {
            const section = document.getElementById('build-parts');
            section?.focus({ preventScroll: true });
            section?.scrollIntoView({ block: 'start' });
          }}
        >
          <ArrowDown size={16} aria-hidden />
          <span>Parts<span className="action-extra"> &amp; pricing</span></span>
        </button>
        <button className="design-button" aria-label="Save Build" onClick={() => begin('save')}>
          <Save size={17} aria-hidden />
          <span>Save<span className="action-extra"> Build</span></span>
        </button>
        <button
          className="design-button primary"
          onClick={() => begin('quote')}
        >
          Quote my build <ArrowUpRight size={17} aria-hidden />
        </button>
      </div>
      <RecommendedParts
        key={vehicle.id}
        config={config}
        vehicle={vehicle}
        onChange={parts => update({ parts })}
        onQuote={intent => begin('quote', intent)}
      />
      {children}
      {quoteSiteKey && (
        <QuoteRequest
          open={directQuote}
          onOpenChange={setDirectQuote}
          configuration={config}
          intent={quoteIntent}
          siteKey={quoteSiteKey}
          onReceived={(reference) => {
            setSuccess(`Request received. Your reference number is ${reference}.`);
            trackQuote('designer_quote_received', quoteIntent, config);
          }}
        />
      )}
      <Dialog open={review} onOpenChange={setReview}>
        <DialogContent className="designer-modal review-modal">
          <DialogTitle>Review your build</DialogTitle>
          <DialogDescription>
            All four views use the same configuration. Artwork and fitment
            remain unverified.
          </DialogDescription>
          <div className="review-renders">
            {views.map((v) => (
              <figure key={v}>
                <div
                  dangerouslySetInnerHTML={{
                    __html: renderSvg(config, v, `review-${v}`),
                  }}
                />
                <figcaption>{viewLabels[v]}</figcaption>
              </figure>
            ))}
          </div>
          <BuildSummary config={config} />
          <p className="fitment-note">{fitmentNotice}</p>
          <div className="review-actions">
            <button className="design-button" onClick={() => setReview(false)}>
              Keep designing
            </button>
            <button className="design-button" onClick={() => begin('save')}>
              Save Build
            </button>
            <button
              className="design-button primary"
              onClick={() => begin('quote')}
            >
              Quote my full build
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setAction(null);
        }}
      >
        <DialogContent className="designer-modal">
          <DialogTitle>{action === 'quote' ? 'Request a full build quote' : action ? actions[action] : ''}</DialogTitle>
          <DialogDescription>
            {action === 'quote'
              ? 'Prepare an email to Nick with your build details. You will send it from your email app and attach your build sheet and photos yourself.'
              : 'Save this build on your device. Nothing is sent to AZ Sport Trucks.'}
          </DialogDescription>
          <div className="lead-build">
            {vehicle.label} ·{' '}
            {summary(config)['Ride height']}
            {Object.entries(partDetails(config.parts)).map(([label, value]) => (
              <small key={label}>{label} — {value}</small>
            ))}
            <small>
              Your build sheet includes the full configuration and all four
              concept views.
            </small>
          </div>
          <form onSubmit={submit} className="lead-form">
            <div className="lead-fields">
              {[
                { name: 'name', label: 'Name', type: 'text', complete: 'name' },
                {
                  name: 'email',
                  label: 'Email',
                  type: 'email',
                  complete: 'email',
                },
                { name: 'phone', label: 'Phone', type: 'tel', complete: 'tel' },
                {
                  name: 'location',
                  label: 'Location (city / state)',
                  type: 'text',
                  complete: 'address-level2',
                },
              ].map((field) => (
                <label key={field.name} htmlFor={field.name}>
                  {field.label}
                  <Input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.complete}
                    required
                    maxLength={160}
                  />
                </label>
              ))}
              <label htmlFor="ownsTruck">
                Do you already own the truck?
                <NativeSelect
                  id="ownsTruck"
                  name="ownsTruck"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select an option
                  </option>
                  <option>Yes</option>
                  <option>No</option>
                  <option>Currently shopping</option>
                </NativeSelect>
              </label>
              <label htmlFor="budget">
                Target budget
                <Input
                  id="budget"
                  name="budget"
                  placeholder="Amount or range, or undecided"
                  required
                  maxLength={120}
                />
              </label>
              <label htmlFor="timeline">
                Desired timeline
                <Input
                  id="timeline"
                  name="timeline"
                  placeholder="For example: 6–12 months or flexible"
                  required
                  maxLength={120}
                />
              </label>
            </div>
            <label htmlFor="description">
              Project description
              <Textarea
                id="description"
                name="description"
                required
                maxLength={3000}
                placeholder="How will you use the truck, and what matters most?"
              />
            </label>
            <label>
              Current truck pictures (optional)
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.target.files || []);
                  if (
                    selected.length > 3 ||
                    selected.some(
                      (f) =>
                        f.size > 5 * 1024 * 1024 ||
                        !['image/png', 'image/jpeg', 'image/webp'].includes(
                          f.type,
                        ),
                    )
                  ) {
                    setFormError(
                      'Choose up to 3 JPG, PNG, or WebP images, each 5 MB or smaller.',
                    );
                    setPhotos([]);
                    e.target.value = '';
                    return;
                  }
                  setPhotos(selected);
                  setFormError('');
                }}
              />
            </label>
            <p className="design-note">
              Up to 3 pictures, 5 MB each. Pictures are not uploaded.
              {action === 'quote'
                ? ' Attach them in your email app before sending.'
                : ' They are saved on this device with your build.'}{' '}
              Contact details and pictures are excluded from shared links and
              downloaded build sheets.
            </p>
            {photos.length > 0 && (
              <p className="design-note">
                Selected: {photos.map((p) => p.name).join(', ')}
              </p>
            )}
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <button
              type="submit"
              className="design-button primary"
              disabled={busy}
            >
              {busy
                ? 'Preparing your build…'
                : action === 'quote'
                  ? 'Prepare email to Nick'
                  : action === 'download'
                    ? 'Save & download build sheet'
                    : 'Save build on this device'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={quoteEmail !== null}
        onOpenChange={(open) => {
          if (!open) setQuoteEmail(null);
        }}
      >
        <DialogContent className="designer-modal">
          <DialogTitle>{quoteIntent === 'parts' ? 'Get parts pricing from Nick' : 'Send your build to Nick'}</DialogTitle>
          <DialogDescription>
            {quoteIntent === 'parts'
              ? 'Open your email app to send this request. You can add questions or truck photos before sending. Nothing has been sent yet.'
              : 'Your message is ready, but has not been sent. Copy the message below, open your email app, and attach the downloaded build sheet and any truck photos before sending.'}
          </DialogDescription>
          {quoteEmail && (
            <>
              <p>To: {quoteRecipient}</p>
              <p>Subject: {quoteEmail.subject}</p>
              <label htmlFor="quote-message">Your quote message</label>
              <Textarea
                id="quote-message"
                readOnly
                value={quoteEmail.body}
                rows={10}
              />
              <div className="review-actions">
                <button
                  className="design-button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(quoteEmail.body);
                      setNotice(
                        'Quote message copied. Paste it into your email.',
                      );
                    } catch {
                      setNotice(
                        'Select and copy the message above, then paste it into your email.',
                      );
                    }
                  }}
                >
                  Copy message
                </button>
                <a className="design-button primary" href={quoteEmail.href}>
                  Open email app <ArrowUpRight size={17} />
                </a>
                {quoteIntent === 'build' && readyDownload && (
                  <a
                    className="design-button"
                    href={readyDownload.url}
                    download={readyDownload.name}
                  >
                    Download build sheet <Download size={17} />
                  </a>
                )}
              </div>
              <output className="design-note" aria-live="polite">
                {notice}
              </output>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
