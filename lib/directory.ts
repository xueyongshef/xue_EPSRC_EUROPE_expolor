import { RequestError } from './gtr';
import { DIRECTORY_LABELS, DIRECTORY_SOURCES, type Award, type Detail, type DirectorySource, type Filters, type SearchResult } from './research';

export type CatalogueAssets = { fetch(path: string): Promise<Response> };
type RecordEntry = {
  id: string;
  title: string;
  url: string;
  reference?: string;
  organisation?: string;
  investigator?: string;
  programme?: string;
  category?: string;
  status?: string;
  amount?: number;
  start?: string;
  end?: string;
  awardDate?: string;
  abstract?: string;
};
type Snapshot = { asOf: string; records: RecordEntry[] };

const CATALOGUES: Record<DirectorySource, { url: string; coverage: NonNullable<SearchResult['coverage']> }> = {
  wellcome: {
    url: 'https://wellcome.org/research-funding/funding-portfolio',
    coverage: {
      en: 'Wellcome awards published from October 2000 through September 2026. Summary excerpts and grant data are adapted from Wellcome, CC BY 4.0.',
      zh: '覆盖 Wellcome 公布的 2000 年 10 月至 2026 年 9 月资助记录。项目数据及摘要节选来自 Wellcome，采用 CC BY 4.0。',
    },
  },
  leverhulme: {
    url: 'https://www.thebritishacademy.ac.uk/funding/schemes/ba-leverhulme-small-research-grants/past-awards/',
    coverage: {
      en: 'Selected public Leverhulme Trust awards from the British Academy small-grants lists, joint RAEng fellowships and university announcements.',
      zh: '收录 Leverhulme Trust 的部分公开资助项目，来源包括英国国家学术院小额资助名单、皇家工程院联合奖学金和大学公告。',
    },
  },
  raeng: {
    url: 'https://raeng.org.uk/research-awardees',
    coverage: {
      en: 'Royal Academy of Engineering awards in the public directory for 2013–2026. The Leverhulme Trust catalogue includes the joint fellowships.',
      zh: '收录英国皇家工程院 2013–2026 年公开目录中的项目。联合奖学金列在 Leverhulme Trust 目录中。',
    },
  },
  'royal-society': {
    url: 'https://royalsociety.org/news/2026/09/university-research-fellowships-2026/',
    coverage: {
      en: 'The 2026 University Research Fellowships and inaugural Faraday Discovery Fellowship cohorts. Each record links to the Royal Society announcement.',
      zh: '收录英国皇家学会 2026 年 University Research Fellowships 和首批 Faraday Discovery Fellowship 项目。每条记录附官方公告。',
    },
  },
  desnz: {
    url: 'https://www.gov.uk/government/publications/low-carbon-hydrogen-supply-2-competition-successful-projects',
    coverage: {
      en: 'Published Low Carbon Hydrogen Supply 2 and Industrial Hydrogen Accelerator projects. Amounts refer to the published grant or contract value.',
      zh: '收录英国能源安全与净零部公开的低碳制氢二期及工业氢能加速项目。金额采用逐项公布的资助额或合同额。',
    },
  },
  nihr: {
    url: 'https://nihr.opendatasoft.com/explore/assets/nihr-summary-view/',
    coverage: {
      en: 'Research and training awards in the NIHR Open Data portfolio as of 31 March 2026. Summary excerpts and data from NIHR under the Open Government Licence v3.0.',
      zh: '覆盖 NIHR 截至 2026 年 3 月 31 日公开的研究与培训项目。数据及摘要节选来自 NIHR，采用 Open Government Licence v3.0。',
    },
  },
};

let cached: { source: DirectorySource; data: Snapshot } | undefined;

export function parseDirectoryFilters(source: DirectorySource, params: URLSearchParams): Filters {
  const query = (params.get('q') || '').trim();
  const programme = (params.get('programme') || '').trim();
  const sort = params.get('sort') || 'relevance';
  const page = Number(params.get('page') || 1);

  if (query.length > 240 || programme.length > 240 || !Number.isInteger(page) || page < 1 || page > 5000) {
    throw new RequestError('检索条件超出范围。');
  }
  if (!['relevance', 'value'].includes(sort) || params.get('person') || params.get('organisation') || params.get('institution')) {
    throw new RequestError('资助目录筛选条件无效。');
  }
  return { source, query, programme, sort, page, category: '', status: '', from: 0, to: 0, person: '' };
}

export function directoryId(id: unknown): { source: DirectorySource; key: string } | undefined {
  if (typeof id !== 'string') return undefined;
  for (const source of DIRECTORY_SOURCES) {
    if (!id.startsWith(`${source}-`)) continue;
    const key = id.slice(source.length + 1);
    if (/^[a-z0-9][a-z0-9-]{0,127}$/.test(key)) return { source, key };
  }
}

async function snapshot(source: DirectorySource, assets?: CatalogueAssets): Promise<Snapshot> {
  if (cached?.source === source) return cached.data;
  try {
    const response = await assets?.fetch(`/funding/${source}.json`);
    if (!response?.ok) throw new Error(`Asset HTTP ${response?.status ?? 'unavailable'}`);
    const data = await response.json() as Snapshot;
    if (!Array.isArray(data.records) || !data.records.length || !/^\d{4}-\d{2}-\d{2}$/.test(data.asOf)) {
      throw new Error('Invalid catalogue asset');
    }
    cached = { source, data };
    return data;
  } catch (error) {
    console.warn('Unable to read funding catalogue', source, error);
    throw new RequestError('资助目录暂时无法读取，请稍后重试。', 502);
  }
}

function awardFrom(source: DirectorySource, record: RecordEntry): Award {
  return {
    id: `${source}-${record.id}`, fundingSource: source, funder: DIRECTORY_LABELS[source],
    title: record.title, reference: record.reference || '', programme: record.programme,
    organisation: record.organisation || '', investigator: record.investigator || '', investigatorId: null,
    investigatorUrl: null, participantRole: '', category: record.category || '', status: record.status || '',
    amount: typeof record.amount === 'number' && Number.isFinite(record.amount) ? record.amount : null,
    currency: 'GBP', start: record.start || '', end: record.end || '', awardDate: record.awardDate,
    url: record.url,
  };
}

const normalise = (value: string) => value.normalize('NFKC').toLowerCase();

export async function searchDirectory(source: DirectorySource, filters: Filters, assets?: CatalogueAssets): Promise<SearchResult> {
  const { asOf, records } = await snapshot(source, assets);
  const terms = normalise(filters.query).split(/\s+/).filter(Boolean);
  const programmes = new Set<string>();
  const matches: { record: RecordEntry; score: number }[] = [];
  for (const record of records) {
    if (record.programme) programmes.add(record.programme);
    if (filters.programme && filters.programme !== record.programme) continue;
    const title = normalise(record.title);
    const reference = normalise(record.reference || '');
    const metadata = normalise([record.organisation, record.investigator, record.programme].join(' '));
    const indexed = `${title} ${reference} ${metadata} ${normalise(record.abstract || '')}`;
    if (!terms.every(term => indexed.includes(term))) continue;
    const score = terms.reduce((sum, term) => sum + (reference === term ? 6 : title.includes(term) ? 3 : metadata.includes(term) ? 1 : 0), 0);
    matches.push({ record, score });
  }
  matches.sort((a, b) => {
    if (filters.sort === 'value') {
      const difference = (b.record.amount ?? -1) - (a.record.amount ?? -1);
      if (difference) return difference;
    }
    const aDate = a.record.awardDate || a.record.start || '';
    const bDate = b.record.awardDate || b.record.start || '';
    return b.score - a.score || bDate.localeCompare(aDate) || a.record.title.localeCompare(b.record.title, 'en');
  });

  const total = matches.length;
  const pages = Math.ceil(total / 20);
  const page = Math.min(filters.page, pages || 1);
  const start = (page - 1) * 20;
  const info = CATALOGUES[source];
  return {
    awards: matches.slice(start, start + 20).map(({ record }) => awardFrom(source, record)),
    total, pages, page, filters, refresh: asOf, fetchedAt: new Date().toISOString(),
    programmes: [...programmes].sort((a, b) => a.localeCompare(b, 'en')),
    source: info.url, coverage: info.coverage, researcher: null, organisation: null, series: [], statisticsBasis: 'unavailable',
  };
}

export async function detailDirectory(source: DirectorySource, key: string, assets?: CatalogueAssets): Promise<Detail> {
  const data = await snapshot(source, assets);
  const record = data.records.find(item => item.id === key);
  if (!record) throw new RequestError('未找到该资助项目。', 404);
  return {
    award: awardFrom(source, record), abstract: record.abstract || '', technical: '', impact: '',
    scheme: record.programme || '', call: '', classifications: [], outcomes: [], outcomeTotal: 0,
    outcomesError: false, refresh: data.asOf, transferred: false, coverage: CATALOGUES[source].coverage,
  };
}
