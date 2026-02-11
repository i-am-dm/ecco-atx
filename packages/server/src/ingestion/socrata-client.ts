import { SOCRATA_PAGE_SIZE } from '@ecco/shared';

export interface SocrataQueryParams {
  $where?: string;
  $select?: string;
  $order?: string;
  $limit?: number;
  $offset?: number;
}

const MAX_RETRIES = 5;
const INITIAL_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 60000;

async function fetchWithRetry(url: string, headers: Record<string, string>): Promise<Response> {
  let backoff = INITIAL_BACKOFF_MS;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, { headers });

    if (res.status === 429 && attempt < MAX_RETRIES) {
      console.warn(`Socrata 429 rate-limited, retrying in ${backoff}ms (attempt ${attempt + 1}/${MAX_RETRIES})`);
      await new Promise((r) => setTimeout(r, backoff));
      backoff = Math.min(backoff * 2, MAX_BACKOFF_MS);
      continue;
    }

    if (!res.ok) {
      throw new Error(`Socrata API error: ${res.status} ${res.statusText} for ${url}`);
    }

    return res;
  }

  throw new Error(`Socrata API: exceeded ${MAX_RETRIES} retries for ${url}`);
}

export async function* fetchSocrataPages<T>(
  endpoint: string,
  params: SocrataQueryParams = {},
  appToken?: string,
): AsyncGenerator<T[]> {
  const limit = params.$limit ?? SOCRATA_PAGE_SIZE;
  let offset = params.$offset ?? 0;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (appToken) {
    headers['X-App-Token'] = appToken;
  }

  while (true) {
    const query: Record<string, string> = {
      $limit: String(limit),
      $offset: String(offset),
    };
    if (params.$where) query.$where = params.$where;
    if (params.$select) query.$select = params.$select;
    if (params.$order) query.$order = params.$order;

    const qs = new URLSearchParams(query).toString();
    const url = `${endpoint}?${qs}`;

    const res = await fetchWithRetry(url, headers);
    const page = (await res.json()) as T[];

    if (page.length === 0) break;

    yield page;

    if (page.length < limit) break;
    offset += limit;
  }
}
