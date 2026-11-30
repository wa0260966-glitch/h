import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractStreamsFromHtml,
  parseGenresFromHtml,
  parseVideosFromHtml,
} from './src/server/extractor.ts';
import {
  attachBase64Thumbnails,
  bridgeFetchBinary,
  DEFAULT_USER_AGENT,
  fetchImageAsBase64,
  fetchImagesAsBase64Batch,
  fetchTargetPage,
} from './src/server/fetcher.ts';
import type { FetchPageOptions } from './src/server/fetcher.ts';
import {
  parseEropuruDetailFromHtml,
  parseEropuruPageFromHtml,
  parseMomongaDetailFromHtml,
  parseMomongaListFromHtml,
  parsePashalismDetailFromHtml,
  parsePashalismListFromHtml,
  parsePornhubDetailFromHtml,
  parsePornhubListFromHtml,
  parseTwrankDetailFromHtml,
  parseTwrankListFromHtml,
} from './src/server/site_parsers.ts';
import {
  cancelOrDeleteDownloadJob,
  clearFinishedDownloadJobs,
  createDownloadJob,
  getCompletedJobFile,
  listDownloadJobs,
} from './src/server/download_jobs.ts';
import {
  parseHlsMasterVariants,
  streamHlsDownload,
} from './src/server/hls_downloader.ts';
import { sanitizeSlug, validateExternalUrl } from './src/server/security.ts';
import {
  browseMissavViaRecombee,
  extractVideoCode,
  lookupMissavMetaViaRecombee,
  parseJavggGenresFromHtml,
  parseJavggListFromHtml,
  resolveStreamsViaJavgg,
  stripDisguisedPngHeader,
} from './src/server/missav_resolver.ts';
import {
  browseHitomi,
  fetchHitomiDetail,
  HITOMI_REFERER,
} from './src/server/hitomi_resolver.ts';

function applyStreamHostHeaders(headers: Record<string, string>, rawUrl: string): void {
  try {
    const targetHost = new URL(rawUrl).hostname.toLowerCase();
    if (
      targetHost.includes('surrit.com') ||
      targetHost.includes('nineyu.com') ||
      targetHost.includes('njavtv.com')
    ) {
      headers.Referer = 'https://njavtv.com/';
      headers.Origin = 'https://njavtv.com';
    } else if (targetHost.includes('missav')) {
      headers.Referer = 'https://missav.ws/';
      headers.Origin = 'https://missav.ws';
    } else if (
      targetHost.includes('f4splay') ||
      targetHost.includes('f4stream') ||
      targetHost.includes('f4jav') ||
      targetHost.includes('.f4s.') ||
      targetHost.endsWith('.f4s.top') ||
      targetHost === 'f4s.top'
    ) {
      headers.Referer = 'https://f4jav.xyz/';
      headers.Origin = 'https://f4jav.xyz';
    } else if (targetHost.includes('earnvid') || targetHost.includes('streamhg')) {
      headers.Referer = `https://${targetHost}/`;
      headers.Origin = `https://${targetHost}`;
    } else if (targetHost.includes('sadie-shop') || targetHost.includes('skylar-shop')) {
      headers.Referer = 'https://sadie-shop.site/';
      headers.Origin = 'https://sadie-shop.site';
    }
  } catch {
    // ignore malformed URL
  }
}

async function bridgeFetchText(
  url: string,
  headers: Record<string, string> = {},
): Promise<{ ok: boolean; status: number; text: string; finalUrl?: string }> {
  const res = await bridgeFetchBinary(
    url,
    { 'User-Agent': DEFAULT_USER_AGENT, Accept: '*/*', ...headers },
    { timeoutSec: 12, maxBytes: 4 * 1024 * 1024 },
  );
  return {
    ok: res.ok,
    status: res.status,
    text: res.buffer.toString('utf8'),
    finalUrl: res.finalUrl,
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

async function resolvePornhubDetailWithFallback(
  targetUrl: string,
  initialHtml: string,
  finalUrl: string,
  opts: FetchPageOptions,
) {
  let detail = parsePornhubDetailFromHtml(initialHtml, finalUrl);
  for (let attempt = 0; attempt < 6; attempt++) {
    const primary = detail.streams[0];
    if (!primary) break;
    if (!primary.url.includes('hv-h.phncdn.com')) break;
    const probe = await bridgeFetchBinary(
      primary.url,
      { 'User-Agent': opts.userAgent?.trim() || DEFAULT_USER_AGENT, Accept: '*/*' },
      { timeoutSec: 6, maxBytes: 512 * 1024 },
    );
    if (probe.ok) break;
    const retryRes = await fetchTargetPage(targetUrl, opts);
    if (!retryRes.ok) break;
    detail = parsePornhubDetailFromHtml(retryRes.html, retryRes.finalUrl);
  }
  return detail;
}

const twrankVideoCache = new Map<string, { detail: ReturnType<typeof parseTwrankDetailFromHtml>; expiresAt: number }>();

function readFetcherOptions(req: Request): FetchPageOptions {
  const flareSolverrUrl = req.header('x-flaresolverr-url') ?? undefined;
  const cookie = req.header('x-custom-cookie') ?? undefined;
  const userAgent = req.header('x-custom-ua') ?? undefined;
  return { flareSolverrUrl, cookie, userAgent };
}

function rewriteM3u8Manifest(manifestText: string, baseUrl: string): string {
  const toProxyUrl = (rawRef: string, isAttributeUri = false): string => {
    try {
      const abs = new URL(rawRef.trim(), baseUrl).toString();
      const lower = abs.toLowerCase();
      const extHint = isAttributeUri
        ? ''
        : lower.includes('.m3u8')
          ? '&ext=.m3u8'
          : '&ext=.ts';
      return `/api/hls-proxy?url=${encodeURIComponent(abs)}${extHint}`;
    } catch {
      return rawRef;
    }
  };

  return manifestText
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      if (trimmed.startsWith('#')) {
        return line.replace(/URI="([^"]+)"/gi, (_m, uriValue: string) => {
          return `URI="${toProxyUrl(uriValue, true)}"`;
        });
      }

      return toProxyUrl(trimmed, false);
    })
    .join('\n');
}

function sanitizeDownloadFilename(raw: string, ext: 'mp4' | 'ts'): { ascii: string; utf8: string } {
  const base = raw
    .replace(/[\r\n"/\\<>:*?|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90) || 'stream_video';

  const stripped = base.replace(/\.(mp4|ts|m3u8)$/i, '');
  const full = `${stripped}.${ext}`;
  const asciiFallback = `${stripped.replace(/[^\x20-\x7E]/g, '_') || 'video'}.${ext}`;
  return { ascii: asciiFallback, utf8: full };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasServerFlareSolverr: Boolean(process.env.FLARESOLVERR_URL?.trim()),
    });
  });

  app.get('/api/genres', async (req: Request, res: Response) => {
    try {
      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage('https://njavtv.com/ja/genres', opts);

      if (!result.ok) {
        const javggRes = await fetchTargetPage('https://javgg.net/jav/', {
          ...opts,
          allowedHosts: ['javgg.net', 'www.javgg.net'],
        });
        if (javggRes.ok) {
          const genres = parseJavggGenresFromHtml(javggRes.html);
          res.json({ ok: true, viaFlareSolverr: false, genres });
          return;
        }
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: 'https://njavtv.com/ja/genres',
        });
        return;
      }

      const genres = parseGenresFromHtml(result.html);
      res.json({
        ok: true,
        viaFlareSolverr: result.viaFlareSolverr,
        genres,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'ジャンルの取得に失敗しました',
      });
    }
  });

  app.get('/api/genres/:slug', async (req: Request, res: Response) => {
    try {
      const rawSlug = String(req.params.slug ?? '');
      const slug = sanitizeSlug(rawSlug);
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
      const sort = String(req.query.sort ?? '').trim();

      const target = new URL(`https://njavtv.com/ja/genres/${encodeURIComponent(slug)}`);
      if (page > 1) target.searchParams.set('page', String(page));
      if (sort && /^[a-zA-Z0-9_-]{1,32}$/.test(sort)) {
        target.searchParams.set('sort', sort);
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(target.toString(), opts);

      if (!result.ok) {
        const javggUrl =
          page > 1
            ? `https://javgg.net/genre/${encodeURIComponent(slug)}/page/${page}/`
            : `https://javgg.net/genre/${encodeURIComponent(slug)}/`;
        const javggRes = await fetchTargetPage(javggUrl, {
          ...opts,
          allowedHosts: ['javgg.net', 'www.javgg.net'],
        });
        if (javggRes.ok) {
          const parsedFallback = parseJavggListFromHtml(javggRes.html, page);
          const videosWithBase64 = await attachBase64Thumbnails(
            parsedFallback.videos,
            8,
            'https://javgg.net/',
          );
          res.json({
            ok: true,
            slug,
            viaFlareSolverr: false,
            videos: videosWithBase64,
            pagination: parsedFallback.pagination,
          });
          return;
        }
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: target.toString(),
        });
        return;
      }

      const parsed = parseVideosFromHtml(result.html, page);
      const videosWithBase64 = await attachBase64Thumbnails(parsed.videos);
      res.json({
        ok: true,
        slug,
        viaFlareSolverr: result.viaFlareSolverr,
        videos: videosWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'ジャンル動画一覧の取得に失敗しました',
      });
    }
  });

  app.get('/api/search', async (req: Request, res: Response) => {
    try {
      const query = String(req.query.q ?? '').trim();
      if (!query || query.length > 120) {
        res.status(400).json({ ok: false, error: '検索キーワードを入力してください' });
        return;
      }

      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
      const sort = String(req.query.sort ?? '').trim();

      const target = new URL(
        `https://njavtv.com/ja/search/${encodeURIComponent(query)}`,
      );
      if (page > 1) target.searchParams.set('page', String(page));
      if (sort && /^[a-zA-Z0-9_-]{1,32}$/.test(sort)) {
        target.searchParams.set('sort', sort);
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(target.toString(), opts);

      if (!result.ok) {
        const javggSearchUrl =
          page > 1
            ? `https://javgg.net/page/${page}/?s=${encodeURIComponent(query)}`
            : `https://javgg.net/?s=${encodeURIComponent(query)}`;
        const javggRes = await fetchTargetPage(javggSearchUrl, {
          ...opts,
          allowedHosts: ['javgg.net', 'www.javgg.net'],
        });
        if (javggRes.ok) {
          const parsedFallback = parseJavggListFromHtml(javggRes.html, page);
          if (parsedFallback.videos.length > 0) {
            const videosWithBase64 = await attachBase64Thumbnails(
              parsedFallback.videos,
              8,
              'https://javgg.net/',
            );
            res.json({
              ok: true,
              query,
              viaFlareSolverr: false,
              videos: videosWithBase64,
              pagination: parsedFallback.pagination,
            });
            return;
          }
        }
        const recombeeSearch = await browseMissavViaRecombee({
          mode: 'search',
          q: query,
          page,
          sort,
        });
        if (recombeeSearch.videos.length > 0) {
          const videosWithBase64 = await attachBase64Thumbnails(
            recombeeSearch.videos,
            8,
            'https://missav.ws/',
          );
          res.json({
            ok: true,
            query,
            viaFlareSolverr: false,
            videos: videosWithBase64,
            pagination: recombeeSearch.pagination,
          });
          return;
        }
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: target.toString(),
        });
        return;
      }

      const parsed = parseVideosFromHtml(result.html, page);
      const videosWithBase64 = await attachBase64Thumbnails(parsed.videos);
      res.json({
        ok: true,
        query,
        viaFlareSolverr: result.viaFlareSolverr,
        videos: videosWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : '検索に失敗しました',
      });
    }
  });

  // --- Multi-site routes ---

  // 1. MissAV (https://missav.ws/ja/genres?page=2 etc.)
  app.get('/api/sites/missav/browse', async (req: Request, res: Response) => {
    try {
      const mode = String(req.query.mode ?? 'genres').trim();
      const rawSlug = String(req.query.slug ?? '').trim();
      const q = String(req.query.q ?? '').trim();
      const sort = String(req.query.sort ?? '').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);

      let targetUrl = `https://missav.ws/ja/genres?page=${page}`;
      if (mode === 'search' && q) {
        const u = new URL(`https://missav.ws/ja/search/${encodeURIComponent(q)}`);
        if (page > 1) u.searchParams.set('page', String(page));
        if (sort && /^[a-zA-Z0-9_-]{1,32}$/.test(sort)) u.searchParams.set('sort', sort);
        targetUrl = u.toString();
      } else if (mode === 'genre' && rawSlug) {
        const slug = sanitizeSlug(rawSlug);
        const u = new URL(`https://missav.ws/ja/genres/${encodeURIComponent(slug)}`);
        if (page > 1) u.searchParams.set('page', String(page));
        if (sort && /^[a-zA-Z0-9_-]{1,32}$/.test(sort)) u.searchParams.set('sort', sort);
        targetUrl = u.toString();
      } else {
        const u = new URL('https://missav.ws/ja/genres');
        u.searchParams.set('page', String(page));
        if (sort && /^[a-zA-Z0-9_-]{1,32}$/.test(sort)) u.searchParams.set('sort', sort);
        targetUrl = u.toString();
      }

      const opts = readFetcherOptions(req);
      const hasSolver = Boolean(opts.flareSolverrUrl?.trim() || process.env.FLARESOLVERR_URL?.trim());
      if (hasSolver) {
        const result = await fetchTargetPage(targetUrl, {
          ...opts,
          allowedHosts: ['missav.ws', 'www.missav.ws', 'missav.ai', 'www.missav.ai', 'missav.com', 'www.missav.com'],
        });
        if (result.ok) {
          const genres = parseGenresFromHtml(result.html, 'https://missav.ws');
          const parsed = parseVideosFromHtml(result.html, page, 'https://missav.ws');
          const videosWithBase64 = await attachBase64Thumbnails(parsed.videos, 8, 'https://missav.ws/');
          res.json({
            ok: true,
            viaFlareSolverr: result.viaFlareSolverr,
            genres,
            videos: videosWithBase64,
            pagination: parsed.pagination,
            targetUrl: result.finalUrl,
          });
          return;
        }
      }

      // Direct Recombee API (unofficial-api-for-missav mechanism) — bypasses Cloudflare 403 cleanly
      const recombeeData = await browseMissavViaRecombee({
        mode,
        slug: rawSlug,
        q,
        page,
        sort,
      });
      const videosWithBase64 = await attachBase64Thumbnails(
        recombeeData.videos,
        8,
        'https://missav.ws/',
      );

      res.json({
        ok: true,
        viaFlareSolverr: false,
        viaRecombee: true,
        genres: recombeeData.genres,
        videos: videosWithBase64,
        pagination: recombeeData.pagination,
        targetUrl,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'MissAV の取得に失敗しました',
      });
    }
  });

  // 2. Twrank (https://twrank.net/)
  app.get('/api/sites/twrank/list', async (req: Request, res: Response) => {
    try {
      const period = String(req.query.period ?? 'daily').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);

      let target: URL;
      if (period === 'new') {
        target = new URL('https://twrank.net/new');
      } else {
        target = new URL('https://twrank.net/');
        if (period === 'weekly' || period === 'monthly' || period === 'daily') {
          target.searchParams.set('period', period);
        }
      }
      if (page > 1) {
        target.searchParams.set('page', String(page));
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(target.toString(), {
        ...opts,
        allowedHosts: ['twrank.net', 'www.twrank.net'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: target.toString(),
        });
        return;
      }

      const parsed = parseTwrankListFromHtml(result.html, page);
      const videosWithBase64 = await attachBase64Thumbnails(parsed.videos, 8, 'https://twrank.net/');
      res.json({
        ok: true,
        videos: videosWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'twrank.net の取得に失敗しました',
      });
    }
  });

  // 3. Pornhub JP (https://jp.pornhub.com/)
  app.get('/api/sites/pornhub/list', async (req: Request, res: Response) => {
    try {
      const q = String(req.query.q ?? '').trim();
      const sort = String(req.query.sort ?? '').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);

      let target: URL;
      if (q) {
        target = new URL('https://jp.pornhub.com/video/search');
        target.searchParams.set('search', q);
        if (sort && /^[a-zA-Z]{1,10}$/.test(sort)) target.searchParams.set('o', sort);
        if (page > 1) target.searchParams.set('page', String(page));
      } else if (sort && /^[a-zA-Z]{1,10}$/.test(sort)) {
        target = new URL('https://jp.pornhub.com/video');
        target.searchParams.set('o', sort);
        if (page > 1) target.searchParams.set('page', String(page));
      } else {
        target = new URL(page > 1 ? 'https://jp.pornhub.com/video' : 'https://jp.pornhub.com/');
        if (page > 1) target.searchParams.set('page', String(page));
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(target.toString(), {
        ...opts,
        allowedHosts: ['jp.pornhub.com', 'www.pornhub.com', 'pornhub.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: target.toString(),
        });
        return;
      }

      const parsed = parsePornhubListFromHtml(result.html, page);
      const videosWithBase64 = await attachBase64Thumbnails(parsed.videos, 8, 'https://jp.pornhub.com/');
      res.json({
        ok: true,
        videos: videosWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Pornhub の取得に失敗しました',
      });
    }
  });

  // 4. momon-ga (https://momon-ga.com/cartoonist/chin/ etc.)
  app.get('/api/sites/momon-ga/list', async (req: Request, res: Response) => {
    try {
      const category = String(req.query.category ?? 'chin').trim();
      const q = String(req.query.q ?? '').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);

      let basePath = '/cartoonist/chin/';
      if (category === 'fanzine') basePath = '/fanzine/';
      else if (category === 'magazine') basePath = '/magazine/';
      else if (category === 'trend') basePath = '/trend/';
      else if (category === 'popularity') basePath = '/popularity/';
      else if (category === 'rated') basePath = '/rated/';

      let targetUrl: string;
      if (q) {
        const u = new URL('https://momon-ga.com/');
        u.searchParams.set('s', q);
        if (page > 1) u.searchParams.set('paged', String(page));
        targetUrl = u.toString();
      } else {
        targetUrl =
          page > 1
            ? `https://momon-ga.com${basePath}page/${page}/`
            : `https://momon-ga.com${basePath}`;
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(targetUrl, {
        ...opts,
        allowedHosts: ['momon-ga.com', 'www.momon-ga.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl,
        });
        return;
      }

      const parsed = parseMomongaListFromHtml(result.html, page);
      const itemsWithBase64 = await attachBase64Thumbnails(parsed.items, 8, 'https://momon-ga.com/');
      res.json({
        ok: true,
        items: itemsWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'momon-ga の取得に失敗しました',
      });
    }
  });

  app.get('/api/sites/momon-ga/detail', async (req: Request, res: Response) => {
    try {
      const rawUrl = String(req.query.url ?? '').trim();
      if (!rawUrl) {
        res.status(400).json({ ok: false, error: '漫画ページの URL を指定してください' });
        return;
      }

      const validated = await validateExternalUrl(rawUrl, {
        allowedHosts: ['momon-ga.com', 'www.momon-ga.com'],
        requireHttps: true,
      });

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(validated.toString(), {
        ...opts,
        allowedHosts: ['momon-ga.com', 'www.momon-ga.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: validated.toString(),
        });
        return;
      }

      const detail = parseMomongaDetailFromHtml(result.html, result.finalUrl);
      // Convert initial batch of pages to Base64 immediately so reader opens fast
      const initialLimit = 18;
      const initialSlice = detail.pageUrls.slice(0, initialLimit);
      const initialImages = await fetchImagesAsBase64Batch(
        initialSlice,
        'https://momon-ga.com/',
        8,
      );

      res.json({
        ok: true,
        manga: {
          ...detail,
          referer: 'https://momon-ga.com/',
          initialImages,
        },
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : '漫画ページの解析に失敗しました',
      });
    }
  });

  // 5. Pashalism (https://pashalism.com/) — Base64 image galleries
  app.get('/api/sites/pashalism/list', async (req: Request, res: Response) => {
    try {
      const category = String(req.query.category ?? '').trim();
      const q = String(req.query.q ?? '').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);

      let targetUrl = 'https://pashalism.com/';
      if (q) {
        const u = new URL(
          page > 1 ? `https://pashalism.com/page/${page}/` : 'https://pashalism.com/',
        );
        u.searchParams.set('s', q);
        targetUrl = u.toString();
      } else if (category && /^[a-zA-Z0-9_/-]{1,80}$/.test(category)) {
        const cleanCat = category.replace(/^\/+|\/+$/g, '');
        targetUrl =
          page > 1
            ? `https://pashalism.com/category/${cleanCat}/page/${page}/`
            : `https://pashalism.com/category/${cleanCat}/`;
      } else if (page > 1) {
        targetUrl = `https://pashalism.com/page/${page}/`;
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(targetUrl, {
        ...opts,
        allowedHosts: ['pashalism.com', 'www.pashalism.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl,
        });
        return;
      }

      const parsed = parsePashalismListFromHtml(result.html, page);
      const itemsWithBase64 = await attachBase64Thumbnails(
        parsed.items,
        8,
        'https://pashalism.com/',
      );
      res.json({
        ok: true,
        items: itemsWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'ぱしゃりずむの取得に失敗しました',
      });
    }
  });

  app.get('/api/sites/pashalism/detail', async (req: Request, res: Response) => {
    try {
      const rawUrl = String(req.query.url ?? '').trim();
      if (!rawUrl) {
        res.status(400).json({ ok: false, error: '記事 URL を指定してください' });
        return;
      }

      const validated = await validateExternalUrl(rawUrl, {
        allowedHosts: ['pashalism.com', 'www.pashalism.com'],
        requireHttps: true,
      });

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(validated.toString(), {
        ...opts,
        allowedHosts: ['pashalism.com', 'www.pashalism.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: validated.toString(),
        });
        return;
      }

      const detail = parsePashalismDetailFromHtml(result.html, result.finalUrl);
      const initialImages = await fetchImagesAsBase64Batch(
        detail.pageUrls.slice(0, 18),
        'https://pashalism.com/',
        8,
      );

      res.json({
        ok: true,
        manga: {
          ...detail,
          referer: 'https://pashalism.com/',
          initialImages,
        },
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : '記事画像の解析に失敗しました',
      });
    }
  });

  // 6. Eropuru (https://www.eropuru.com/) — Base64 image database
  app.get('/api/sites/eropuru/list', async (req: Request, res: Response) => {
    try {
      const rawPath = String(req.query.path ?? '/').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.p ?? '1'), 10) || 1);
      const sort = String(req.query.s ?? '').trim();

      const safePath = rawPath.startsWith('https://')
        ? rawPath
        : `https://www.eropuru.com${rawPath.startsWith('/') ? rawPath : `/${rawPath}`}`;
      const validated = await validateExternalUrl(safePath, {
        allowedHosts: ['www.eropuru.com', 'eropuru.com'],
        requireHttps: true,
      });
      if (page > 1) validated.searchParams.set('p', String(page));
      if (sort && /^[1-4]$/.test(sort)) validated.searchParams.set('s', sort);

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(validated.toString(), {
        ...opts,
        allowedHosts: ['www.eropuru.com', 'eropuru.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: validated.toString(),
        });
        return;
      }

      const parsed = parseEropuruPageFromHtml(result.html, result.finalUrl, page);
      const [collectionsWithB64, itemsWithB64] = await Promise.all([
        attachBase64Thumbnails(parsed.collections.slice(0, 36), 8, 'https://www.eropuru.com/'),
        attachBase64Thumbnails(parsed.items, 8, 'https://www.eropuru.com/'),
      ]);

      res.json({
        ok: true,
        pageTitle: parsed.pageTitle,
        currentPath: new URL(result.finalUrl).pathname,
        collections: collectionsWithB64,
        items: itemsWithB64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'エロプルの取得に失敗しました',
      });
    }
  });

  app.get('/api/sites/eropuru/detail', async (req: Request, res: Response) => {
    try {
      const rawUrl = String(req.query.url ?? '').trim();
      if (!rawUrl) {
        res.status(400).json({ ok: false, error: '作品ページ URL を指定してください' });
        return;
      }

      const validated = await validateExternalUrl(rawUrl, {
        allowedHosts: ['www.eropuru.com', 'eropuru.com'],
        requireHttps: true,
      });

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(validated.toString(), {
        ...opts,
        allowedHosts: ['www.eropuru.com', 'eropuru.com'],
      });

      if (!result.ok) {
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: validated.toString(),
        });
        return;
      }

      const detail = parseEropuruDetailFromHtml(result.html, result.finalUrl);
      const initialImages = await fetchImagesAsBase64Batch(
        detail.pageUrls.slice(0, 18),
        'https://www.eropuru.com/',
        8,
      );

      res.json({
        ok: true,
        manga: {
          ...detail,
          referer: 'https://www.eropuru.com/',
          initialImages,
        },
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'エロプル画像の解析に失敗しました',
      });
    }
  });

  // 7. Hitomi.la (https://hitomi.la/) — Base64 manga reader
  app.get('/api/sites/hitomi/list', async (req: Request, res: Response) => {
    try {
      const category = String(req.query.category ?? 'index').trim();
      const q = String(req.query.q ?? '').trim();
      const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);

      const hitomiBinary = (
        targetUrl: string,
        headers: Record<string, string> = {},
        options: { timeoutSec?: number; maxBytes?: number } = {},
      ) =>
        bridgeFetchBinary(
          targetUrl,
          { 'User-Agent': DEFAULT_USER_AGENT, Accept: '*/*', ...headers },
          options,
        );

      const parsed = await browseHitomi(
        { category, q, page },
        bridgeFetchText,
        hitomiBinary,
      );
      const itemsWithBase64 = await attachBase64Thumbnails(
        parsed.items,
        8,
        HITOMI_REFERER,
      );
      res.json({
        ok: true,
        items: itemsWithBase64,
        pagination: parsed.pagination,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Hitomi.la の取得に失敗しました',
      });
    }
  });

  app.get('/api/sites/hitomi/detail', async (req: Request, res: Response) => {
    try {
      const rawUrl = String(req.query.url ?? req.query.id ?? '').trim();
      if (!rawUrl) {
        res.status(400).json({ ok: false, error: '作品ID または URL を指定してください' });
        return;
      }

      const detail = await fetchHitomiDetail(rawUrl, bridgeFetchText);
      const initialImages = await fetchImagesAsBase64Batch(
        detail.pageUrls.slice(0, 12),
        HITOMI_REFERER,
        8,
      );

      res.json({
        ok: true,
        manga: {
          ...detail,
          referer: HITOMI_REFERER,
          initialImages,
        },
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Hitomi.la 作品の解析に失敗しました',
      });
    }
  });

  // Batch Base64 converter for remaining manga pages
  app.post('/api/manga/pages', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { urls?: unknown; referer?: unknown };
      const rawUrls = Array.isArray(body.urls) ? body.urls : [];
      const referer =
        typeof body.referer === 'string' && body.referer.startsWith('https://')
          ? body.referer
          : 'https://momon-ga.com/';

      const safeUrls: string[] = [];
      for (const item of rawUrls.slice(0, 20)) {
        if (typeof item !== 'string' || !item.trim()) continue;
        const validated = await validateExternalUrl(item.trim(), { requireHttps: true });
        safeUrls.push(validated.toString());
      }

      const images = await fetchImagesAsBase64Batch(safeUrls, referer, 8);
      res.json({ ok: true, images });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : '漫画画像のBase64変換に失敗しました',
      });
    }
  });

  app.get('/api/video', async (req: Request, res: Response) => {
    try {
      const site = String(req.query.site ?? '').trim().toLowerCase();
      const rawSlug = String(req.query.slug ?? '').trim();
      const rawUrl = String(req.query.url ?? '').trim();

      let targetUrl = '';
      if (rawUrl) {
        const validated = await validateExternalUrl(rawUrl, {
          requireHttps: true,
        });
        targetUrl = validated.toString();
      } else if (rawSlug) {
        const slug = sanitizeSlug(rawSlug);
        if (site === 'missav') {
          targetUrl = `https://missav.ws/ja/${encodeURIComponent(slug)}`;
        } else if (site === 'twrank') {
          targetUrl = `https://twrank.net/videos/${encodeURIComponent(slug)}`;
        } else if (site === 'pornhub') {
          targetUrl = `https://jp.pornhub.com/view_video.php?viewkey=${encodeURIComponent(slug)}`;
        } else {
          targetUrl = `https://njavtv.com/ja/${encodeURIComponent(slug)}`;
        }
      } else {
        res.status(400).json({ ok: false, error: 'slug または url を指定してください' });
        return;
      }

      const cachedTwrank = twrankVideoCache.get(targetUrl);
      if (cachedTwrank && cachedTwrank.expiresAt > Date.now()) {
        res.json({
          ok: true,
          viaFlareSolverr: false,
          video: cachedTwrank.detail,
        });
        return;
      }

      const opts = readFetcherOptions(req);
      const hasSolver = Boolean(opts.flareSolverrUrl?.trim() || process.env.FLARESOLVERR_URL?.trim());
      const isMissavTarget = site === 'missav' || targetUrl.includes('missav.');
      const isNjavTarget = site === 'njavtv' || targetUrl.includes('njavtv.');

      // For MissAV without FlareSolverr, skip direct 403 wait and resolve metadata + streams cleanly
      const result =
        isMissavTarget && !hasSolver
          ? {
              ok: false,
              status: 403,
              html: '',
              finalUrl: targetUrl,
              cloudflareBlocked: true,
              viaFlareSolverr: false,
              error: 'missav.ws blocked',
            }
          : await fetchTargetPage(targetUrl, opts);

      if (!result.ok) {
        if (isMissavTarget || isNjavTarget) {
          const slugCandidate = rawSlug || targetUrl.split('/').pop() || '';
          const code = extractVideoCode(slugCandidate);

          // Try njavtv.com directly via Python bridge first (works cleanly on local server)
          const njavMirrorUrl = `https://njavtv.com/ja/${encodeURIComponent(code.toLowerCase())}`;
          const [meta, njavMirrorRes, javggRes] = await Promise.all([
            lookupMissavMetaViaRecombee(slugCandidate),
            isMissavTarget ? fetchTargetPage(njavMirrorUrl, opts) : Promise.resolve(null),
            resolveStreamsViaJavgg(slugCandidate, bridgeFetchText),
          ]);

          const mergedStreams = [];
          let mirrorDetail = null;
          if (njavMirrorRes && njavMirrorRes.ok) {
            mirrorDetail = extractStreamsFromHtml(njavMirrorRes.html, njavMirrorRes.finalUrl);
            mergedStreams.push(...mirrorDetail.streams);
          }
          for (const s of javggRes.streams) {
            if (!mergedStreams.some((existing) => existing.url === s.url)) {
              mergedStreams.push(s);
            }
          }

          if (mergedStreams.length > 0) {
            let poster =
              meta?.poster ||
              mirrorDetail?.poster ||
              javggRes.detailFromJavgg.poster ||
              '';
            if (poster) {
              const posterB64 = await fetchImageAsBase64(poster, 'https://missav.ws/');
              if (posterB64) poster = posterB64;
            }
            res.json({
              ok: true,
              viaFlareSolverr: false,
              viaFallback: true,
              video: {
                slug: slugCandidate || code.toLowerCase(),
                code,
                title:
                  meta?.title ||
                  mirrorDetail?.title ||
                  javggRes.detailFromJavgg.title ||
                  code,
                poster,
                duration: meta?.duration || mirrorDetail?.duration || '',
                releaseDate: meta?.releaseDate || mirrorDetail?.releaseDate || '',
                actresses:
                  (meta?.actresses?.length ? meta.actresses : mirrorDetail?.actresses) ?? [],
                genres:
                  (meta?.genres?.length
                    ? meta.genres
                    : mirrorDetail?.genres?.length
                      ? mirrorDetail.genres
                      : javggRes.detailFromJavgg.genres) ?? [],
                maker: meta?.maker || mirrorDetail?.maker || '',
                description: mirrorDetail?.description || '',
                sourceUrl: targetUrl,
                streams: mergedStreams,
              },
            });
            return;
          }
        }

        const isTwrank503 =
          targetUrl.includes('twrank.net') && result.status === 503;
        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: isTwrank503
            ? 'twrank.net 側が一時的なアクセス制限 (HTTP 503) を返しています。10秒ほどおいて再度お試しください。'
            : result.error,
          targetUrl,
        });
        return;
      }

      const finalHost = new URL(result.finalUrl).hostname.toLowerCase();
      let detail;
      let imgReferer = 'https://njavtv.com/';
      if (finalHost.includes('twrank.net')) {
        detail = parseTwrankDetailFromHtml(result.html, result.finalUrl);
        imgReferer = 'https://twrank.net/';
        if (detail.streams.length > 0) {
          twrankVideoCache.set(targetUrl, {
            detail,
            expiresAt: Date.now() + 5 * 60 * 1000,
          });
        }
      } else if (finalHost.includes('pornhub.com')) {
        detail = await resolvePornhubDetailWithFallback(
          targetUrl,
          result.html,
          result.finalUrl,
          opts,
        );
        imgReferer = 'https://jp.pornhub.com/';
      } else {
        detail = extractStreamsFromHtml(result.html, result.finalUrl);
        if (finalHost.includes('missav')) imgReferer = 'https://missav.ws/';
      }

      if (detail.poster) {
        const posterB64 = await fetchImageAsBase64(detail.poster, imgReferer);
        if (posterB64) detail.poster = posterB64;
      }
      res.json({
        ok: true,
        viaFlareSolverr: result.viaFlareSolverr,
        video: detail,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : '動画ページの解析に失敗しました',
      });
    }
  });

  app.post('/api/extract', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { url?: unknown; html?: unknown };
      const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
      const rawHtml = typeof body.html === 'string' ? body.html : '';

      if (rawHtml.trim()) {
        const detail = extractStreamsFromHtml(
          rawHtml,
          rawUrl && rawUrl.startsWith('http') ? rawUrl : 'https://njavtv.com/',
        );
        if (detail.poster) {
          const posterB64 = await fetchImageAsBase64(detail.poster);
          if (posterB64) detail.poster = posterB64;
        }
        const genres = parseGenresFromHtml(rawHtml);
        const videoList = parseVideosFromHtml(rawHtml, 1);
        const videosWithBase64 = await attachBase64Thumbnails(videoList.videos);

        res.json({
          ok: true,
          mode: 'html',
          video: detail,
          genres,
          videos: videosWithBase64,
        });
        return;
      }

      if (!rawUrl) {
        res.status(400).json({
          ok: false,
          error: 'URL または HTMLソースを指定してください',
        });
        return;
      }

      const validated = await validateExternalUrl(rawUrl);
      if (validated.pathname.toLowerCase().includes('.m3u8')) {
        res.json({
          ok: true,
          mode: 'direct_m3u8',
          video: {
            slug: 'direct-hls',
            code: 'HLS-DIRECT',
            title: validated.hostname + validated.pathname.split('/').slice(-2).join('/'),
            poster: '',
            duration: '',
            releaseDate: '',
            actresses: [],
            genres: [],
            maker: '',
            description: '直接指定された HLS (.m3u8) ストリーム',
            sourceUrl: validated.toString(),
            streams: [
              {
                label: 'Direct HLS (.m3u8)',
                quality: 'auto',
                url: validated.toString(),
                type: 'hls',
                sourceType: 'direct',
              },
            ],
          },
          genres: [],
          videos: [],
        });
        return;
      }

      const opts = readFetcherOptions(req);
      const result = await fetchTargetPage(validated.toString(), opts);

      if (!result.ok) {
        const hostLower = validated.hostname.toLowerCase();
        if (hostLower.includes('missav.') || hostLower.includes('njavtv.')) {
          const slugCandidate = validated.pathname.split('/').filter(Boolean).pop() || '';
          const code = extractVideoCode(slugCandidate);
          const njavMirrorUrl = `https://njavtv.com/ja/${encodeURIComponent(code.toLowerCase())}`;
          const [meta, njavMirrorRes, javggRes] = await Promise.all([
            lookupMissavMetaViaRecombee(slugCandidate),
            hostLower.includes('missav.')
              ? fetchTargetPage(njavMirrorUrl, opts)
              : Promise.resolve(null),
            resolveStreamsViaJavgg(slugCandidate, bridgeFetchText),
          ]);
          const mergedStreams = [];
          let mirrorDetail = null;
          if (njavMirrorRes && njavMirrorRes.ok) {
            mirrorDetail = extractStreamsFromHtml(njavMirrorRes.html, njavMirrorRes.finalUrl);
            mergedStreams.push(...mirrorDetail.streams);
          }
          for (const s of javggRes.streams) {
            if (!mergedStreams.some((existing) => existing.url === s.url)) {
              mergedStreams.push(s);
            }
          }
          if (mergedStreams.length > 0) {
            let poster =
              meta?.poster ||
              mirrorDetail?.poster ||
              javggRes.detailFromJavgg.poster ||
              '';
            if (poster) {
              const posterB64 = await fetchImageAsBase64(poster, 'https://missav.ws/');
              if (posterB64) poster = posterB64;
            }
            res.json({
              ok: true,
              mode: 'url',
              viaFlareSolverr: false,
              video: {
                slug: slugCandidate || code.toLowerCase(),
                code,
                title:
                  meta?.title ||
                  mirrorDetail?.title ||
                  javggRes.detailFromJavgg.title ||
                  code,
                poster,
                duration: meta?.duration || mirrorDetail?.duration || '',
                releaseDate: meta?.releaseDate || mirrorDetail?.releaseDate || '',
                actresses:
                  (meta?.actresses?.length ? meta.actresses : mirrorDetail?.actresses) ?? [],
                genres:
                  (meta?.genres?.length
                    ? meta.genres
                    : mirrorDetail?.genres?.length
                      ? mirrorDetail.genres
                      : javggRes.detailFromJavgg.genres) ?? [],
                maker: meta?.maker || mirrorDetail?.maker || '',
                description: mirrorDetail?.description || '',
                sourceUrl: validated.toString(),
                streams: mergedStreams,
              },
              genres: [],
              videos: [],
            });
            return;
          }
        }

        res.status(200).json({
          ok: false,
          cloudflareBlocked: result.cloudflareBlocked,
          error: result.error,
          targetUrl: validated.toString(),
        });
        return;
      }

      const finalHost = new URL(result.finalUrl).hostname.toLowerCase();
      let detail;
      let imgReferer = 'https://njavtv.com/';
      if (finalHost.includes('twrank.net')) {
        detail = parseTwrankDetailFromHtml(result.html, result.finalUrl);
        imgReferer = 'https://twrank.net/';
      } else if (finalHost.includes('pornhub.com')) {
        detail = await resolvePornhubDetailWithFallback(
          validated.toString(),
          result.html,
          result.finalUrl,
          opts,
        );
        imgReferer = 'https://jp.pornhub.com/';
      } else {
        detail = extractStreamsFromHtml(result.html, result.finalUrl);
        if (finalHost.includes('missav')) imgReferer = 'https://missav.ws/';
      }
      if (detail.poster) {
        const posterB64 = await fetchImageAsBase64(detail.poster, imgReferer);
        if (posterB64) detail.poster = posterB64;
      }
      const genres = parseGenresFromHtml(
        result.html,
        finalHost.includes('missav') ? 'https://missav.ws' : 'https://njavtv.com',
      );
      const videoList = parseVideosFromHtml(
        result.html,
        1,
        finalHost.includes('missav') ? 'https://missav.ws' : 'https://njavtv.com',
      );
      const videosWithBase64 = await attachBase64Thumbnails(videoList.videos, 8, imgReferer);

      res.json({
        ok: true,
        mode: 'url',
        viaFlareSolverr: result.viaFlareSolverr,
        video: detail,
        genres,
        videos: videosWithBase64,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : '抽出処理に失敗しました',
      });
    }
  });

  // HLS (.m3u8 & segment) CORS + Referer Proxy via Python bridge
  app.get('/api/hls-proxy', async (req: Request, res: Response) => {
    try {
      const targetRaw = String(req.query.url ?? '').trim();
      if (!targetRaw) {
        res.status(400).send('Missing url parameter');
        return;
      }

      const ua = req.header('x-custom-ua') || DEFAULT_USER_AGENT;
      const reqHeaders: Record<string, string> = {
        'User-Agent': ua,
        Accept: '*/*',
      };
      applyStreamHostHeaders(reqHeaders, targetRaw);
      const rangeHeader = req.header('range');
      if (rangeHeader) {
        reqHeaders.Range = rangeHeader;
      }

      const upstream = await bridgeFetchBinary(targetRaw, reqHeaders, {
        timeoutSec: 20,
        maxBytes: 20 * 1024 * 1024,
      });

      if (!upstream.ok) {
        res.status(upstream.status || 502).send(`Upstream error: HTTP ${upstream.status}`);
        return;
      }

      const contentType = upstream.contentType.toLowerCase();
      const lowerUrl = upstream.finalUrl.toLowerCase();
      const bodyPrefix = upstream.buffer.subarray(0, 16).toString('utf8');
      const looksLikeM3u8 =
        contentType.includes('mpegurl') ||
        contentType.includes('m3u') ||
        lowerUrl.includes('.m3u8') ||
        bodyPrefix.startsWith('#EXTM3U');

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Type, Content-Range');

      if (looksLikeM3u8) {
        const text = upstream.buffer.toString('utf8');
        if (text.length > 5 * 1024 * 1024) {
          res.status(413).send('Playlist too large');
          return;
        }
        const rewritten = rewriteM3u8Manifest(text, upstream.finalUrl);
        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(rewritten);
        return;
      }

      const strippedPng = stripDisguisedPngHeader(upstream.buffer);
      const buffer = strippedPng.buffer;
      if (
        strippedPng.stripped ||
        ((lowerUrl.includes('.jpeg') || lowerUrl.includes('.jpg') || lowerUrl.includes('.png') || contentType.startsWith('image/')) &&
          buffer.length > 0 &&
          buffer[0] === 0x47)
      ) {
        res.setHeader('Content-Type', 'video/mp2t');
      } else if (contentType) {
        res.setHeader('Content-Type', contentType);
      } else {
        res.setHeader('Content-Type', 'application/octet-stream');
      }

      if (upstream.contentRange) {
        res.setHeader('Content-Range', upstream.contentRange);
      }
      if (upstream.acceptRanges) {
        res.setHeader('Accept-Ranges', upstream.acceptRanges);
      }
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.status(upstream.status === 206 ? 206 : 200).send(buffer);
    } catch (err) {
      res.status(400).send(err instanceof Error ? err.message : 'HLS proxy error');
    }
  });

  // Inspect HLS master playlist variants for quality-selectable downloads
  app.get('/api/hls-variants', async (req: Request, res: Response) => {
    try {
      const targetRaw = String(req.query.url ?? '').trim();
      if (!targetRaw) {
        res.status(400).json({ ok: false, error: 'URLが指定されていません' });
        return;
      }

      const validated = await validateExternalUrl(targetRaw);
      const ua = req.header('x-custom-ua') || DEFAULT_USER_AGENT;
      const variantHeaders: Record<string, string> = { 'User-Agent': ua };
      applyStreamHostHeaders(variantHeaders, validated.toString());
      const upstream = await bridgeFetchBinary(
        validated.toString(),
        variantHeaders,
        { timeoutSec: 12, maxBytes: 2 * 1024 * 1024 },
      );

      if (!upstream.ok) {
        res.status(200).json({ ok: false, variants: [] });
        return;
      }

      const text = upstream.buffer.toString('utf8');
      const variants = parseHlsMasterVariants(text, upstream.finalUrl);
      res.json({ ok: true, variants });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'バリアント取得エラー',
      });
    }
  });

  // Pure-JS Streaming HLS -> MP4 / TS download (zero ffmpeg binary required)
  app.get('/api/download', async (req: Request, res: Response) => {
    let aborted = false;
    res.on('close', () => {
      aborted = true;
    });

    try {
      const targetRaw = String(req.query.url ?? '').trim();
      const formatParam = String(req.query.format ?? 'mp4').toLowerCase();
      const format: 'mp4' | 'ts' = formatParam === 'ts' ? 'ts' : 'mp4';
      const rawName = String(req.query.filename ?? 'video');

      if (!targetRaw) {
        res.status(400).send('Missing url parameter');
        return;
      }

      const names = sanitizeDownloadFilename(rawName, format);
      const ua = req.header('x-custom-ua') || DEFAULT_USER_AGENT;

      res.setHeader(
        'Content-Type',
        format === 'ts' ? 'video/mp2t' : 'video/mp4',
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${names.ascii}"; filename*=UTF-8''${encodeURIComponent(names.utf8)}`,
      );
      res.setHeader('Cache-Control', 'no-store');

      await streamHlsDownload({
        m3u8Url: targetRaw,
        format,
        userAgent: ua,
        res,
        isAborted: () => aborted || res.writableEnded,
      });
    } catch (err) {
      if (!res.headersSent) {
        res.status(400).send(err instanceof Error ? err.message : 'Download error');
      } else if (!res.writableEnded) {
        res.end();
      }
    }
  });

  // Server-backed background download queue & MP4 file serving
  app.get('/api/download-jobs', (_req: Request, res: Response) => {
    res.json({ ok: true, jobs: listDownloadJobs() });
  });

  app.post('/api/download-jobs', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        m3u8Url?: unknown;
        slug?: unknown;
        pageUrl?: unknown;
        title?: unknown;
        code?: unknown;
        qualityLabel?: unknown;
        filenameBase?: unknown;
      };

      const result = await createDownloadJob({
        m3u8Url: typeof body.m3u8Url === 'string' ? body.m3u8Url : undefined,
        slug: typeof body.slug === 'string' ? body.slug : undefined,
        pageUrl: typeof body.pageUrl === 'string' ? body.pageUrl : undefined,
        title: typeof body.title === 'string' ? body.title : undefined,
        code: typeof body.code === 'string' ? body.code : undefined,
        qualityLabel: typeof body.qualityLabel === 'string' ? body.qualityLabel : undefined,
        filenameBase: typeof body.filenameBase === 'string' ? body.filenameBase : undefined,
        fetchOpts: readFetcherOptions(req),
      });

      res.json({ ok: true, added: result.added, job: result.job });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'ダウンロードキューへの追加に失敗しました',
      });
    }
  });

  app.delete('/api/download-jobs/:id', async (req: Request, res: Response) => {
    const ok = await cancelOrDeleteDownloadJob(String(req.params.id ?? ''));
    res.json({ ok });
  });

  app.delete('/api/download-jobs', async (_req: Request, res: Response) => {
    await clearFinishedDownloadJobs();
    res.json({ ok: true });
  });

  app.get('/api/download-jobs/:id/file', (req: Request, res: Response) => {
    const fileInfo = getCompletedJobFile(String(req.params.id ?? ''));
    if (!fileInfo) {
      res.status(404).send('Download file expired or not found');
      return;
    }

    const names = sanitizeDownloadFilename(fileInfo.filename, 'mp4');
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${names.ascii}"; filename*=UTF-8''${encodeURIComponent(names.utf8)}`,
    );
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');

    const totalSize = fileInfo.sizeBytes;
    if (totalSize <= 0) {
      res.status(404).send('Download file is empty');
      return;
    }

    const rangeHeader = req.header('range');
    let start = 0;
    let end = totalSize - 1;
    let isPartial = false;

    if (rangeHeader) {
      const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/i);
      if (match) {
        const startStr = match[1];
        const endStr = match[2];
        if (startStr !== '') {
          start = Number.parseInt(startStr, 10);
          end =
            endStr !== ''
              ? Math.min(Number.parseInt(endStr, 10), totalSize - 1)
              : totalSize - 1;
        } else if (endStr !== '') {
          const suffix = Number.parseInt(endStr, 10);
          start = Math.max(0, totalSize - suffix);
          end = totalSize - 1;
        }
        if (
          !Number.isFinite(start) ||
          !Number.isFinite(end) ||
          start < 0 ||
          start >= totalSize ||
          start > end
        ) {
          res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
          return;
        }
        isPartial = true;
      }
    }

    const chunkSize = end - start + 1;
    res.setHeader('Content-Length', String(chunkSize));
    if (isPartial) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
    } else {
      res.status(200);
    }

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(fileInfo.filePath, { start, end });
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      } else if (!res.writableEnded) {
        res.destroy();
      }
    });
    res.on('close', () => {
      stream.destroy();
    });
    stream.pipe(res);
  });

  // Thumbnail proxy via Python bridge
  app.get('/api/image-proxy', async (req: Request, res: Response) => {
    try {
      const targetRaw = String(req.query.url ?? '').trim();
      if (!targetRaw) {
        res.status(400).send('Missing url');
        return;
      }

      let referer = 'https://njavtv.com/';
      try {
        const h = new URL(targetRaw).hostname.toLowerCase();
        if (h.includes('momon-ga')) referer = 'https://momon-ga.com/';
        else if (h.includes('gold-usergeneratedcontent.net') || h.includes('hitomi.la')) referer = 'https://hitomi.la/';
        else if (h.includes('pashalism')) referer = 'https://pashalism.com/';
        else if (h.includes('eropuru')) referer = 'https://www.eropuru.com/';
        else if (h.includes('phncdn') || h.includes('pornhub')) referer = 'https://jp.pornhub.com/';
        else if (h.includes('twimg') || h.includes('twrank')) referer = 'https://twrank.net/';
        else if (h.includes('missav')) referer = 'https://missav.ws/';
      } catch {
        // default referer
      }

      const upstream = await bridgeFetchBinary(
        targetRaw,
        {
          'User-Agent': DEFAULT_USER_AGENT,
          Referer: referer,
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
        },
        { timeoutSec: 12, maxBytes: 8 * 1024 * 1024 },
      );

      if (!upstream.ok) {
        res.status(upstream.status || 502).send('Image fetch failed');
        return;
      }

      const contentType = upstream.contentType || 'image/jpeg';
      if (!contentType.toLowerCase().startsWith('image/')) {
        res.status(415).send('Unsupported content type');
        return;
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(upstream.buffer);
    } catch {
      res.status(400).send('Invalid image URL');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StreamLens server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
