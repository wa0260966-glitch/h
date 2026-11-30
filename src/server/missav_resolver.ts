import crypto from 'node:crypto';
import * as cheerio from 'cheerio';
import type {
  ExtractedStream,
  ExtractedVideoDetail,
  GenreItem,
  PaginationInfo,
  VideoCardItem,
} from './extractor.ts';
import { unpackDeanEdwards } from './extractor.ts';
import { DEFAULT_USER_AGENT } from './fetcher.ts';
import { isSafeHttpUrl } from './security.ts';

const RECOMBEE_HOST = 'client-rapi-missav.recombee.com';
const RECOMBEE_DB = 'missav-default';
const RECOMBEE_PUBLIC_TOKEN =
  'Ikkg568nlM51RHvldlPvc2GzZPE9R4XGzaH9Qj4zK9npbbbTly1gj9K4mgRn0QlV';

export const MISSAV_CURATED_GENRES: GenreItem[] = [
  { slug: '巨乳', name: '巨乳', url: 'https://missav.ws/ja/genres/巨乳' },
  { slug: '単体作品', name: '単体作品', url: 'https://missav.ws/ja/genres/単体作品' },
  { slug: '人妻・主婦', name: '人妻・主婦', url: 'https://missav.ws/ja/genres/人妻・主婦' },
  { slug: '痴女', name: '痴女', url: 'https://missav.ws/ja/genres/痴女' },
  { slug: '美少女', name: '美少女', url: 'https://missav.ws/ja/genres/美少女' },
  { slug: '中出し', name: '中出し', url: 'https://missav.ws/ja/genres/中出し' },
  { slug: '熟女', name: '熟女', url: 'https://missav.ws/ja/genres/熟女' },
  { slug: '寝取り・寝取られ・NTR', name: '寝取り・NTR', url: 'https://missav.ws/ja/genres/寝取り・寝取られ・NTR' },
  { slug: 'スレンダー', name: 'スレンダー', url: 'https://missav.ws/ja/genres/スレンダー' },
  { slug: '女子校生', name: '女子校生', url: 'https://missav.ws/ja/genres/女子校生' },
  { slug: 'お姉さん', name: 'お姉さん', url: 'https://missav.ws/ja/genres/お姉さん' },
  { slug: 'パイズリ', name: 'パイズリ', url: 'https://missav.ws/ja/genres/パイズリ' },
  { slug: 'フェラ', name: 'フェラ', url: 'https://missav.ws/ja/genres/フェラ' },
  { slug: '3P・4P', name: '3P・4P', url: 'https://missav.ws/ja/genres/3P・4P' },
  { slug: '拘束', name: '拘束', url: 'https://missav.ws/ja/genres/拘束' },
  { slug: 'コスプレ', name: 'コスプレ', url: 'https://missav.ws/ja/genres/コスプレ' },
  { slug: 'OL', name: 'OL', url: 'https://missav.ws/ja/genres/OL' },
  { slug: '女教師', name: '女教師', url: 'https://missav.ws/ja/genres/女教師' },
  { slug: '看護婦・ナース', name: 'ナース', url: 'https://missav.ws/ja/genres/看護婦・ナース' },
  { slug: '企画', name: '企画', url: 'https://missav.ws/ja/genres/企画' },
  { slug: 'ドラマ', name: 'ドラマ', url: 'https://missav.ws/ja/genres/ドラマ' },
  { slug: '乱交', name: '乱交', url: 'https://missav.ws/ja/genres/乱交' },
  { slug: '美乳', name: '美乳', url: 'https://missav.ws/ja/genres/美乳' },
  { slug: '主観', name: '主観', url: 'https://missav.ws/ja/genres/主観' },
  { slug: '4K', name: '4K', url: 'https://missav.ws/ja/genres/4K' },
  { slug: '独占配信', name: '独占配信', url: 'https://missav.ws/ja/genres/独占配信' },
  { slug: 'アイドル・芸能人', name: 'アイドル・芸能人', url: 'https://missav.ws/ja/genres/アイドル・芸能人' },
  { slug: 'ハーレム', name: 'ハーレム', url: 'https://missav.ws/ja/genres/ハーレム' },
  { slug: '潮吹き', name: '潮吹き', url: 'https://missav.ws/ja/genres/潮吹き' },
  { slug: '素人', name: '素人', url: 'https://missav.ws/ja/genres/素人' },
];

const GENRE_SLUG_TO_JP: Record<string, string> = {
  'big-tits': '巨乳',
  'big-breasts': '巨乳',
  'creampie': '中出し',
  'married-woman': '人妻・主婦',
  'mature-woman': '熟女',
  'beautiful-girl': '美少女',
  'solowork': '単体作品',
  'slut': '痴女',
  'slender': 'スレンダー',
  'schoolgirl': '女子校生',
  'ntr': '寝取り・寝取られ・NTR',
  'cuckold': '寝取り・寝取られ・NTR',
  'titty-fuck': 'パイズリ',
  'blowjob': 'フェラ',
  'cosplay': 'コスプレ',
  'ol': 'OL',
  'female-teacher': '女教師',
  'nurse': '看護婦・ナース',
  'drama': 'ドラマ',
  'orgy': '乱交',
  '4k': '4K',
  'pov': '主観',
  'amateur': '素人',
  'squirting': '潮吹き',
  'exclusive-distribution': '独占配信',
};

interface RecombeeItem {
  id: string;
  values?: {
    title?: string;
    title_ja?: string;
    title_en?: string;
    duration?: number;
    genres?: string[];
    actresses?: string[];
    labels?: string[];
    markers?: string[];
    released_at?: number;
    dm?: number;
    type?: string;
    has_chinese_subtitle?: boolean;
    has_english_subtitle?: boolean;
    is_uncensored_leak?: boolean;
  };
}

function signRecombeePath(path: string): string {
  const ts = Math.floor(Date.now() / 1000);
  const sep = path.includes('?') ? '&' : '?';
  const unsigned = `/${RECOMBEE_DB}${path}${sep}frontend_timestamp=${ts}`;
  const sig = crypto
    .createHmac('sha1', RECOMBEE_PUBLIC_TOKEN)
    .update(unsigned)
    .digest('hex');
  return `${unsigned}&frontend_sign=${sig}`;
}

export async function postRecombee(
  path: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; status: number; recomms: RecombeeItem[] }> {
  const signedPath = signRecombeePath(path);
  const url = `https://${RECOMBEE_HOST}${signedPath}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Origin: 'https://missav.ws',
      Referer: 'https://missav.ws/',
      'User-Agent': DEFAULT_USER_AGENT,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    return { ok: false, status: res.status, recomms: [] };
  }
  const data = (await res.json()) as { recomms?: RecombeeItem[] };
  return {
    ok: true,
    status: res.status,
    recomms: Array.isArray(data.recomms) ? data.recomms : [],
  };
}

export function stripSlugModifiers(slug: string): string {
  return slug
    .trim()
    .replace(/-(uncensored-leak|chinese-subtitle|english-subtitle|reduce-mosaic)(?:-aaa\d+)?$/i, '')
    .replace(/-aaa\d+$/i, '');
}

export function formatDurationSeconds(sec?: number): string {
  if (!sec || !Number.isFinite(sec) || sec <= 0) return '';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function extractVideoCode(raw: string): string {
  const clean = stripSlugModifiers(raw.split('/').pop() ?? raw);
  const fc2Match = clean.match(/^(fc2-ppv-\d+)/i);
  if (fc2Match) return fc2Match[1].toUpperCase();
  const codeMatch = clean.match(/^([a-zA-Z0-9]+-\d+)/);
  if (codeMatch) return codeMatch[1].toUpperCase();
  return clean.toUpperCase();
}

function mapRecombeeItemToVideoCard(item: RecombeeItem): VideoCardItem {
  const v = item.values ?? {};
  const id = item.id;
  const code = extractVideoCode(id);
  const title = (v.title || v.title_ja || v.title_en || code).trim();
  const badge = v.is_uncensored_leak
    ? '無修正'
    : v.has_chinese_subtitle
      ? '中文字幕'
      : v.has_english_subtitle
        ? '英語字幕'
        : undefined;

  return {
    slug: id,
    code,
    title,
    thumbnail: `https://d.surrit.com/${encodeURIComponent(id)}/cover-t.jpg`,
    duration: formatDurationSeconds(v.duration),
    url: `https://missav.ws/ja/${encodeURIComponent(id)}`,
    badge,
  };
}

export async function browseMissavViaRecombee(opts: {
  mode: string;
  slug?: string;
  q?: string;
  page?: number;
  sort?: string;
}): Promise<{
  genres: GenreItem[];
  videos: VideoCardItem[];
  pagination: PaginationInfo;
}> {
  const page = Math.max(1, opts.page ?? 1);
  const perPage = 24;
  const offset = (page - 1) * perPage;
  const requestCount = Math.min(100, offset + perPage);

  if (opts.mode === 'search' && opts.q?.trim()) {
    const q = opts.q.trim();
    const res = await postRecombee('/search/users/anon_mist_search/items/', {
      searchQuery: q,
      count: requestCount,
      cascadeCreate: true,
      returnProperties: true,
    });
    const sliced = res.recomms.slice(offset, offset + perPage);
    return {
      genres: MISSAV_CURATED_GENRES,
      videos: sliced.map(mapRecombeeItemToVideoCard),
      pagination: {
        currentPage: page,
        hasNext: res.recomms.length >= requestCount && page < 4,
        hasPrev: page > 1,
      },
    };
  }

  let filterExpr: string | undefined;
  if (opts.mode === 'genre' && opts.slug?.trim()) {
    const raw = decodeURIComponent(opts.slug.trim());
    const jpName = GENRE_SLUG_TO_JP[raw.toLowerCase()] ?? raw;
    const escaped = jpName.replace(/"/g, '\\"');
    filterExpr = `"${escaped}" in 'genres'`;
  }

  let boosterExpr: string | undefined;
  if (opts.sort === 'released_at') {
    boosterExpr = `if 'released_at' > ${Math.floor(Date.now() / 1000) - 86400 * 90} then 2.0 else 1.0`;
  }

  // Deterministic userId per page/sort/slug gives distinct, reproducible pages cleanly
  const userKey = `mist_${opts.mode}_${opts.slug || 'all'}_${opts.sort || 'def'}_p${page}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);

  const body: Record<string, unknown> = {
    count: perPage,
    cascadeCreate: true,
    returnProperties: true,
  };
  if (filterExpr) body.filter = filterExpr;
  if (boosterExpr) body.booster = boosterExpr;

  const res = await postRecombee(`/recomms/users/${encodeURIComponent(userKey)}/items/`, body);

  return {
    genres: MISSAV_CURATED_GENRES,
    videos: res.recomms.map(mapRecombeeItemToVideoCard),
    pagination: {
      currentPage: page,
      hasNext: res.recomms.length >= Math.min(12, perPage),
      hasPrev: page > 1,
    },
  };
}

export async function lookupMissavMetaViaRecombee(slugOrCode: string): Promise<{
  title: string;
  poster: string;
  duration: string;
  releaseDate: string;
  actresses: string[];
  genres: GenreItem[];
  maker: string;
} | null> {
  const cleanCode = extractVideoCode(slugOrCode);
  const res = await postRecombee('/search/users/anon_mist_meta/items/', {
    searchQuery: cleanCode,
    count: 6,
    cascadeCreate: true,
    returnProperties: true,
  });

  if (!res.ok || res.recomms.length === 0) return null;

  const targetLower = slugOrCode.toLowerCase();
  const codeLower = cleanCode.toLowerCase();
  const match =
    res.recomms.find((item) => item.id.toLowerCase() === targetLower) ??
    res.recomms.find((item) => item.id.toLowerCase() === codeLower) ??
    res.recomms.find((item) => item.id.toLowerCase().startsWith(codeLower)) ??
    res.recomms[0];

  const v = match.values ?? {};
  const releaseDate = v.released_at
    ? new Date(v.released_at * 1000).toISOString().slice(0, 10)
    : '';
  const genres: GenreItem[] = (v.genres ?? []).map((g) => ({
    slug: g,
    name: g,
    url: `https://missav.ws/ja/genres/${encodeURIComponent(g)}`,
  }));

  return {
    title: (v.title || v.title_ja || v.title_en || cleanCode).trim(),
    poster: `https://d.surrit.com/${encodeURIComponent(match.id)}/cover-n.jpg`,
    duration: formatDurationSeconds(v.duration),
    releaseDate,
    actresses: Array.isArray(v.actresses) ? v.actresses : [],
    genres,
    maker: (v.markers?.[0] || v.labels?.[0] || '').trim(),
  };
}

export function parseJavggGenresFromHtml(html: string): GenreItem[] {
  const $ = cheerio.load(html);
  const map = new Map<string, GenreItem>();

  $('a[href*="/genre/"]').each((_i, el) => {
    const href = $(el).attr('href') ?? '';
    const gm = href.match(/\/genre\/([^/?#]+)/);
    if (!gm) return;
    const slug = decodeURIComponent(gm[1]);
    if (!slug) return;
    const raw = $(el).text().replace(/\s+/g, ' ').trim();
    if (!raw) return;

    const countMatch = raw.match(/^(.+?)\s*\(([\d,]+)\)$/);
    const rawName = countMatch ? countMatch[1].trim() : raw;
    const jpName = GENRE_SLUG_TO_JP[slug.toLowerCase()];
    const name = jpName ? `${jpName} (${rawName})` : rawName;
    const count = countMatch ? countMatch[2] : undefined;

    if (!map.has(slug)) {
      map.set(slug, {
        slug,
        name,
        count,
        url: `https://javgg.net/genre/${encodeURIComponent(slug)}/`,
      });
    }
  });

  return Array.from(map.values());
}

export function parseJavggListFromHtml(
  html: string,
  currentPage = 1,
): { videos: VideoCardItem[]; pagination: PaginationInfo } {
  const $ = cheerio.load(html);
  const seen = new Set<string>();
  const videos: VideoCardItem[] = [];

  $('article.item, .result-item article').each((_i, el) => {
    const $art = $(el);
    const $link = $art.find('a[href*="/jav/"]').first();
    const href = $link.attr('href') ?? '';
    const m = href.match(/\/jav\/([^/?#]+)/);
    if (!m) return;

    const slug = m[1];
    if (seen.has(slug)) return;
    seen.add(slug);

    const $img = $art.find('img').first();
    const rawThumb =
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('src') ||
      '';
    const thumbnail = rawThumb.startsWith('http')
      ? rawThumb
      : rawThumb.startsWith('/')
        ? `https://javgg.net${rawThumb}`
        : '';

    const title = (
      $art.find('h3 a, .title a').first().text().trim() ||
      $img.attr('alt')?.trim() ||
      slug.toUpperCase()
    )
      .replace(/\s+/g, ' ')
      .trim();

    const code = extractVideoCode(slug);
    const studio = $art.find('.data span').first().text().trim();

    videos.push({
      slug,
      code,
      title,
      thumbnail: thumbnail && isSafeHttpUrl(thumbnail) ? thumbnail : '',
      duration: '',
      url: `https://javgg.net/jav/${encodeURIComponent(slug)}/`,
      badge: studio || undefined,
    });
  });

  let hasNext = false;
  let maxPage = currentPage;
  $('.pagination a, link[rel="next"]').each((_i, el) => {
    const href = $(el).attr('href') ?? '';
    const pm = href.match(/\/page\/(\d+)/);
    if (pm) {
      const p = Number.parseInt(pm[1], 10);
      if (p > maxPage) maxPage = p;
      if (p > currentPage) hasNext = true;
    }
    if ($(el).attr('rel') === 'next' || $(el).text().includes('»')) {
      hasNext = true;
    }
  });

  return {
    videos,
    pagination: {
      currentPage,
      hasNext,
      hasPrev: currentPage > 1,
      totalPages: maxPage > currentPage ? maxPage : undefined,
    },
  };
}

export type SimpleTextFetcher = (
  url: string,
  headers?: Record<string, string>,
) => Promise<{ ok: boolean; status: number; text: string; finalUrl?: string }>;

async function defaultFetchText(
  url: string,
  headers: Record<string, string> = {},
): Promise<{ ok: boolean; status: number; text: string; finalUrl?: string }> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        Accept: '*/*',
        ...headers,
      },
      signal: AbortSignal.timeout(12000),
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text, finalUrl: res.url };
  } catch {
    return { ok: false, status: 502, text: '' };
  }
}

async function resolveStreamsFromEmbedUrl(
  embedUrl: string,
  fetchText: SimpleTextFetcher,
): Promise<ExtractedStream[]> {
  const streams: ExtractedStream[] = [];
  if (!isSafeHttpUrl(embedUrl)) return streams;

  const lower = embedUrl.toLowerCase();

  // 1. f4jav.xyz embed (/e/{code} -> data-api="/api/play/{uuid}" -> ?ab=0&ad=1&sb=1&n=1&r=...)
  if (lower.includes('f4jav.xyz') || lower.includes('f4stream.com')) {
    const pageRes = await fetchText(embedUrl, { Referer: 'https://javgg.net/' });
    if (pageRes.ok && pageRes.text) {
      const apiMatch = pageRes.text.match(/data-api=["']([^"']+)["']/i);
      const origin = new URL(embedUrl).origin;
      if (apiMatch) {
        const apiUrl = new URL(apiMatch[1], origin);
        apiUrl.searchParams.set('ab', '0');
        apiUrl.searchParams.set('ad', '1');
        apiUrl.searchParams.set('sb', '1');
        apiUrl.searchParams.set('n', '1');
        apiUrl.searchParams.set('r', 'https://javgg.net/');
        const playRes = await fetchText(apiUrl.toString(), {
          Accept: 'application/json',
          Referer: embedUrl,
          Origin: origin,
        });
        if (playRes.ok && playRes.text) {
          try {
            const payload = JSON.parse(playRes.text) as { src?: string; type?: string };
            if (payload.src && isSafeHttpUrl(payload.src)) {
              streams.push({
                label: '自動 (HD Multi-Bitrate HLS)',
                quality: 'auto',
                url: payload.src,
                type: payload.type === 'file' ? 'mp4' : 'hls',
                sourceType: 'master',
              });
            }
          } catch {
            // Ignore malformed JSON
          }
        }
      }
    }
    return streams;
  }

  // 2. earnvidjavgg.xyz / streamhgjav.xyz (Dean Edwards p,a,c,k,e,d -> hls4 / hls2)
  const embedRes = await fetchText(embedUrl, { Referer: 'https://javgg.net/' });
  if (!embedRes.ok || !embedRes.text) return streams;

  const embedOrigin = new URL(embedUrl).origin;
  const unpacked = unpackDeanEdwards(embedRes.text);
  const corpus = [embedRes.text, ...unpacked].join('\n');

  const hls4Match = corpus.match(/["']hls4["']\s*:\s*["']([^"']+\.m3u8[^"']*)["']/i);
  if (hls4Match) {
    const hls4Url = hls4Match[1].startsWith('/')
      ? `${embedOrigin}${hls4Match[1]}`
      : hls4Match[1];
    if (isSafeHttpUrl(hls4Url)) {
      streams.push({
        label: '自動 (Earnvid HLS)',
        quality: 'auto',
        url: hls4Url,
        type: 'hls',
        sourceType: 'master',
      });
    }
  }

  const hls2Match = corpus.match(/["']hls2["']\s*:\s*["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/i);
  if (hls2Match && isSafeHttpUrl(hls2Match[1])) {
    streams.push({
      label: 'バックアップ (CDN HLS)',
      quality: 'backup',
      url: hls2Match[1],
      type: 'hls',
      sourceType: 'master',
    });
  }

  const genericM3u8 = corpus.match(/https?:\/\/[^\s"'<>\\]+\.m3u8(?:\?[^\s"'<>\\]*)?/gi) ?? [];
  for (const raw of genericM3u8) {
    const clean = raw.replace(/\\\//g, '/');
    if (isSafeHttpUrl(clean) && !streams.some((s) => s.url === clean)) {
      streams.push({
        label: 'HLS Stream',
        quality: 'auto',
        url: clean,
        type: 'hls',
        sourceType: 'master',
      });
    }
  }

  return streams;
}

export async function resolveStreamsViaJavgg(
  slugOrUrl: string,
  fetchText: SimpleTextFetcher = defaultFetchText,
): Promise<{
  streams: ExtractedStream[];
  detailFromJavgg: Partial<ExtractedVideoDetail>;
}> {
  const cleanCode = extractVideoCode(slugOrUrl);
  const candidateUrls: string[] = [];

  let directGuess = '';
  if (slugOrUrl.startsWith('https://javgg.net/')) {
    candidateUrls.push(slugOrUrl);
  } else {
    const slugPart = slugOrUrl
      .replace(/^https?:\/\/[^/]+/, '')
      .replace(/^\/(?:ja|en|cn)\//, '')
      .replace(/^\/+|\/+$/g, '');
    if (slugPart && !slugPart.includes('/')) {
      const candidate = `https://javgg.net/jav/${encodeURIComponent(slugPart)}/`;
      const hasMissavSuffix = /-(uncensored-leak|chinese-subtitle|english-subtitle)(?:-aaa\d+)?$/i.test(
        slugPart,
      );
      if (!hasMissavSuffix) {
        candidateUrls.push(candidate);
      } else {
        directGuess = candidate;
      }
    }
  }

  // Search javgg by product code (e.g. ssis-698, DOCP-214)
  const searchRes = await fetchText(
    `https://javgg.net/?s=${encodeURIComponent(cleanCode)}`,
  );
  if (searchRes.ok && searchRes.text) {
    const parsedSearch = parseJavggListFromHtml(searchRes.text, 1);
    const codeLower = cleanCode.toLowerCase();
    const sorted = [...parsedSearch.videos].sort((a, b) => {
      const aExact = a.code.toLowerCase() === codeLower ? 0 : 1;
      const bExact = b.code.toLowerCase() === codeLower ? 0 : 1;
      return aExact - bExact;
    });
    for (const v of sorted.slice(0, 3)) {
      if (!candidateUrls.includes(v.url)) {
        candidateUrls.push(v.url);
      }
    }
  }
  if (directGuess && !candidateUrls.includes(directGuess)) {
    candidateUrls.push(directGuess);
  }

  for (const pageUrl of candidateUrls.slice(0, 3)) {
    const pageRes = await fetchText(pageUrl);
    if (!pageRes.ok || !pageRes.text || !pageRes.text.includes('<iframe')) continue;

    const $ = cheerio.load(pageRes.text);
    const iframes = $('iframe[src]')
      .toArray()
      .map((el) => $(el).attr('src')?.trim() ?? '')
      .filter((src) => isSafeHttpUrl(src) && !src.includes('google') && !src.includes('ads'));

    // Prioritize f4jav.xyz (true multi-bitrate TS/fMP4), then earnvidjavgg, then others
    iframes.sort((a, b) => {
      const score = (u: string) =>
        u.includes('f4jav.xyz') ? 0 : u.includes('earnvid') ? 1 : 2;
      return score(a) - score(b);
    });

    const allStreams: ExtractedStream[] = [];
    for (const iframeUrl of iframes.slice(0, 2)) {
      const extracted = await resolveStreamsFromEmbedUrl(iframeUrl, fetchText);
      for (const s of extracted) {
        if (!allStreams.some((existing) => existing.url === s.url)) {
          allStreams.push(s);
        }
      }
    }

    if (allStreams.length > 0) {
      const title = (
        $('h1').first().text().trim() ||
        $('meta[property="og:title"]').attr('content')?.trim() ||
        cleanCode
      )
        .replace(/\s*[-|]\s*JAVGG.*$/i, '')
        .trim();
      const poster =
        $('meta[property="og:image"]').attr('content')?.trim() || '';
      const genres: GenreItem[] = [];
      $('a[href*="/genre/"]').each((_i, el) => {
        const href = $(el).attr('href') ?? '';
        const gm = href.match(/\/genre\/([^/?#]+)/);
        const rawName = $(el).text().trim();
        if (gm && rawName && !genres.some((g) => g.slug === gm[1])) {
          genres.push({
            slug: decodeURIComponent(gm[1]),
            name: GENRE_SLUG_TO_JP[gm[1].toLowerCase()] ?? rawName,
            url: href,
          });
        }
      });

      return {
        streams: allStreams,
        detailFromJavgg: {
          title,
          poster: isSafeHttpUrl(poster) ? poster : '',
          genres,
          sourceUrl: pageUrl,
        },
      };
    }
  }

  return { streams: [], detailFromJavgg: {} };
}

/**
 * Some HLS hosts (e.g. earnvidjavgg) prepend a fake 1x1 PNG header (67-70 bytes)
 * right before raw MPEG-TS packets (0x47 sync byte every 188 bytes).
 * Strip that fake header so hls.js, Safari, and MP4 transmuxers read valid MPEG-TS.
 */
export function stripDisguisedPngHeader(buffer: Buffer): { buffer: Buffer; stripped: boolean } {
  if (
    buffer.length < 400 ||
    buffer[0] !== 0x89 ||
    buffer[1] !== 0x50 ||
    buffer[2] !== 0x4e ||
    buffer[3] !== 0x47
  ) {
    return { buffer, stripped: false };
  }

  const scanLimit = Math.min(buffer.length - 377, 2048);
  for (let i = 8; i <= scanLimit; i++) {
    if (
      buffer[i] === 0x47 &&
      buffer[i + 188] === 0x47 &&
      buffer[i + 376] === 0x47
    ) {
      return { buffer: buffer.subarray(i), stripped: true };
    }
  }

  return { buffer, stripped: false };
}
