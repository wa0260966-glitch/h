import * as cheerio from 'cheerio';
import type {
  ExtractedStream,
  ExtractedVideoDetail,
  PaginationInfo,
  VideoCardItem,
} from './extractor.ts';
import { isSafeHttpUrl } from './security.ts';

export interface MangaCardItem {
  id: string;
  title: string;
  thumbnail: string;
  url: string;
  date?: string;
  likes?: string;
  label?: string;
  countText?: string;
  isCollection?: boolean;
}

export interface MangaDetailResult {
  title: string;
  url: string;
  artist?: string;
  tags: string[];
  pageUrls: string[];
  referer?: string;
}

function toAbsoluteUrl(raw: string, origin: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed, origin).toString();
  } catch {
    return '';
  }
}

export function parseTwrankListFromHtml(
  html: string,
  currentPage = 1,
): { videos: VideoCardItem[]; pagination: PaginationInfo } {
  const $ = cheerio.load(html);
  const seen = new Set<string>();
  const videos: VideoCardItem[] = [];

  $('a[href*="/videos/"]').each((idx, el) => {
    const $a = $(el);
    const href = $a.attr('href') ?? '';
    const m = href.match(/\/videos\/(\d+)/);
    if (!m) return;

    const id = m[1];
    if (seen.has(id)) return;

    const $img = $a.find('img').first();
    const rawThumb =
      $img.attr('data-orig') ||
      $img.attr('data-src') ||
      $img.attr('src') ||
      '';
    const thumbnail = toAbsoluteUrl(rawThumb, 'https://twrank.net');
    const validThumb = thumbnail && isSafeHttpUrl(thumbnail) ? thumbnail : '';

    const rawText = $a.text().replace(/\s+/g, ' ').trim();
    const altText = $img.attr('alt')?.trim() ?? '';
    const title = altText || rawText || `Twitter 動画 #${id}`;

    const durMatch = rawText.match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);
    const badge = `#${idx + 1}`;

    seen.add(id);
    videos.push({
      slug: id,
      code: `TW-${id}`,
      title: title.slice(0, 140),
      thumbnail: validThumb,
      duration: durMatch ? durMatch[1] : '',
      url: toAbsoluteUrl(href, 'https://twrank.net'),
      badge,
    });
  });

  let hasNext = false;
  let maxPage = currentPage;
  $('a[href*="page="]').each((_i, el) => {
    const href = $(el).attr('href') ?? '';
    const pm = href.match(/[?&]page=(\d+)/);
    if (pm) {
      const p = Number.parseInt(pm[1], 10);
      if (p > maxPage) maxPage = p;
      if (p > currentPage) hasNext = true;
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

export function parseTwrankDetailFromHtml(
  html: string,
  sourceUrl: string,
): ExtractedVideoDetail {
  const $ = cheerio.load(html);
  const streams: ExtractedStream[] = [];
  const seenUrls = new Set<string>();

  const addStream = (rawUrl: string, label: string, quality: string, type: 'hls' | 'mp4') => {
    const clean = rawUrl.replace(/&amp;/g, '&').trim();
    if (!isSafeHttpUrl(clean) || seenUrls.has(clean)) return;
    seenUrls.add(clean);
    streams.push({
      label,
      quality,
      url: clean,
      type,
      sourceType: 'direct',
    });
  };

  // 1. Decode twrank /media/video?url=<encoded twimg mp4> links
  const proxyVideoRegex = /https?:\/\/twrank\.net\/media\/video\?[^"'\s<>]+/gi;
  let match: RegExpExecArray | null;
  while ((match = proxyVideoRegex.exec(html)) !== null) {
    try {
      const u = new URL(match[0].replace(/&amp;/g, '&'));
      const inner = u.searchParams.get('url');
      if (inner && isSafeHttpUrl(inner)) {
        const resMatch = inner.match(/\/(\d+x\d+)\//);
        const q = resMatch ? resMatch[1] : 'MP4';
        addStream(inner, `Twitter MP4 (${q})`, q, inner.includes('.m3u8') ? 'hls' : 'mp4');
      }
    } catch {
      // ignore malformed URL
    }
  }

  // 2. Direct video.twimg.com or <video>/<source> URLs
  $('video source, video').each((_i, el) => {
    const src = $(el).attr('src') ?? '';
    if (!src) return;
    const abs = toAbsoluteUrl(src, 'https://twrank.net');
    if (abs.includes('/media/video?')) {
      try {
        const inner = new URL(abs).searchParams.get('url');
        if (inner && isSafeHttpUrl(inner)) {
          addStream(inner, 'Twitter MP4', 'auto', inner.includes('.m3u8') ? 'hls' : 'mp4');
          return;
        }
      } catch {
        // fallback below
      }
    }
    addStream(abs, abs.includes('.m3u8') ? 'HLS Stream' : 'MP4 Video', 'auto', abs.includes('.m3u8') ? 'hls' : 'mp4');
  });

  const directRegex = /(https?:\/\/video\.twimg\.com\/[^\s"'<>\\]+)/gi;
  while ((match = directRegex.exec(html)) !== null) {
    const u = match[1].replace(/\\\//g, '/');
    addStream(u, u.includes('.m3u8') ? 'Twitter HLS' : 'Twitter MP4', 'auto', u.includes('.m3u8') ? 'hls' : 'mp4');
  }

  const idMatch = sourceUrl.match(/\/videos\/(\d+)/);
  const id = idMatch ? idMatch[1] : 'twrank';
  const title = (
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    $('title').text().trim() ||
    `Twitter 動画 #${id}`
  )
    .replace(/\s*\|\s*twrank.*$/i, '')
    .trim();

  const poster =
    $('video').attr('poster')?.trim() ||
    $('meta[property="og:image"]').attr('content')?.trim() ||
    '';

  return {
    slug: id,
    code: `TW-${id}`,
    title,
    poster: isSafeHttpUrl(poster) ? poster : '',
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: [],
    maker: 'twrank.net',
    description: $('meta[name="description"]').attr('content')?.trim() ?? '',
    sourceUrl,
    streams,
  };
}

export function parsePornhubListFromHtml(
  html: string,
  currentPage = 1,
): { videos: VideoCardItem[]; pagination: PaginationInfo } {
  const $ = cheerio.load(html);
  const seen = new Set<string>();
  const videos: VideoCardItem[] = [];

  $('li.pcVideoListItem, .videoBox').each((_idx, el) => {
    const $card = $(el);
    const $link = $card.find('a[href*="/view_video.php?viewkey="]').first();
    const href = $link.attr('href') ?? '';
    const km = href.match(/viewkey=([a-zA-Z0-9]+)/);
    if (!km) return;

    const viewkey = km[1];
    if (seen.has(viewkey)) return;

    const $img = $card.find('img').first();
    const rawThumb =
      $img.attr('data-mediumthumb') ||
      $img.attr('data-thumb_url') ||
      $img.attr('data-src') ||
      $img.attr('src') ||
      '';
    const thumbnail = toAbsoluteUrl(rawThumb, 'https://jp.pornhub.com');
    const validThumb = thumbnail && isSafeHttpUrl(thumbnail) ? thumbnail : '';

    const title = (
      $card.find('.title a').first().text().trim() ||
      $link.attr('title')?.trim() ||
      $img.attr('alt')?.trim() ||
      viewkey
    )
      .replace(/\s+/g, ' ')
      .trim();

    const duration = $card.find('.duration, var.duration').first().text().trim();
    const isHd = $card.find('.hd-thumbnail').length > 0;

    seen.add(viewkey);
    videos.push({
      slug: viewkey,
      code: `PH-${viewkey.slice(0, 8).toUpperCase()}`,
      title,
      thumbnail: validThumb,
      duration,
      url: toAbsoluteUrl(href, 'https://jp.pornhub.com'),
      badge: isHd ? 'HD' : undefined,
    });
  });

  // Fallback anchor scan
  if (videos.length === 0) {
    $('a[href*="/view_video.php?viewkey="]').each((_idx, el) => {
      const $a = $(el);
      const href = $a.attr('href') ?? '';
      const km = href.match(/viewkey=([a-zA-Z0-9]+)/);
      if (!km) return;
      const viewkey = km[1];
      if (seen.has(viewkey)) return;
      const $img = $a.find('img').first();
      if ($img.length === 0) return;

      const rawThumb =
        $img.attr('data-mediumthumb') ||
        $img.attr('data-src') ||
        $img.attr('src') ||
        '';
      const thumbnail = toAbsoluteUrl(rawThumb, 'https://jp.pornhub.com');
      if (!thumbnail || !isSafeHttpUrl(thumbnail)) return;

      seen.add(viewkey);
      videos.push({
        slug: viewkey,
        code: `PH-${viewkey.slice(0, 8).toUpperCase()}`,
        title: ($a.attr('title') || $img.attr('alt') || viewkey).trim(),
        thumbnail,
        duration: '',
        url: toAbsoluteUrl(href, 'https://jp.pornhub.com'),
      });
    });
  }

  let hasNext = $('li.page_next a, a[rel="next"]').length > 0;
  let maxPage = currentPage;
  $('a[href*="page="]').each((_i, el) => {
    const href = $(el).attr('href') ?? '';
    const pm = href.match(/[?&]page=(\d+)/);
    if (pm) {
      const p = Number.parseInt(pm[1], 10);
      if (p > maxPage) maxPage = p;
      if (p > currentPage) hasNext = true;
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

export function parsePornhubDetailFromHtml(
  html: string,
  sourceUrl: string,
): ExtractedVideoDetail {
  const $ = cheerio.load(html);
  const streamMap = new Map<string, ExtractedStream>();

  let flashTitle = '';
  let flashPoster = '';

  const fvMatch = html.match(/var\s+flashvars_\d+\s*=\s*(\{[\s\S]*?\});/);
  if (fvMatch) {
    try {
      const data = JSON.parse(fvMatch[1]) as {
        video_title?: string;
        image_url?: string;
        mediaDefinitions?: Array<{
          format?: string;
          videoUrl?: string;
          quality?: string | number | string[];
          height?: number;
        }>;
      };
      flashTitle = data.video_title ?? '';
      flashPoster = data.image_url ?? '';

      for (const def of data.mediaDefinitions ?? []) {
        const rawUrl = (def.videoUrl ?? '').trim();
        if (!rawUrl || rawUrl.includes('/video/get_media')) continue;
        if (!isSafeHttpUrl(rawUrl)) continue;
        const format = (def.format ?? '').toLowerCase();
        if (format !== 'hls' && format !== 'mp4' && !rawUrl.includes('.m3u8')) continue;

        const qStr = Array.isArray(def.quality)
          ? String(def.quality[0] ?? '')
          : String(def.quality ?? def.height ?? 'auto');
        const qLabel = /^\d+$/.test(qStr) ? `${qStr}p` : qStr || 'auto';
        const isHls = format === 'hls' || rawUrl.includes('.m3u8');

        if (!streamMap.has(rawUrl)) {
          streamMap.set(rawUrl, {
            label: `${qLabel} (${isHls ? 'HLS' : 'MP4'})`,
            quality: qLabel,
            url: rawUrl,
            type: isHls ? 'hls' : 'mp4',
            sourceType: rawUrl.includes('master.m3u8') ? 'master' : 'variant',
          });
        }
      }
    } catch {
      // Fallback to regex scan below
    }
  }

  // Also scan raw .m3u8 URLs in HTML (preferring ev-h.phncdn.com if present)
  const rawM3u8Regex = /(https?:\\?\/\\?\/[^"'\s<>]+\.m3u8[^"'\s<>]*)/gi;
  let m: RegExpExecArray | null;
  while ((m = rawM3u8Regex.exec(html)) !== null) {
    const clean = m[1].replace(/\\\//g, '/').trim();
    if (!isSafeHttpUrl(clean) || streamMap.has(clean)) continue;
    const qm = clean.match(/(\d{3,4}P)/i);
    const q = qm ? `${qm[1].toLowerCase()}` : 'auto';
    streamMap.set(clean, {
      label: `${q} (HLS)`,
      quality: q,
      url: clean,
      type: 'hls',
      sourceType: clean.includes('master.m3u8') ? 'master' : 'direct',
    });
  }

  // Sort streams: ev-h.phncdn.com first (reliable HLS), then highest resolution
  const qualityScore = (s: ExtractedStream): number => {
    const num = Number.parseInt(s.quality.replace(/\D/g, ''), 10) || 0;
    const hostBonus = s.url.includes('ev-h.phncdn.com') ? 10000 : 0;
    return hostBonus + num;
  };
  const streams = Array.from(streamMap.values()).sort(
    (a, b) => qualityScore(b) - qualityScore(a),
  );

  const km = sourceUrl.match(/viewkey=([a-zA-Z0-9]+)/);
  const viewkey = km ? km[1] : 'pornhub';

  const title = (
    flashTitle ||
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    'Pornhub Video'
  )
    .replace(/\s*-\s*Pornhub.*$/i, '')
    .trim();

  const posterCandidate =
    flashPoster || $('meta[property="og:image"]').attr('content')?.trim() || '';

  return {
    slug: viewkey,
    code: `PH-${viewkey.slice(0, 8).toUpperCase()}`,
    title,
    poster: isSafeHttpUrl(posterCandidate) ? posterCandidate : '',
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: [],
    maker: 'Pornhub',
    description: $('meta[name="description"]').attr('content')?.trim() ?? '',
    sourceUrl,
    streams,
  };
}

export function parseMomongaListFromHtml(
  html: string,
  currentPage = 1,
): { items: MangaCardItem[]; pagination: PaginationInfo } {
  const $ = cheerio.load(html);
  const seen = new Set<string>();
  const items: MangaCardItem[] = [];

  $('a[href*="/fanzine/"], a[href*="/magazine/"]').each((_idx, el) => {
    const $a = $(el);
    const href = $a.attr('href') ?? '';
    const m = href.match(/\/(?:fanzine|magazine)\/([^/?#]+)\/?$/);
    if (!m) return;

    const id = m[1];
    if (seen.has(id)) return;

    const $img = $a.find('img').first();
    if ($img.length === 0) return;

    const rawThumb =
      $img.attr('data-src') ||
      $img.attr('data-original') ||
      $img.attr('src') ||
      '';
    const thumbnail = toAbsoluteUrl(rawThumb, 'https://momon-ga.com');
    const validThumb = thumbnail && isSafeHttpUrl(thumbnail) ? thumbnail : '';

    const title = (
      $a.find('span').first().text().trim() ||
      $img.attr('alt')?.trim() ||
      id
    )
      .replace(/\s+/g, ' ')
      .trim();

    const date = $a.find('.post-list-time').first().text().trim() || undefined;
    const likes = $a.find('.post-list-wpulike').first().text().trim() || undefined;

    seen.add(id);
    items.push({
      id,
      title,
      thumbnail: validThumb,
      url: toAbsoluteUrl(href, 'https://momon-ga.com'),
      date,
      likes,
    });
  });

  let hasNext = $('a.next, .pagination a[rel="next"], .nav-links .next').length > 0;
  let maxPage = currentPage;
  $('a[href*="/page/"], a[href*="paged="]').each((_i, el) => {
    const href = $(el).attr('href') ?? '';
    const pm = href.match(/\/page\/(\d+)|[?&]paged=(\d+)/);
    if (pm) {
      const p = Number.parseInt(pm[1] || pm[2], 10);
      if (p > maxPage) maxPage = p;
      if (p > currentPage) hasNext = true;
    }
  });

  return {
    items,
    pagination: {
      currentPage,
      hasNext,
      hasPrev: currentPage > 1,
      totalPages: maxPage > currentPage ? maxPage : undefined,
    },
  };
}

export function parseMomongaDetailFromHtml(
  html: string,
  sourceUrl: string,
): MangaDetailResult {
  const $ = cheerio.load(html);
  const pageUrls: string[] = [];
  const seen = new Set<string>();

  const collectImg = ($img: cheerio.Cheerio<any>) => {
    const raw =
      $img.attr('data-src') ||
      $img.attr('data-original') ||
      $img.attr('src') ||
      '';
    const abs = toAbsoluteUrl(raw, 'https://momon-ga.com');
    if (abs && isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  };

  $('#post-hentai img, .post-hentai img, .entry-content img').each((_i, el) => {
    const $img = $(el);
    const src = ($img.attr('src') ?? '') + ($img.attr('data-src') ?? '');
    if (src.includes('galleries/') || src.includes('momon-ga.me')) {
      collectImg($img);
    }
  });

  if (pageUrls.length === 0) {
    $('img[src*="galleries/"], img[data-src*="galleries/"]').each((_i, el) => {
      collectImg($(el));
    });
  }

  const title = (
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    $('title').text().trim() ||
    '漫画'
  )
    .replace(/\s*\|\s*モモンガッ!!.*$/i, '')
    .trim();

  const artist = $('a[href*="/cartoonist/"]').first().text().trim() || undefined;
  const tags: string[] = [];
  $('a[href*="/tag/"], a[href*="/genre/"]').each((_i, el) => {
    const t = $(el).text().trim();
    if (t && !tags.includes(t)) tags.push(t);
  });

  return {
    title,
    url: sourceUrl,
    artist,
    tags,
    pageUrls,
  };
}

export function parsePashalismListFromHtml(
  html: string,
  currentPage = 1,
): { items: MangaCardItem[]; pagination: PaginationInfo } {
  const $ = cheerio.load(html);
  const seen = new Set<string>();
  const items: MangaCardItem[] = [];

  $('article').each((_idx, el) => {
    const $art = $(el);
    const $box = $art.find('[data-href]').first();
    const $titleLink = $art.find('.post-title a, h2 a, h3 a').first();
    const href = $box.attr('data-href') || $titleLink.attr('href') || '';
    const absUrl = toAbsoluteUrl(href, 'https://pashalism.com');
    if (!absUrl || !isSafeHttpUrl(absUrl) || seen.has(absUrl)) return;

    const $img = $art.find('img').first();
    const rawThumb =
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('data-original') ||
      $img.attr('src') ||
      '';
    const thumbAbs = rawThumb.startsWith('data:')
      ? ''
      : toAbsoluteUrl(rawThumb, 'https://pashalism.com');
    const validThumb = thumbAbs && isSafeHttpUrl(thumbAbs) ? thumbAbs : '';

    const title = (
      $titleLink.attr('title')?.trim() ||
      $titleLink.text().trim() ||
      $img.attr('alt')?.trim() ||
      '記事'
    )
      .replace(/\s+/g, ' ')
      .trim();

    const category = $art.find('.post-cat a, .post-cat').first().text().trim() || undefined;
    const idMatch = absUrl.match(/pashalism\.com\/([^/?#]+)\/?$/);
    const id = idMatch ? idMatch[1] : `ps-${items.length + 1}`;

    seen.add(absUrl);
    items.push({
      id,
      title,
      thumbnail: validThumb,
      url: absUrl,
      label: category,
    });
  });

  let hasNext = $('a.next, link[rel="next"], .pagination .next a').length > 0;
  let maxPage = currentPage;
  $('a[href*="/page/"]').each((_i, el) => {
    const href = $(el).attr('href') ?? '';
    const pm = href.match(/\/page\/(\d+)/);
    if (pm) {
      const p = Number.parseInt(pm[1], 10);
      if (p > maxPage) maxPage = p;
      if (p > currentPage) hasNext = true;
    }
  });

  return {
    items,
    pagination: {
      currentPage,
      hasNext,
      hasPrev: currentPage > 1,
      totalPages: maxPage > currentPage ? maxPage : undefined,
    },
  };
}

export function parsePashalismDetailFromHtml(
  html: string,
  sourceUrl: string,
): MangaDetailResult {
  const $ = cheerio.load(html);
  const pageUrls: string[] = [];
  const seen = new Set<string>();

  const $scope = $('.single-post-main, .post-content, .entry-content, article').first();
  const $imgs = $scope.length > 0 ? $scope.find('img') : $('img');

  $imgs.each((_i, el) => {
    const $img = $(el);
    const raw =
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('data-original') ||
      $img.attr('src') ||
      '';
    if (!raw || raw.startsWith('data:')) return;
    const abs = toAbsoluteUrl(raw, 'https://pashalism.com');
    if (!abs || !isSafeHttpUrl(abs)) return;
    const lower = abs.toLowerCase();
    if (!lower.includes('/wp-content/uploads/')) return;
    if (
      lower.includes('logopashari') ||
      lower.includes('freefont_logo') ||
      lower.includes('pasyaa-') ||
      /\/\d+-\d+\.png$/i.test(lower)
    ) {
      return;
    }
    if (!seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  });

  const title = (
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    $('title').text().trim() ||
    'ぱしゃりずむ'
  )
    .replace(/\s*[-|]\s*エロ画像ぱしゃりずむ.*$/i, '')
    .trim();

  const tags: string[] = [];
  $('a[href*="/category/"], a[href*="/tag/"]').each((_i, el) => {
    const t = $(el).text().trim();
    if (t && !tags.includes(t) && tags.length < 12) tags.push(t);
  });

  return {
    title,
    url: sourceUrl,
    artist: tags[0],
    tags,
    pageUrls,
    referer: 'https://pashalism.com/',
  };
}

export function parseEropuruPageFromHtml(
  html: string,
  sourceUrl: string,
  currentPage = 1,
): {
  pageTitle: string;
  collections: MangaCardItem[];
  items: MangaCardItem[];
  pagination: PaginationInfo;
} {
  const $ = cheerio.load(html);
  const collections: MangaCardItem[] = [];
  const seenColl = new Set<string>();

  $('ul.collect-box li.collect-box__item').each((_idx, el) => {
    const $li = $(el);
    const $link = $li.find('a.collect-box__link').first();
    const href = $link.attr('href') ?? '';
    const absUrl = toAbsoluteUrl(href, 'https://www.eropuru.com');
    if (!absUrl || !isSafeHttpUrl(absUrl) || seenColl.has(absUrl)) return;

    const $img = $link.find('img').first();
    const rawThumb = $img.attr('data-src') || $img.attr('src') || '';
    const thumbAbs = toAbsoluteUrl(rawThumb, 'https://www.eropuru.com');
    const validThumb = thumbAbs && isSafeHttpUrl(thumbAbs) ? thumbAbs : '';

    const label = $link.find('.collect-box__label').first().text().trim() || undefined;
    const name = $link.find('.collect-box__name').first().text().trim() || absUrl;
    const countText = $li
      .find('.collect-box__count')
      .first()
      .text()
      .replace(/\s+/g, ' ')
      .trim() || undefined;

    seenColl.add(absUrl);
    collections.push({
      id: href || `coll-${collections.length + 1}`,
      title: name,
      thumbnail: validThumb,
      url: absUrl,
      label,
      countText,
      isCollection: true,
    });
  });

  const items: MangaCardItem[] = [];
  const seenItems = new Set<string>();

  $('article.dmm-box').each((_idx, el) => {
    const $art = $(el);
    const $btn = $art.find('[data-dmm-link]').first();
    const pkgId = ($btn.attr('data-dmm-link') ?? '').trim();
    if (!pkgId || seenItems.has(pkgId)) return;

    const title = (
      $art.find('.dmm-box__title').first().text().trim() ||
      `作品 #${pkgId}`
    )
      .replace(/\s+/g, ' ')
      .trim();

    const $imgs = $art.find('ul.photo-grid img.photo-grid__img');
    const firstImg = $imgs.first();
    const rawThumb = firstImg.attr('data-src') || firstImg.attr('src') || '';
    const thumbAbs = toAbsoluteUrl(rawThumb, 'https://www.eropuru.com');
    const validThumb = thumbAbs && isSafeHttpUrl(thumbAbs) ? thumbAbs : '';

    seenItems.add(pkgId);
    items.push({
      id: pkgId,
      title,
      thumbnail: validThumb,
      url: `https://www.eropuru.com/package/${encodeURIComponent(pkgId)}`,
      countText: $imgs.length > 0 ? `${$imgs.length}枚プレビュー` : undefined,
      label: '作品ギャラリー',
    });
  });

  let hasNext = false;
  let maxPage = currentPage;
  $('nav.pagenavi a').each((_i, el) => {
    const $a = $(el);
    const href = $a.attr('href') ?? '';
    const txt = $a.text().trim();
    if (txt.includes('次')) hasNext = true;
    const pm = href.match(/[?&]p=(\d+)/);
    if (pm) {
      const p = Number.parseInt(pm[1], 10);
      if (p > maxPage) maxPage = p;
      if (p > currentPage) hasNext = true;
    }
  });

  const pageTitle = (
    $('h1').first().text().trim() ||
    $('h2.section-title').first().text().trim() ||
    $('title').text().trim() ||
    'エロプル'
  )
    .replace(/\s*[-|]\s*エロ画像専門データベース.*$/i, '')
    .trim();

  return {
    pageTitle,
    collections,
    items,
    pagination: {
      currentPage,
      hasNext,
      hasPrev: currentPage > 1,
      totalPages: maxPage > currentPage ? maxPage : undefined,
    },
  };
}

export function parseEropuruDetailFromHtml(
  html: string,
  sourceUrl: string,
): MangaDetailResult {
  const $ = cheerio.load(html);
  const pageUrls: string[] = [];
  const seen = new Set<string>();

  $('ul.photo-grid img.photo-grid__img, main img').each((_i, el) => {
    const $img = $(el);
    const raw = $img.attr('data-src') || $img.attr('src') || '';
    if (!raw || raw.startsWith('data:')) return;
    const abs = toAbsoluteUrl(raw, 'https://www.eropuru.com');
    if (!abs || !isSafeHttpUrl(abs)) return;
    if (!/eropuru\.com\//i.test(abs)) return;
    if (abs.includes('-0ps.jpg')) return;
    if (!seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  });

  const title = (
    $('.dmm-box__title').first().text().trim() ||
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content')?.trim() ||
    'エロプル ギャラリー'
  )
    .replace(/\s+/g, ' ')
    .trim();

  const tags: string[] = [];
  $('a[href*="/tag/"], a[href*="/zyoyu/"], a[href*="/janru/"]').each((_i, el) => {
    const t = $(el).text().trim();
    if (t && !tags.includes(t) && tags.length < 12) tags.push(t);
  });

  return {
    title,
    url: sourceUrl,
    artist: tags[0],
    tags,
    pageUrls,
    referer: 'https://www.eropuru.com/',
  };
}
