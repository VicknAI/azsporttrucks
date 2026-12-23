'use client';
import { useId, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Plus,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  summary,
  type Configuration,
  type Vehicle,
} from '@/lib/designer/manifest';
import {
  packageGroups,
  recommendedChassis,
  recommendedParts,
  type PartKind,
  type PartsSelection,
} from '@/lib/designer/parts';
import type { QuoteIntent } from '@/lib/designer/quote';

type Option = {
  id: string;
  name: string;
  spec: string;
  group?: string;
  drive?: string;
  description?: string;
  features?: string;
  consideration?: string;
  url?: string;
};

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function optionsFor(vehicle: Vehicle, stance: string) {
  const engines: Option[] = recommendedParts(vehicle, 'All packages').map(
    (part) => ({
      id: part.sku,
      name: `${part.engine} + ${part.transmission}`,
      spec: `${part.details} · ${part.gearbox}`,
      group: part.group,
      drive: part.drive,
      url: part.url,
    }),
  );
  const frames: Option[] = recommendedChassis(vehicle, stance).map((frame) => {
    const group =
      vehicle.model === 'C10'
        ? ['Street', 'Street & track'][frame.category]
        : ['Street 4×4', 'Street & trail', 'Off-road'][frame.category];
    // TCI's Pro-Touring listing has changed since the guide was priced.
    // Leave the selling price to Nick instead of quoting the old figure.
    const price = frame.id === 'tci-touring' ? undefined : frame.price;
    return {
      id: frame.id,
      name: `${frame.brand} ${frame.name}`,
      spec: `${group} · ${price ? 'From ' + dollars.format(price) : 'Price on request'}`,
      group,
      description: frame.summary,
      features: frame.features,
      consideration: [frame.consideration, frame.priceNote]
        .filter(Boolean)
        .join(' '),
      url: frame.url,
    };
  });
  return { engines, frames };
}

function PartRow({
  option,
  selected,
  onSelect,
  expanded = false,
}: {
  option: Option;
  selected?: string;
  onSelect: (id: string) => void;
  expanded?: boolean;
}) {
  const added = selected === option.id;
  const label = added ? 'Remove' : selected ? 'Swap' : 'Add';
  const Icon = added ? Check : selected ? ArrowLeftRight : Plus;
  const specId = useId();
  return (
    <li className="part-row">
      <button
        type="button"
        className="part-choice"
        onClick={() => onSelect(option.id)}
        aria-pressed={added}
        aria-describedby={specId}
        aria-label={`${label} ${option.name}${option.drive ? ' ' + option.drive : ''} ${added ? 'from' : 'into'} quote`}
      >
        <span>
          <strong>
            {option.name} {option.drive && <b>{option.drive}</b>}
          </strong>
          <span id={specId} className="part-spec">
            {option.spec}
          </span>
        </span>
        <span className="part-toggle">
          <Icon size={16} aria-hidden />
          {added ? 'Added' : label}
        </span>
      </button>
      {expanded && (
        <div className="part-details">
          {option.description && <p>{option.description}</p>}
          {option.features && (
            <details>
              <summary>Features &amp; fitment</summary>
              <p>{option.features}</p>
              <p>{option.consideration}</p>
            </details>
          )}
          <a href={option.url} target="_blank" rel="noopener noreferrer">
            {option.drive
              ? 'GM Performance Motor specs & price'
              : 'Manufacturer details'}
            <ArrowUpRight size={15} aria-hidden />
          </a>
        </div>
      )}
    </li>
  );
}

function PartCategory({
  kind,
  vehicle,
  options,
  selected,
  onSelect,
}: {
  kind: PartKind;
  vehicle: Vehicle;
  options: Option[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState('');
  const engine = kind === 'engine';
  const title = engine ? 'Engine packages' : 'Chassis';
  const filters = engine
    ? packageGroups
    : ['All chassis', ...new Set(options.map((item) => item.group!))];
  const results = options.filter((item) => !group || item.group === group);
  // Show a second engine family when there is one for this drivetrain.
  const preferred = engine
    ? options.filter((item) => item.drive === options[0]?.drive)
    : options;
  const featured = preferred.slice(0, 2);
  if (engine && featured.length > 1) {
    featured[1] =
      preferred.find((item) => item.id === 'LT162LWetSumpw10L90-E') ??
      featured[1];
  }
  const chosen = options.find((item) => item.id === selected);
  if (chosen && !featured.includes(chosen)) featured.splice(1, 1, chosen);
  if (!options.length)
    featured.push({
      id: 'ask',
      name: engine ? 'Help me choose an engine' : 'Help me choose a chassis',
      spec: engine
        ? 'Nick can match a transmission to your power goals and driving style.'
        : `Ask Nick to check the wheelbase, ride height and drivetrain for your ${vehicle.label}.`,
    });
  return (
    <article className="part-category">
      <div className={`part-banner part-banner-${kind}`}>
        <div>
          <h3>{title}</h3>
          {options.length > 0 ? (
            <Dialog
              open={open}
              onOpenChange={(value) => {
                setOpen(value);
                if (value) setGroup('');
              }}
            >
              <DialogTrigger
                className="part-browse"
                aria-label={`View all ${options.length} ${engine ? 'packages' : 'chassis'}`}
              >
                <span>
                  View all {options.length}
                  <span className="part-browse-noun">
                    {' '}
                    {engine ? 'packages' : 'chassis'}
                  </span>
                </span>
                <ArrowRight size={16} aria-hidden />
              </DialogTrigger>
              <DialogContent className="designer-modal parts-modal">
                <DialogTitle>
                  {engine ? 'Engine packages' : 'Chassis options'}
                </DialogTitle>
                <DialogDescription>
                  {vehicle.label} ·{' '}
                  {engine
                    ? 'Chevrolet Performance Connect & Cruise. Check 2WD or 4WD for your build. Conversions may need extra work.'
                    : 'Starting prices from our chassis guide vary with equipment. Nick will confirm current pricing and fitment.'}
                </DialogDescription>
                <fieldset
                  className="parts-filters"
                  aria-label={`Filter ${title}`}
                >
                  {filters.map((name, index) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={group === (index ? name : '')}
                      onClick={() => setGroup(index ? name : '')}
                    >
                      {name}
                    </button>
                  ))}
                </fieldset>
                <ul
                  key={group}
                  className="parts-results"
                  aria-label={`${results.length} options`}
                >
                  {results.map((item) => (
                    <PartRow
                      key={item.id}
                      option={item}
                      selected={selected}
                      expanded
                      onSelect={(id) => {
                        onSelect(id);
                        setOpen(false);
                      }}
                    />
                  ))}
                </ul>
              </DialogContent>
            </Dialog>
          ) : (
            <span className="part-match">Custom fitment</span>
          )}
        </div>
      </div>
      <ul className="parts-featured">
        {featured.map((item) => (
          <PartRow
            key={item.id}
            option={item}
            selected={selected}
            onSelect={onSelect}
          />
        ))}
      </ul>
      {engine && featured.length === 1 && options.length > 1 && (
        <p className="part-conversion">
          Planning a 2WD conversion? See all packages for additional options.
        </p>
      )}
    </article>
  );
}

export function RecommendedParts({
  config,
  vehicle,
  onChange,
  onQuote,
}: {
  config: Configuration;
  vehicle: Vehicle;
  onChange: (parts: PartsSelection) => void;
  onQuote: (intent: QuoteIntent) => void;
}) {
  const details = summary(config);
  const { engines, frames } = optionsFor(vehicle, config.stance);
  const parts = config.parts;
  const engine = engines.find((p) => p.id === parts?.engine);
  const selected = [
    parts?.engine === 'ask'
      ? 'Engine advice'
      : engine && `${engine.name} (${engine.drive})`,
    parts?.chassis === 'ask'
      ? 'Chassis advice'
      : frames.find((p) => p.id === parts?.chassis)?.name,
  ].filter(Boolean);
  function toggle(kind: PartKind, id: string) {
    onChange({ ...parts, [kind]: parts?.[kind] === id ? undefined : id });
  }
  return (
    <section
      className="build-parts"
      id="build-parts"
      tabIndex={-1}
      aria-labelledby="build-parts-title"
    >
      <div className="eyebrow">
        <i aria-hidden />
        {details.Vehicle} ·{' '}
        {details['Ride height'] === 'Stock'
          ? 'Stock height'
          : details['Ride height']}
      </div>
      <h2 id="build-parts-title">Recommended Parts for This Build</h2>
      <p className="parts-intro">
        {engines.length
          ? 'Pick an engine and transmission package, a chassis, or both.'
          : 'Tell Nick which parts you need help choosing.'}{' '}
        Nick will check fitment and confirm current pricing.
      </p>
      <div className="part-categories">
        <PartCategory
          kind="engine"
          vehicle={vehicle}
          options={engines}
          selected={parts?.engine}
          onSelect={(id) => toggle('engine', id)}
        />
        <PartCategory
          kind="chassis"
          vehicle={vehicle}
          options={frames}
          selected={parts?.chassis}
          onSelect={(id) => toggle('chassis', id)}
        />
      </div>
      <div className="parts-quote">
        <div aria-live="polite" aria-atomic="true">
          <strong>
            {selected.length ? 'In your quote' : 'Need help choosing?'}
          </strong>
          <p>
            {selected.length
              ? selected.join(' · ')
              : 'Ask Nick to price the parts or plan your complete build.'}
          </p>
        </div>
        <button
          type="button"
          className="design-button primary"
          onClick={() => onQuote('parts')}
        >
          Get parts pricing <ArrowUpRight size={17} aria-hidden />
        </button>
        <button
          type="button"
          className="design-button"
          onClick={() => onQuote('build')}
        >
          Quote my full build <ArrowUpRight size={17} aria-hidden />
        </button>
      </div>
    </section>
  );
}
