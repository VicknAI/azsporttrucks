import { summary, type Configuration } from './manifest';
import { partDetails } from './parts';

export const quoteRecipient = 'Aztruckshootout@gmail.com';

export type QuoteEmail = { subject: string; body: string; href: string };
export type QuoteIntent = 'parts' | 'build';

export function quoteBrief(configuration: Configuration, intent: QuoteIntent) {
  const chosen = Object.entries(partDetails(configuration.parts));
  if (intent === 'build' && !chosen.length) return '';
  return [
    intent === 'parts'
      ? 'Parts only — pricing, availability and fitment'
      : 'Complete build quote',
    ...chosen.map(([category, name]) => `${category} — ${name}`),
    ...(!chosen.length
      ? ['Please help me choose an engine package or chassis.']
      : []),
  ].join('\n');
}

// The live quote service is deployed separately. Keep the choices in the
// project description so the existing notification and private review show them.
export function prepareQuoteRequest(
  form: FormData,
  configuration: Configuration,
  intent: QuoteIntent,
) {
  const brief = quoteBrief(configuration, intent);
  const description = form.get('description');
  const notes =
    typeof description === 'string'
      ? description.trim().replace(/\r\n/g, '\n')
      : '';
  form.set('description', [brief, notes].filter(Boolean).join('\n\n'));
  form.set(
    'configuration',
    JSON.stringify({ ...configuration, parts: undefined }),
  );
  if (intent === 'parts') {
    form.set('budget', 'Not specified');
    form.set('timeline', 'Not specified');
  }
  return form;
}

export function preparePartsEmail(configuration: Configuration): QuoteEmail {
  const details = summary(configuration);
  const subject = `Parts pricing — ${details.Vehicle}`;
  const body = [
    'Hi Nick,',
    '',
    `Could you quote the following for my ${details.Vehicle}?`,
    '',
    quoteBrief(configuration, 'parts'),
    '',
    ...['Ride height', 'Wheels', 'Tires'].map(
      (key) => `${key} — ${details[key]}`,
    ),
  ].join('\n');
  return {
    subject,
    body,
    href: `mailto:${quoteRecipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  };
}

/** Build a draft only. Opening a mail link cannot confirm delivery. */
export function prepareQuoteEmail(input: {
  buildNumber: string;
  contact: Record<string, string>;
  configuration: Configuration;
  photoCount: number;
}): QuoteEmail {
  const details = summary(input.configuration);
  const subject = `AZ Sport Trucks build quote — ${details.Vehicle} — ${input.buildNumber}`;
  const contactLabels: Record<string, string> = {
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    location: 'Location',
    ownsTruck: 'Already owns truck',
    budget: 'Target budget',
    timeline: 'Desired timeline',
    description: 'Project description',
  };
  const body = [
    'Hi Nick,',
    '',
    'I would like a quote for the complete truck build.',
    `Build number: ${input.buildNumber}`,
    '',
    ...Object.entries(contactLabels).map(
      ([key, label]) => `${label}: ${input.contact[key] || ''}`,
    ),
    '',
    'BUILD CONFIGURATION',
    ...Object.entries(details).map(([key, value]) => `${key}: ${value}`),
    '',
    'The designer artwork is a concept. Please confirm final parts and fitment.',
    '',
    'Before sending: attach the downloaded build sheet for the four concept views.',
    ...(input.photoCount
      ? [
          `Also attach my ${input.photoCount} truck photo${input.photoCount === 1 ? '' : 's'} separately.`,
        ]
      : []),
  ].join('\n');
  const full = `mailto:${quoteRecipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // Mail clients differ in their URI limits. Keep long requests intact in the
  // copyable message instead of silently truncating the customer's description.
  const href =
    full.length <= 1800
      ? full
      : `mailto:${quoteRecipient}?subject=${encodeURIComponent(subject)}`;
  return { subject, body, href };
}
