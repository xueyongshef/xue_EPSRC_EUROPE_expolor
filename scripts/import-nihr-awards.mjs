import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// Input is the NIHR Research and Training Awards Dataset JSON export.
const [input, asOf, output = 'public/funding/nihr.json'] = process.argv.slice(2);
if (!input || !/^\d{4}-\d{2}-\d{2}$/.test(asOf || '')) {
  throw new Error('Usage: node scripts/import-nihr-awards.mjs <export.json> <data-as-of YYYY-MM-DD> [output.json]');
}

const rows = JSON.parse(readFileSync(input, 'utf8'));
if (!Array.isArray(rows) || !rows.length) throw new Error('Expected a nonempty NIHR export array');

const source = 'https://nihr.opendatasoft.com/explore/assets/nihr-summary-view/';
const clean = value => typeof value === 'string' ? value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || undefined : undefined;
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;

function awardUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && ['fundingawards.nihr.ac.uk', 'www.fundingawards.nihr.ac.uk'].includes(url.hostname)) return url.href;
  } catch {
    // Entries without a direct award link use the open data source.
  }
  return source;
}

function excerpt(value) {
  if (!value || value.length <= 420) return value;
  const cut = value.slice(0, 419).replace(/\s+\S*$/, '');
  return `${cut || value.slice(0, 419)}…`;
}

const awards = new Map();
for (const row of rows) {
  const reference = clean(row.project_id);
  const title = clean(row.project_title);
  if (!reference || !title) continue;
  const slug = reference.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  const suffix = createHash('sha256').update(reference).digest('hex').slice(0, 10);
  const amount = row.award_amount_from_dh;
  const record = {
    id: `${slug || 'award'}-${suffix}`, reference, title, url: awardUrl(row.funding_and_awards_link),
    organisation: clean(row.contracted_organisation), investigator: clean(row.award_holder_name),
    programme: clean(row.programme), category: clean(row.programme_type), status: clean(row.project_status),
    amount: Number.isFinite(amount) && amount >= 0 ? amount : undefined,
    start: date(row.start_date), end: date(row.end_date),
    abstract: excerpt(clean(row.plain_english_abstract) || clean(row.scientific_abstract)),
  };
  const previous = awards.get(reference);
  if (!previous || Object.values(record).filter(value => value !== undefined).length > Object.values(previous).filter(value => value !== undefined).length) {
    awards.set(reference, record);
  }
}

const records = [...awards.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
if (!records.length || new Set(records.map(record => record.id)).size !== records.length) throw new Error('Invalid award identifiers');
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify({ asOf, records }) + '\n');
console.log(`Imported ${records.length} unique NIHR awards from ${rows.length} published rows.`);
