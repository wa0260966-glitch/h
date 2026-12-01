// MIST Google Apps Script Backend (Code.gs)
// 全機能・全8サイト・Base64漫画変換・HLS/MP4プロキシ完全対応

const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const RECOMBEE_HOST = 'client-rapi-missav.recombee.com';
const RECOMBEE_DB = 'missav-default';
const RECOMBEE_PUBLIC_TOKEN =
  'Ikkg568nlM51RHvldlPvc2GzZPE9R4XGzaH9Qj4zK9npbbbTly1gj9K4mgRn0QlV';

const HITOMI_REFERER = 'https://hitomi.la/';
const HITOMI_LTN_BASE = 'https://ltn.gold-usergeneratedcontent.net';
const HITOMI_CATEGORY_NOZOMI = {
  index: 'index-japanese.nozomi',
  popular_today: 'popular/today-japanese.nozomi',
  popular_week: 'popular/week-japanese.nozomi',
  popular_month: 'popular/month-japanese.nozomi',
  doujinshi: 'type/doujinshi-japanese.nozomi',
  manga: 'type/manga-japanese.nozomi',
  artistcg: 'type/artistcg-japanese.nozomi',
};

const MISSAV_CURATED_GENRES = [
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

const GENRE_SLUG_TO_JP = {
  'big-tits': '巨乳',
  'big-breasts': '巨乳',
  creampie: '中出し',
  'married-woman': '人妻・主婦',
  'mature-woman': '熟女',
  'beautiful-girl': '美少女',
  solowork: '単体作品',
  slut: '痴女',
  slender: 'スレンダー',
  schoolgirl: '女子校生',
  ntr: '寝取り・寝取られ・NTR',
  cuckold: '寝取り・寝取られ・NTR',
  'titty-fuck': 'パイズリ',
  blowjob: 'フェラ',
  cosplay: 'コスプレ',
  ol: 'OL',
  'female-teacher': '女教師',
  nurse: '看護婦・ナース',
  drama: 'ドラマ',
  orgy: '乱交',
  '4k': '4K',
  pov: '主観',
  amateur: '素人',
  squirting: '潮吹き',
  'exclusive-distribution': '独占配信',
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('MIST')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// --- Response & URL Helpers ---
function gasJson(data, status) {
  return {
    status: status || 200,
    contentType: 'application/json; charset=utf-8',
    body: JSON.stringify(data),
  };
}

function getHeaderCI(headers, name) {
  if (!headers) return '';
  const target = name.toLowerCase();
  const keys = Object.keys(headers);
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === target) {
      const val = headers[keys[i]];
      return Array.isArray(val) ? String(val[0] || '') : String(val || '');
    }
  }
  return '';
}

function parseUrlParts(raw) {
  const m = String(raw || '').trim().match(/^(https?):\/\/([^/?#]+)(\/[^?#]*)?(\?[^#]*)?(?:#.*)?$/i);
  if (!m) throw new Error('無効なURL形式です');
  const protocol = m[1].toLowerCase() + ':';
  const host = m[2];
  const hostname = host.split(':')[0].toLowerCase();
  const pathname = m[3] || '/';
  const search = m[4] || '';
  return { protocol, host, hostname, origin: protocol + '//' + host, pathname, search, href: protocol + '//' + host + pathname + search };
}

function parseQueryString(qs) {
  const out = {};
  const clean = String(qs || '').replace(/^\?/, '');
  if (!clean) return out;
  const parts = clean.split('&');
  for (let i = 0; i < parts.length; i++) {
    const kv = parts[i].split('=');
    const k = decodeURIComponent((kv[0] || '').replace(/\+/g, ' '));
    const v = decodeURIComponent((kv.slice(1).join('=') || '').replace(/\+/g, ' '));
    if (k) out[k] = v;
  }
  return out;
}

function appendQueryParam(urlStr, key, val) {
  const sep = urlStr.indexOf('?') >= 0 ? '&' : '?';
  return urlStr + sep + encodeURIComponent(key) + '=' + encodeURIComponent(String(val));
}

function isSafeHttpUrl(raw) {
  try {
    const u = parseUrlParts(raw);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (e) {
    return false;
  }
}

function validateExternalUrl(raw, allowedHosts) {
  if (!raw || typeof raw !== 'string' || raw.length > 2048) {
    throw new Error('無効なURL形式です');
  }
  const u = parseUrlParts(raw.trim());
  const h = u.hostname;
  if (
    !h ||
    h === 'localhost' ||
    h.slice(-6) === '.local' ||
    h.slice(-9) === '.internal' ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h)
  ) {
    throw new Error('許可されていないホストです');
  }
  if (allowedHosts && !allowedHosts.some((a) => h === a || h.slice(-(a.length + 1)) === '.' + a)) {
    throw new Error('許可されていないホストです: ' + h);
  }
  return u;
}

function toAbs(raw, base) {
  if (!raw) return '';
  const r = String(raw).trim();
  if (/^https?:\/\//i.test(r)) return r;
  if (r.slice(0, 2) === '//') {
    const bp = parseUrlParts(base);
    return bp.protocol + r;
  }
  try {
    const bp = parseUrlParts(base);
    if (r[0] === '/') return bp.origin + r;
    const baseDir = bp.pathname.replace(/[^/]*$/, '');
    const combined = (baseDir + r).split('/');
    const stack = [];
    for (let i = 0; i < combined.length; i++) {
      if (combined[i] === '' || combined[i] === '.') {
        if (i === 0) stack.push('');
      } else if (combined[i] === '..') {
        if (stack.length > 1) stack.pop();
      } else {
        stack.push(combined[i]);
      }
    }
    return bp.origin + (stack.join('/') || '/');
  } catch (e) {
    return '';
  }
}

function sanitizeSlug(s) {
  const t = String(s || '').trim();
  if (!t || t.length > 200 || t.indexOf('..') >= 0 || t.indexOf('\\') >= 0 || /[\s<>"'`]/.test(t)) {
    throw new Error('無効なスラッグです');
  }
  return t;
}

function decodeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeHtml(String(html || '').replace(/<[^>]+>/g, ' '));
}

function getAttr(tag, name) {
  const re = new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i');
  const m = tag.match(re);
  return decodeHtml(m ? m[1] || m[2] || m[3] || '' : '');
}

function getMeta(html, key) {
  const re1 = new RegExp('<meta[^>]+(?:property|name)=["\']' + key + '["\'][^>]+content=["\']([^"\']*)["\']', 'i');
  const re2 = new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']' + key + '["\']', 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtml(m[1]) : '';
}

function safeFetch(url, opts) {
  const params = {
    method: (opts && opts.method) || 'get',
    headers: (opts && opts.headers) || {},
    muteHttpExceptions: true,
    followRedirects: true,
  };
  if (opts && opts.payload !== undefined) params.payload = opts.payload;
  if (opts && opts.contentType) params.contentType = opts.contentType;
  return UrlFetchApp.fetch(url, params);
}

function safeFetchAll(reqs) {
  if (!reqs || reqs.length === 0) return [];
  try {
    return UrlFetchApp.fetchAll(
      reqs.map((r) => ({
        url: r.url,
        method: r.method || 'get',
        headers: r.headers || {},
        muteHttpExceptions: true,
        followRedirects: true,
      })),
    );
  } catch (e) {
    return reqs.map((r) => {
      try {
        return safeFetch(r.url, r);
      } catch (err) {
        return null;
      }
    });
  }
}

function applyStreamHostHeaders(headers, rawUrl, explicitReferer) {
  try {
    if (explicitReferer) {
      const refUrl = parseUrlParts(explicitReferer);
      if (refUrl.protocol === 'http:' || refUrl.protocol === 'https:') {
        headers.Referer = refUrl.origin + '/';
        headers.Origin = refUrl.origin;
        return;
      }
    }
  } catch (e) {}
  try {
    const h = parseUrlParts(rawUrl).hostname;
    if (h.indexOf('surrit.com') >= 0 || h.indexOf('nineyu.com') >= 0 || h.indexOf('njavtv.com') >= 0) {
      headers.Referer = 'https://njavtv.com/';
      headers.Origin = 'https://njavtv.com';
    } else if (h.indexOf('missav') >= 0) {
      headers.Referer = 'https://missav.ws/';
      headers.Origin = 'https://missav.ws';
    } else if (
      h.indexOf('f4splay') >= 0 ||
      h.indexOf('f4stream') >= 0 ||
      h.indexOf('f4jav') >= 0 ||
      h.indexOf('.f4s.') >= 0 ||
      h.slice(-8) === '.f4s.top' ||
      h === 'f4s.top'
    ) {
      headers.Referer = 'https://f4jav.xyz/';
      headers.Origin = 'https://f4jav.xyz';
    } else if (h.indexOf('earnvid') >= 0 || h.indexOf('streamhg') >= 0) {
      headers.Referer = 'https://' + h + '/';
      headers.Origin = 'https://' + h;
    } else if (
      h.indexOf('sadie-shop') >= 0 ||
      h.indexOf('skylar-shop') >= 0 ||
      h.indexOf('wildfreespirit') >= 0 ||
      h.indexOf('deepfreespace') >= 0 ||
      h.indexOf('parker-shop') >= 0 ||
      h.indexOf('hannah-store') >= 0 ||
      h.indexOf('strongtrueheart') >= 0 ||
      /\/oo\d+\//i.test(rawUrl)
    ) {
      headers.Referer = 'https://sadie-shop.site/';
      headers.Origin = 'https://sadie-shop.site';
    }
  } catch (e) {}
}

function stripDisguisedPngHeader(bytes) {
  if (
    !bytes ||
    bytes.length < 400 ||
    (bytes[0] & 0xff) !== 0x89 ||
    (bytes[1] & 0xff) !== 0x50 ||
    (bytes[2] & 0xff) !== 0x4e ||
    (bytes[3] & 0xff) !== 0x47
  ) {
    return { bytes: bytes, stripped: false };
  }
  const limit = Math.min(bytes.length - 377, 2048);
  for (let i = 8; i <= limit; i++) {
    if ((bytes[i] & 0xff) === 0x47 && (bytes[i + 188] & 0xff) === 0x47 && (bytes[i + 376] & 0xff) === 0x47) {
      return { bytes: bytes.slice(i), stripped: true };
    }
  }
  return { bytes: bytes, stripped: false };
}

function fetchTargetPage(targetUrl, customHeaders, allowedHosts) {
  const validated = validateExternalUrl(targetUrl, allowedHosts);
  const solverUrl = getHeaderCI(customHeaders, 'x-flaresolverr-url') || '';
  const ua = getHeaderCI(customHeaders, 'x-custom-ua') || DEFAULT_UA;
  const cookie = getHeaderCI(customHeaders, 'x-custom-cookie') || '';

  if (solverUrl.trim()) {
    try {
      const sv = validateExternalUrl(solverUrl.trim());
      const r = safeFetch(sv.href, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ cmd: 'request.get', url: validated.href, maxTimeout: 35000 }),
      });
      if (r.getResponseCode() >= 200 && r.getResponseCode() < 300) {
        const d = JSON.parse(r.getContentText('UTF-8'));
        if (d.status === 'ok' && d.solution && d.solution.response) {
          return {
            ok: true,
            status: d.solution.status || 200,
            html: d.solution.response,
            finalUrl: d.solution.url || validated.href,
            cloudflareBlocked: false,
            viaFlareSolverr: true,
          };
        }
      }
    } catch (e) {
      return { ok: false, status: 502, html: '', finalUrl: validated.href, cloudflareBlocked: false, error: 'FlareSolverr Error: ' + e.message };
    }
  }

  const hdrs = {
    'User-Agent': ua,
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
  };
  if (cookie.trim()) hdrs.Cookie = cookie.trim();

  let res = safeFetch(validated.href, { headers: hdrs });
  let status = res.getResponseCode();
  let html = res.getContentText('UTF-8');
  if (status === 503 && html.indexOf('Just a moment') < 0) {
    Utilities.sleep(600);
    res = safeFetch(validated.href, { headers: hdrs });
    status = res.getResponseCode();
    html = res.getContentText('UTF-8');
  }

  const resHdrs = res.getHeaders();
  const cfMitigated = getHeaderCI(resHdrs, 'cf-mitigated') || '';
  const cfBlocked =
    cfMitigated === 'challenge' ||
    ((status === 403 || status === 503) &&
      (html.indexOf('Just a moment') >= 0 || html.indexOf('challenges.cloudflare.com') >= 0 || html.indexOf('_cf_chl_opt') >= 0));

  if (cfBlocked || status === 403) {
    return {
      ok: false,
      status: status,
      html: '',
      finalUrl: validated.href,
      cloudflareBlocked: true,
      viaFlareSolverr: false,
      error: validated.hostname + ' が Cloudflare 保護 (' + status + ') を返しました。',
    };
  }
  if (status < 200 || status >= 300) {
    return { ok: false, status: status, html: '', finalUrl: validated.href, cloudflareBlocked: false, viaFlareSolverr: false, error: 'HTTP ' + status };
  }
  return { ok: true, status: status, html: html, finalUrl: validated.href, cloudflareBlocked: false, viaFlareSolverr: false };
}

// --- Image Base64 Converters (Parallel via fetchAll) ---
function responseToBase64Image(res, maxBytes) {
  if (!res) return '';
  try {
    const code = res.getResponseCode();
    if (code < 200 || code >= 300) return '';
    const ct = (getHeaderCI(res.getHeaders(), 'content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
    if (!/^image\/(jpeg|jpg|png|webp|gif|avif)$/.test(ct)) return '';
    const bytes = res.getContent();
    if (!bytes || bytes.length === 0 || bytes.length > maxBytes) return '';
    return 'data:' + ct + ';base64,' + Utilities.base64Encode(bytes);
  } catch (e) {
    return '';
  }
}

function fetchImageAsBase64(imageUrl, referer, maxBytes) {
  if (!imageUrl || imageUrl.indexOf('data:image/') === 0) return imageUrl || '';
  try {
    const u = validateExternalUrl(imageUrl);
    const hdrs = {
      'User-Agent': DEFAULT_UA,
      Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    };
    if (referer) hdrs.Referer = referer;
    const res = safeFetch(u.href, { headers: hdrs });
    return responseToBase64Image(res, maxBytes || 6 * 1024 * 1024);
  } catch (e) {
    return '';
  }
}

function attachBase64Thumbnails(items, referer, limit) {
  const out = items.map((x) => Object.assign({}, x));
  const maxItems = Math.min(limit || 12, out.length);
  const reqs = [];
  const indices = [];
  for (let i = 0; i < maxItems; i++) {
    if (out[i].thumbnail && isSafeHttpUrl(out[i].thumbnail)) {
      const hdrs = { 'User-Agent': DEFAULT_UA, Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' };
      if (referer) hdrs.Referer = referer;
      reqs.push({ url: out[i].thumbnail, headers: hdrs });
      indices.push(i);
    }
  }
  const responses = safeFetchAll(reqs);
  for (let j = 0; j < responses.length; j++) {
    const b64 = responseToBase64Image(responses[j], 2 * 1024 * 1024);
    if (b64) out[indices[j]].thumbnail = b64;
  }
  return out;
}

function fetchImagesAsBase64Batch(urls, referer) {
  const validUrls = (urls || []).filter((u) => isSafeHttpUrl(u));
  const reqs = validUrls.map((u) => {
    const hdrs = { 'User-Agent': DEFAULT_UA, Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' };
    if (referer) hdrs.Referer = referer;
    return { url: u, headers: hdrs };
  });
  const responses = safeFetchAll(reqs);
  return validUrls.map((u, idx) => ({
    url: u,
    base64: responseToBase64Image(responses[idx], 6 * 1024 * 1024),
  }));
}

// --- Hitomi.la Resolver (gg.js + .nozomi Range + SHA-256 B-Tree + Base64) ---
function fetchHitomiGg() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('hitomi_gg_v1');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      parsed.casesSet = new Set(parsed.cases || []);
      return parsed;
    } catch (e) {}
  }
  const r = safeFetch(HITOMI_LTN_BASE + '/gg.js?_=' + Date.now(), {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER },
  });
  if (r.getResponseCode() < 200 || r.getResponseCode() >= 300) {
    throw new Error('Hitomi gg.js HTTP ' + r.getResponseCode());
  }
  const js = r.getContentText('UTF-8');
  const defM = js.match(/var\s+o\s*=\s*(\d+)/);
  const altM = js.match(/o\s*=\s*(\d+)\s*;\s*break/);
  const bM = js.match(/b:\s*['"]([^'"]+)['"]/);
  const cases = [];
  const caseRe = /case\s+(\d+)\s*:/g;
  let cm;
  while ((cm = caseRe.exec(js)) !== null) {
    cases.push(parseInt(cm[1], 10));
  }
  let b = (bM && bM[1] ? bM[1].trim() : '');
  if (b && b.slice(-1) !== '/') b += '/';
  const gg = {
    defaultO: defM ? parseInt(defM[1], 10) : 0,
    altO: altM ? parseInt(altM[1], 10) : 1,
    b: b,
    cases: cases,
  };
  try {
    cache.put('hitomi_gg_v1', JSON.stringify(gg), 300);
  } catch (e) {}
  gg.casesSet = new Set(cases);
  return gg;
}

function hitomiM(gg, g) {
  return gg.casesSet.has(g) ? gg.altO : gg.defaultO;
}

function hitomiS(hash) {
  const m = /(..)(.)$/.exec(hash);
  return m ? parseInt(m[2] + m[1], 16).toString(10) : '0';
}

function buildHitomiThumbUrl(hash, gg) {
  const m = /(..)(.)$/.exec(hash);
  if (!m || !hash || hash.length < 3) return '';
  const o = hitomiM(gg, parseInt(m[2] + m[1], 16));
  const sub = String.fromCharCode(97 + o) + 'tn';
  return 'https://' + sub + '.gold-usergeneratedcontent.net/webpbigtn/' + hash.slice(-1) + '/' + hash.slice(-3, -1) + '/' + hash + '.webp';
}

function buildHitomiPageUrl(file, gg) {
  const m = /(..)(.)$/.exec(file.hash);
  if (!m || !file.hash) return '';
  const o = hitomiM(gg, parseInt(m[2] + m[1], 16));
  const s = hitomiS(file.hash);
  const b = gg.b.slice(-1) === '/' ? gg.b : gg.b + '/';
  if (file.haswebp) return 'https://w' + (1 + o) + '.gold-usergeneratedcontent.net/' + b + s + '/' + file.hash + '.webp';
  if (file.hasavif) return 'https://a' + (1 + o) + '.gold-usergeneratedcontent.net/' + b + s + '/' + file.hash + '.avif';
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  return 'https://' + String.fromCharCode(97 + o) + 'a.gold-usergeneratedcontent.net/images/' + b + s + '/' + file.hash + '.' + ext;
}

function extractHitomiId(input) {
  const t = String(input || '').trim();
  if (/^\d{4,9}$/.test(t)) return parseInt(t, 10);
  const m =
    t.match(/hitomi\.la\/(?:doujinshi|manga|cg|gamecg|anime|imageset|reader)\/[^\s?#]*?-(\d{4,9})\.html/i) ||
    t.match(/hitomi\.la\/(?:galleries|reader)\/(\d{4,9})(?:\.html)?/i);
  return m && m[1] ? parseInt(m[1], 10) : null;
}

function readInt32BE(bytes, pos) {
  return ((bytes[pos] & 0xff) << 24) | ((bytes[pos + 1] & 0xff) << 16) | ((bytes[pos + 2] & 0xff) << 8) | (bytes[pos + 3] & 0xff);
}

function readUint64BE(bytes, pos) {
  const hi = (((bytes[pos] & 0xff) << 24) | ((bytes[pos + 1] & 0xff) << 16) | ((bytes[pos + 2] & 0xff) << 8) | (bytes[pos + 3] & 0xff)) >>> 0;
  const lo = (((bytes[pos + 4] & 0xff) << 24) | ((bytes[pos + 5] & 0xff) << 16) | ((bytes[pos + 6] & 0xff) << 8) | (bytes[pos + 7] & 0xff)) >>> 0;
  return hi * 4294967296 + lo;
}

function parseInt32BEArray(bytes) {
  const count = Math.floor(bytes.length / 4);
  const out = [];
  for (let i = 0; i < count; i++) out.push(readInt32BE(bytes, i * 4));
  return out;
}

function fetchHitomiIndexVersion() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('hitomi_ver_v1');
  if (cached) return cached;
  const r = safeFetch(HITOMI_LTN_BASE + '/galleriesindex/version', {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER },
  });
  if (r.getResponseCode() < 200 || r.getResponseCode() >= 300) {
    throw new Error('Hitomi version HTTP ' + r.getResponseCode());
  }
  const version = r.getContentText('UTF-8').trim();
  try {
    cache.put('hitomi_ver_v1', version, 300);
  } catch (e) {}
  return version;
}

function decodeHitomiNode(bytes) {
  if (!bytes || bytes.length < 8) return null;
  let pos = 0;
  const numKeys = readInt32BE(bytes, pos);
  pos += 4;
  if (numKeys < 0 || numKeys > 32) return null;
  const keys = [];
  for (let i = 0; i < numKeys; i++) {
    if (pos + 4 > bytes.length) return null;
    const keySize = readInt32BE(bytes, pos);
    pos += 4;
    if (keySize <= 0 || keySize > 64 || pos + keySize > bytes.length) return null;
    const keyArr = [];
    for (let k = 0; k < keySize; k++) keyArr.push(bytes[pos + k] & 0xff);
    keys.push(keyArr);
    pos += keySize;
  }
  if (pos + 4 > bytes.length) return null;
  const numDatas = readInt32BE(bytes, pos);
  pos += 4;
  if (numDatas < 0 || numDatas > 32) return null;
  const datas = [];
  for (let i = 0; i < numDatas; i++) {
    if (pos + 12 > bytes.length) return null;
    const offset = readUint64BE(bytes, pos);
    pos += 8;
    const length = readInt32BE(bytes, pos);
    pos += 4;
    datas.push({ offset: offset, length: length });
  }
  const subnodeAddresses = [];
  for (let i = 0; i < 17; i++) {
    if (pos + 8 > bytes.length) subnodeAddresses.push(0);
    else {
      subnodeAddresses.push(readUint64BE(bytes, pos));
      pos += 8;
    }
  }
  return { keys: keys, datas: datas, subnodeAddresses: subnodeAddresses };
}

function cmpUint8(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return a.length - b.length;
}

function lookupHitomiBTree(term, version) {
  const norm = term.trim().replace(/_/g, ' ').toLowerCase();
  if (!norm) return [];
  const rawDigest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, norm, Utilities.Charset.UTF_8);
  const targetKey = [rawDigest[0] & 0xff, rawDigest[1] & 0xff, rawDigest[2] & 0xff, rawDigest[3] & 0xff];
  const indexUrl = HITOMI_LTN_BASE + '/galleriesindex/galleries.' + version + '.index';
  const dataUrl = HITOMI_LTN_BASE + '/galleriesindex/galleries.' + version + '.data';
  let addr = 0;
  let matched = null;
  for (let depth = 0; depth < 12; depth++) {
    const r = safeFetch(indexUrl, {
      headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: 'bytes=' + addr + '-' + (addr + 463) },
    });
    if (r.getResponseCode() < 200 || r.getResponseCode() >= 300) break;
    const node = decodeHitomiNode(r.getContent());
    if (!node || node.keys.length === 0) break;
    let nextAddr = 0;
    let decided = false;
    for (let i = 0; i < node.keys.length; i++) {
      const c = cmpUint8(targetKey, node.keys[i]);
      if (c === 0) {
        matched = node.datas[i] || null;
        decided = true;
        break;
      }
      if (c < 0) {
        nextAddr = node.subnodeAddresses[i] || 0;
        decided = true;
        break;
      }
    }
    if (matched) break;
    if (!decided) nextAddr = node.subnodeAddresses[node.keys.length] || 0;
    if (!nextAddr) break;
    addr = nextAddr;
  }
  if (!matched || matched.length <= 4 || matched.length > 4 * 1024 * 1024) return [];
  const dr = safeFetch(dataUrl, {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: 'bytes=' + matched.offset + '-' + (matched.offset + matched.length - 1) },
  });
  if (dr.getResponseCode() < 200 || dr.getResponseCode() >= 300) return [];
  const dbuf = dr.getContent();
  if (dbuf.length < 4) return [];
  const count = Math.min(Math.max(0, readInt32BE(dbuf, 0)), Math.floor((dbuf.length - 4) / 4));
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(readInt32BE(dbuf, 4 + i * 4));
  return ids;
}

function lookupHitomiNamespace(token) {
  const idx = token.indexOf(':');
  if (idx <= 0) return null;
  const ns = token.slice(0, idx).toLowerCase();
  const val = token.slice(idx + 1).replace(/_/g, ' ').trim().toLowerCase();
  if (!val) return null;
  let p = '';
  if (ns === 'female' || ns === 'male') p = 'tag/' + encodeURIComponent(ns + ':' + val) + '-japanese.nozomi';
  else if (ns === 'tag') p = 'tag/' + encodeURIComponent(val) + '-japanese.nozomi';
  else if (['artist', 'series', 'group', 'character', 'type'].indexOf(ns) >= 0) p = ns + '/' + encodeURIComponent(val) + '-japanese.nozomi';
  else if (ns === 'language') p = 'index-' + encodeURIComponent(val) + '.nozomi';
  else return null;
  const r = safeFetch(HITOMI_LTN_BASE + '/' + p, {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: 'bytes=0-199999' },
  });
  if (r.getResponseCode() < 200 || r.getResponseCode() >= 300) return [];
  return parseInt32BEArray(r.getContent());
}

function fetchHitomiGalleryInfosBatch(ids) {
  const reqs = ids.map((id) => ({
    url: HITOMI_LTN_BASE + '/galleries/' + id + '.js',
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER },
  }));
  const responses = safeFetchAll(reqs);
  return responses.map((r) => {
    try {
      if (!r || r.getResponseCode() < 200 || r.getResponseCode() >= 300) return null;
      const text = r.getContentText('UTF-8').replace(/^\s*var\s+galleryinfo\s*=\s*/, '').trim();
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  });
}

function fetchHitomiGalleryInfo(id) {
  return fetchHitomiGalleryInfosBatch([id])[0];
}

function browseHitomi(category, q, page) {
  const perPage = 10;
  const gg = fetchHitomiGg();
  let pageIds = [];
  let totalCount;
  if (String(q || '').trim()) {
    const direct = extractHitomiId(q);
    let allIds = [];
    if (direct !== null) {
      allIds = [direct];
    } else {
      const tokens = String(q).trim().split(/\s+/).filter(Boolean).slice(0, 3);
      let ver = null;
      const sets = [];
      for (let t = 0; t < tokens.length; t++) {
        const nsIds = lookupHitomiNamespace(tokens[t]);
        if (nsIds !== null) {
          sets.push(nsIds);
        } else {
          if (!ver) ver = fetchHitomiIndexVersion();
          sets.push(lookupHitomiBTree(tokens[t], ver));
        }
      }
      if (sets.length > 0) {
        let common = new Set(sets[0]);
        for (let i = 1; i < sets.length; i++) {
          const nxt = new Set();
          for (let j = 0; j < sets[i].length; j++) {
            if (common.has(sets[i][j])) nxt.add(sets[i][j]);
          }
          common = nxt;
        }
        allIds = Array.from(common).sort((a, b) => b - a);
      }
    }
    totalCount = allIds.length;
    pageIds = allIds.slice((page - 1) * perPage, page * perPage);
  } else {
    const np = HITOMI_CATEGORY_NOZOMI[category] || HITOMI_CATEGORY_NOZOMI.index;
    const start = (page - 1) * perPage * 4;
    const end = page * perPage * 4 - 1;
    const r = safeFetch(HITOMI_LTN_BASE + '/' + np, {
      headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: 'bytes=' + start + '-' + end },
    });
    if (r.getResponseCode() >= 200 && r.getResponseCode() < 300) {
      pageIds = parseInt32BEArray(r.getContent());
      const cr = getHeaderCI(r.getHeaders(), 'content-range') || '';
      const crm = cr.match(/\/(\d+)\s*$/);
      if (crm) totalCount = Math.floor(parseInt(crm[1], 10) / 4);
    }
  }

  const infos = fetchHitomiGalleryInfosBatch(pageIds);
  const items = [];
  for (let i = 0; i < pageIds.length; i++) {
    const id = pageIds[i];
    const info = infos[i];
    if (!info) continue;
    const firstFile = info.files && info.files[0];
    const artist = (info.artists || []).map((a) => a.artist).filter(Boolean).join(', ');
    const pageCount = (info.files && info.files.length) || 0;
    items.push({
      id: String(id),
      title: String(info.japanese_title || info.title || 'Gallery #' + id).trim(),
      thumbnail: firstFile ? buildHitomiThumbUrl(firstFile.hash, gg) : '',
      url: 'https://hitomi.la/reader/' + id + '.html',
      date: info.date ? info.date.slice(0, 10) : undefined,
      likes: pageCount > 0 ? pageCount + 'P' : undefined,
      label: artist || (info.type ? info.type.toUpperCase() : undefined),
    });
  }
  const totalPages = typeof totalCount === 'number' ? Math.max(1, Math.ceil(totalCount / perPage)) : undefined;
  const hasNext = typeof totalPages === 'number' ? page < totalPages : pageIds.length >= perPage;
  return { items: items, pagination: { currentPage: page, hasPrev: page > 1, hasNext: hasNext, totalPages: totalPages } };
}

// --- MissAV Recombee + javgg.net Resolver ---
function signRecombeePath(path) {
  const ts = Math.floor(Date.now() / 1000);
  const sep = path.indexOf('?') >= 0 ? '&' : '?';
  const unsigned = '/' + RECOMBEE_DB + path + sep + 'frontend_timestamp=' + ts;
  const sigBytes = Utilities.computeHmacSignature(
    Utilities.MacAlgorithm.HMAC_SHA_1,
    unsigned,
    RECOMBEE_PUBLIC_TOKEN,
  );
  let sigHex = '';
  for (let i = 0; i < sigBytes.length; i++) {
    sigHex += ('0' + (sigBytes[i] & 0xff).toString(16)).slice(-2);
  }
  return unsigned + '&frontend_sign=' + sigHex;
}

function postRecombee(path, body) {
  const signedPath = signRecombeePath(path);
  const url = 'https://' + RECOMBEE_HOST + signedPath;
  const res = safeFetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Accept: 'application/json',
      Origin: 'https://missav.ws',
      Referer: 'https://missav.ws/',
      'User-Agent': DEFAULT_UA,
    },
    payload: JSON.stringify(body),
  });
  const code = res.getResponseCode();
  if (code < 200 || code >= 300) return { ok: false, status: code, recomms: [] };
  const data = JSON.parse(res.getContentText('UTF-8'));
  return { ok: true, status: code, recomms: Array.isArray(data.recomms) ? data.recomms : [] };
}

function stripSlugModifiers(slug) {
  return String(slug || '')
    .trim()
    .replace(/-(uncensored-leak|chinese-subtitle|english-subtitle|reduce-mosaic)(?:-aaa\d+)?$/i, '')
    .replace(/-aaa\d+$/i, '');
}

function formatDurationSeconds(sec) {
  if (!sec || !Number.isFinite(sec) || sec <= 0) return '';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return h + ':' + ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2);
  return m + ':' + ('0' + s).slice(-2);
}

function extractVideoCode(raw) {
  const clean = stripSlugModifiers(String(raw || '').split('/').pop() || raw);
  const fc2 = clean.match(/^(fc2-ppv-\d+)/i);
  if (fc2) return fc2[1].toUpperCase();
  const code = clean.match(/^([a-zA-Z0-9]+-\d+)/);
  if (code) return code[1].toUpperCase();
  return clean.toUpperCase();
}

function mapRecombeeItemToCard(item) {
  const v = item.values || {};
  const id = item.id;
  const code = extractVideoCode(id);
  const title = String(v.title || v.title_ja || v.title_en || code).trim();
  const badge = v.is_uncensored_leak
    ? '無修正'
    : v.has_chinese_subtitle
      ? '中文字幕'
      : v.has_english_subtitle
        ? '英語字幕'
        : undefined;
  return {
    slug: id,
    code: code,
    title: title,
    thumbnail: 'https://d.surrit.com/' + encodeURIComponent(id) + '/cover-t.jpg',
    duration: formatDurationSeconds(v.duration),
    url: 'https://missav.ws/ja/' + encodeURIComponent(id),
    badge: badge,
  };
}

function browseMissavViaRecombee(opts) {
  const mode = opts.mode || 'genres';
  const slug = opts.slug || '';
  const q = opts.q || '';
  const page = Math.max(1, opts.page || 1);
  const sort = opts.sort || '';
  const perPage = 24;
  const offset = (page - 1) * perPage;
  const reqCount = Math.min(100, offset + perPage);

  if (mode === 'search' && String(q).trim()) {
    const res = postRecombee('/search/users/anon_mist_search/items/', {
      searchQuery: String(q).trim(),
      count: reqCount,
      cascadeCreate: true,
      returnProperties: true,
    });
    const sliced = res.recomms.slice(offset, offset + perPage);
    return {
      genres: MISSAV_CURATED_GENRES,
      videos: sliced.map(mapRecombeeItemToCard),
      pagination: { currentPage: page, hasNext: res.recomms.length >= reqCount && page < 4, hasPrev: page > 1 },
    };
  }

  let filterExpr;
  if (mode === 'genre' && String(slug).trim()) {
    const raw = decodeURIComponent(String(slug).trim());
    const jp = GENRE_SLUG_TO_JP[raw.toLowerCase()] || raw;
    filterExpr = '"' + jp.replace(/"/g, '\\"') + '" in \'genres\'';
  }

  let boosterExpr;
  if (sort === 'released_at') {
    boosterExpr = "if 'released_at' > " + (Math.floor(Date.now() / 1000) - 86400 * 90) + ' then 2.0 else 1.0';
  }

  const userKey = ('mist_' + mode + '_' + (slug || 'all') + '_' + (sort || 'def') + '_p' + page)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);
  const body = { count: perPage, cascadeCreate: true, returnProperties: true };
  if (filterExpr) body.filter = filterExpr;
  if (boosterExpr) body.booster = boosterExpr;

  const res = postRecombee('/recomms/users/' + encodeURIComponent(userKey) + '/items/', body);
  return {
    genres: MISSAV_CURATED_GENRES,
    videos: res.recomms.map(mapRecombeeItemToCard),
    pagination: { currentPage: page, hasNext: res.recomms.length >= 12, hasPrev: page > 1 },
  };
}

function lookupMissavMetaViaRecombee(slugOrCode) {
  const cleanCode = extractVideoCode(slugOrCode);
  const res = postRecombee('/search/users/anon_mist_meta/items/', {
    searchQuery: cleanCode,
    count: 6,
    cascadeCreate: true,
    returnProperties: true,
  });
  if (!res.ok || !res.recomms.length) return null;
  const targetLower = String(slugOrCode || '').toLowerCase();
  const codeLower = cleanCode.toLowerCase();
  const match =
    res.recomms.find((x) => x.id.toLowerCase() === targetLower) ||
    res.recomms.find((x) => x.id.toLowerCase() === codeLower) ||
    res.recomms.find((x) => x.id.toLowerCase().indexOf(codeLower) === 0) ||
    res.recomms[0];
  const v = match.values || {};
  return {
    title: String(v.title || v.title_ja || v.title_en || cleanCode).trim(),
    poster: 'https://d.surrit.com/' + encodeURIComponent(match.id) + '/cover-n.jpg',
    duration: formatDurationSeconds(v.duration),
    releaseDate: v.released_at ? new Date(v.released_at * 1000).toISOString().slice(0, 10) : '',
    actresses: Array.isArray(v.actresses) ? v.actresses : [],
    genres: (v.genres || []).map((g) => ({
      slug: g,
      name: g,
      url: 'https://missav.ws/ja/genres/' + encodeURIComponent(g),
    })),
    maker: String((v.markers && v.markers[0]) || (v.labels && v.labels[0]) || '').trim(),
  };
}

// --- Site Parsers ---
function unpackDeanEdwards(packedCode) {
  const results = [];
  const re =
    /eval\(function\(p,a,c,k,e,d\)\{[\s\S]*?\}\((['"])((?:\\.|(?!\1)[\s\S])*?)\1\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(['"])((?:\\.|(?!\5)[\s\S])*?)\5\.split\((['"])\|\7\)/g;
  const unescapeStr = (raw) =>
    raw.replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c === 'r' ? '\r' : c === 't' ? '\t' : c));
  let m;
  while ((m = re.exec(packedCode)) !== null) {
    try {
      const payload = unescapeStr(m[2]);
      const radix = parseInt(m[3], 10);
      const count = parseInt(m[4], 10);
      const dict = unescapeStr(m[6]).split('|');
      if (radix < 2 || radix > 62) continue;
      const enc = (n) =>
        (n < radix ? '' : enc(Math.floor(n / radix))) +
        (n % radix > 35 ? String.fromCharCode((n % radix) + 29) : (n % radix).toString(36));
      const map = {};
      for (let i = count - 1; i >= 0; i--) if (dict[i]) map[enc(i)] = dict[i];
      results.push(payload.replace(/\b[0-9a-zA-Z]+\b/g, (t) => (Object.prototype.hasOwnProperty.call(map, t) ? map[t] : t)));
    } catch (e) {}
  }
  return results;
}

function parseJavggGenres(html) {
  const map = new Map();
  const re = /<a[^>]+href=["'](https?:\/\/[^"']*\/genre\/([^"'/]+)\/?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const slug = decodeURIComponent(m[2]);
    const raw = stripTags(m[3]);
    if (!slug || !raw) continue;
    const cm = raw.match(/^(.+?)\s*\(([\d,]+)\)$/);
    const rawName = cm ? cm[1].trim() : raw;
    const jp = GENRE_SLUG_TO_JP[slug.toLowerCase()];
    if (!map.has(slug)) {
      map.set(slug, {
        slug: slug,
        name: jp ? jp + ' (' + rawName + ')' : rawName,
        count: cm ? cm[2] : undefined,
        url: 'https://javgg.net/genre/' + encodeURIComponent(slug) + '/',
      });
    }
  }
  return Array.from(map.values());
}

function parseJavggList(html, currentPage) {
  const page = currentPage || 1;
  const videos = [];
  const seen = new Set();
  const blockRe = /<article\b[\s\S]*?<\/article>/gi;
  let m;
  while ((m = blockRe.exec(html)) !== null) {
    const block = m[0];
    const lm = block.match(/href=["'](https?:\/\/javgg\.net\/jav\/([^"'/?#]+)\/?)["']/i);
    if (!lm) continue;
    const slug = lm[2];
    if (seen.has(slug)) continue;
    seen.add(slug);

    const imgM = block.match(/<img\b[^>]+>/i);
    let thumb = '';
    let alt = '';
    if (imgM) {
      thumb = toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'data-lazy-src') || getAttr(imgM[0], 'src'), 'https://javgg.net');
      alt = getAttr(imgM[0], 'alt');
    }
    const titleM = block.match(/<h3[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i) || block.match(/class=["'][^"']*title[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
    const title = (titleM ? stripTags(titleM[1]) : alt) || slug.toUpperCase();
    const spanM = block.match(/<div class=["']data[^"']*["'][^>]*>[\s\S]*?<span>([\s\S]*?)<\/span>/i);
    const badge = spanM ? stripTags(spanM[1]) : undefined;

    videos.push({
      slug: slug,
      code: extractVideoCode(slug),
      title: title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: '',
      url: 'https://javgg.net/jav/' + encodeURIComponent(slug) + '/',
      badge: badge || undefined,
    });
  }

  let hasNext = /rel=["']next["']/i.test(html) || /class=["'][^"']*pagination[\s\S]*?»/i.test(html);
  let maxPage = page;
  const pageRe = /\/page\/(\d+)/g;
  while ((m = pageRe.exec(html)) !== null) {
    const p = parseInt(m[1], 10);
    if (p > maxPage) maxPage = p;
    if (p > page) hasNext = true;
  }

  return {
    videos: videos,
    pagination: {
      currentPage: page,
      hasNext: hasNext,
      hasPrev: page > 1,
      totalPages: maxPage > page ? maxPage : undefined,
    },
  };
}

function resolveStreamsFromEmbedUrl(embedUrl) {
  const streams = [];
  if (!isSafeHttpUrl(embedUrl)) return streams;
  const lower = embedUrl.toLowerCase();

  try {
    if (lower.indexOf('f4jav.xyz') >= 0 || lower.indexOf('f4stream.com') >= 0) {
      const pageRes = safeFetch(embedUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://javgg.net/' } });
      if (pageRes.getResponseCode() < 200 || pageRes.getResponseCode() >= 300) return streams;
      const html = pageRes.getContentText('UTF-8');
      const apiMatch = html.match(/data-api=["']([^"']+)["']/i);
      if (apiMatch) {
        const origin = parseUrlParts(embedUrl).origin;
        let apiUrl = toAbs(apiMatch[1], origin);
        apiUrl = appendQueryParam(apiUrl, 'ab', '0');
        apiUrl = appendQueryParam(apiUrl, 'ad', '1');
        apiUrl = appendQueryParam(apiUrl, 'sb', '1');
        apiUrl = appendQueryParam(apiUrl, 'n', '1');
        apiUrl = appendQueryParam(apiUrl, 'r', 'https://javgg.net/');
        const playRes = safeFetch(apiUrl, {
          headers: { 'User-Agent': DEFAULT_UA, Accept: 'application/json', Referer: embedUrl, Origin: origin },
        });
        if (playRes.getResponseCode() >= 200 && playRes.getResponseCode() < 300) {
          const data = JSON.parse(playRes.getContentText('UTF-8'));
          if (data.src && isSafeHttpUrl(data.src)) {
            streams.push({
              label: '自動 (HD Multi-Bitrate HLS)',
              quality: 'auto',
              url: data.src,
              type: data.type === 'file' ? 'mp4' : 'hls',
              sourceType: 'master',
            });
          }
        }
      }
      return streams;
    }

    const er = safeFetch(embedUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://javgg.net/' } });
    if (er.getResponseCode() < 200 || er.getResponseCode() >= 300) return streams;
    const html = er.getContentText('UTF-8');
    const origin = parseUrlParts(embedUrl).origin;
    const corpus = [html].concat(unpackDeanEdwards(html)).join('\n');

    const hls4 = corpus.match(/["']hls4["']\s*:\s*["']([^"']+\.m3u8[^"']*)["']/i);
    if (hls4) {
      const u = hls4[1][0] === '/' ? origin + hls4[1] : hls4[1];
      if (isSafeHttpUrl(u)) {
        streams.push({ label: '自動 (Earnvid HLS)', quality: 'auto', url: u, type: 'hls', sourceType: 'master' });
      }
    }
    const hls2 = corpus.match(/["']hls2["']\s*:\s*["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/i);
    if (hls2 && isSafeHttpUrl(hls2[1])) {
      streams.push({ label: 'バックアップ (CDN HLS)', quality: 'backup', url: hls2[1], type: 'hls', sourceType: 'master' });
    }
    const rawM3 = corpus.match(/https?:\/\/[^\s"'<>\\]+\.m3u8(?:\?[^\s"'<>\\]*)?/gi) || [];
    for (let i = 0; i < rawM3.length; i++) {
      const clean = rawM3[i].replace(/\\\//g, '/');
      if (isSafeHttpUrl(clean) && !streams.some((s) => s.url === clean)) {
        streams.push({ label: 'HLS Stream', quality: 'auto', url: clean, type: 'hls', sourceType: 'master' });
      }
    }
  } catch (e) {}
  return streams;
}

function resolveStreamsViaJavgg(slugOrUrl) {
  const cleanCode = extractVideoCode(slugOrUrl);
  const candidates = [];
  let directGuess = '';
  if (String(slugOrUrl).indexOf('https://javgg.net/') === 0) {
    candidates.push(slugOrUrl);
  } else {
    const slugPart = String(slugOrUrl || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/(?:ja|en|cn)\//, '').replace(/^\/+|\/+$/g, '');
    if (slugPart && slugPart.indexOf('/') < 0) {
      const candidate = 'https://javgg.net/jav/' + encodeURIComponent(slugPart) + '/';
      const hasMissavSuffix = /-(uncensored-leak|chinese-subtitle|english-subtitle)(?:-aaa\d+)?$/i.test(slugPart);
      if (!hasMissavSuffix) candidates.push(candidate);
      else directGuess = candidate;
    }
  }

  try {
    const sr = safeFetch('https://javgg.net/?s=' + encodeURIComponent(cleanCode), { headers: { 'User-Agent': DEFAULT_UA } });
    if (sr.getResponseCode() >= 200 && sr.getResponseCode() < 300) {
      const parsed = parseJavggList(sr.getContentText('UTF-8'), 1);
      const codeLower = cleanCode.toLowerCase();
      parsed.videos.sort((a, b) => (a.code.toLowerCase() === codeLower ? 0 : 1) - (b.code.toLowerCase() === codeLower ? 0 : 1));
      for (let i = 0; i < Math.min(3, parsed.videos.length); i++) {
        if (candidates.indexOf(parsed.videos[i].url) < 0) candidates.push(parsed.videos[i].url);
      }
    }
  } catch (e) {}
  if (directGuess && candidates.indexOf(directGuess) < 0) candidates.push(directGuess);

  for (let i = 0; i < Math.min(3, candidates.length); i++) {
    const pageUrl = candidates[i];
    try {
      const pr = safeFetch(pageUrl, { headers: { 'User-Agent': DEFAULT_UA } });
      if (pr.getResponseCode() < 200 || pr.getResponseCode() >= 300) continue;
      const html = pr.getContentText('UTF-8');
      if (html.indexOf('<iframe') < 0) continue;

      const iframes = [];
      const ifRe = /<iframe[^>]+src=["']([^"']+)["']/gi;
      let im;
      while ((im = ifRe.exec(html)) !== null) {
        const u = decodeHtml(im[1]);
        if (isSafeHttpUrl(u) && u.indexOf('google') < 0 && u.indexOf('ads') < 0) iframes.push(u);
      }

      iframes.sort(
        (a, b) =>
          (a.indexOf('f4jav.xyz') >= 0 ? 0 : a.indexOf('earnvid') >= 0 ? 1 : 2) -
          (b.indexOf('f4jav.xyz') >= 0 ? 0 : b.indexOf('earnvid') >= 0 ? 1 : 2),
      );

      const allStreams = [];
      for (let j = 0; j < Math.min(2, iframes.length); j++) {
        const list = resolveStreamsFromEmbedUrl(iframes[j]);
        for (let k = 0; k < list.length; k++) {
          if (!allStreams.some((x) => x.url === list[k].url)) allStreams.push(list[k]);
        }
      }

      if (allStreams.length > 0) {
        const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
        const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || cleanCode).replace(/\s*[-|]\s*JAVGG.*$/i, '').trim();
        const poster = getMeta(html, 'og:image');
        return {
          streams: allStreams,
          detailFromJavgg: { title: title, poster: isSafeHttpUrl(poster) ? poster : '', genres: parseJavggGenres(html).slice(0, 8), sourceUrl: pageUrl },
        };
      }
    } catch (e) {}
  }
  return { streams: [], detailFromJavgg: {} };
}

const NJAV_TO_123AV_GENRE = {
  'big-breasts': 'big-tits',
  'married-woman': 'married-womanhousewife',
  ntr: 'cuckold-cuckolded-ntr',
  cuckold: 'cuckold-cuckolded-ntr',
  'titty-fuck': 'paizuri',
  blowjob: 'e22f5b4c15',
  'exclusive-distribution': 'exclusive',
  threesome: 'threesome-foursome',
  '3p-4p': 'threesome-foursome',
  '巨乳': 'big-tits',
  '中出し': 'creampie',
  '人妻・主婦': 'married-womanhousewife',
  '単体作品': 'solowork',
  '美少女': 'beautiful-girl',
  '痴女': 'slut',
  'スレンダー': 'slender',
  '女子校生': 'schoolgirl',
  '素人': 'amateur',
  '熟女': 'mature-woman',
  '寝取り・寝取られ・NTR': 'cuckold-cuckolded-ntr',
  'パイズリ': 'paizuri',
  'フェラ': 'e22f5b4c15',
  'コスプレ': 'cosplay',
  '3P・4P': 'threesome-foursome',
  '潮吹き': 'squirting',
  '美乳': 'beautiful-breasts',
  'ドラマ': 'drama',
  '乱交': 'orgy',
  '独占配信': 'exclusive',
  '企画': 'planning',
  'お姉さん': 'older-sister',
  OL: 'ol',
  '女教師': 'female-teacher',
  '看護婦・ナース': 'nurse',
  '4K': '4k',
  '主観': 'pov',
};

const NJAV_SORT_TO_123AV = {
  released_at: 'release_date',
  today_views: 'today',
  weekly_views: 'week',
  monthly_views: 'month',
  views: 'views',
};

function resolve123avGenreSlug(slug) {
  const clean = decodeURIComponent(String(slug || '')).trim();
  return NJAV_TO_123AV_GENRE[clean] || NJAV_TO_123AV_GENRE[clean.toLowerCase()] || clean;
}

function resolve123avSort(sort) {
  const clean = String(sort || '').trim();
  return NJAV_SORT_TO_123AV[clean] || clean;
}

function normalizeTextNFKC(s) {
  const str = String(s || '');
  return typeof str.normalize === 'function' ? str.normalize('NFKC') : str;
}

function parse123avGenres(html) {
  const map = new Map();
  const re = /<a\b[^>]*href=["']([^"']*\/genres\/([^"'/?#]+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const slug = decodeURIComponent(m[2]);
    if (!slug || slug === 'genres' || slug === 'all') continue;
    const txt = normalizeTextNFKC(stripTags(m[3]));
    if (!txt || txt.length > 80) continue;
    const trailing = txt.match(/^(.+?)\s+([\d,]+)$/);
    const name = trailing ? trailing[1].trim() : txt;
    const count = trailing ? trailing[2] : undefined;
    if (!map.has(slug)) {
      map.set(slug, { slug: slug, name: name, count: count, url: 'https://123av.com/ja/genres/' + encodeURIComponent(slug) });
    }
  }
  return Array.from(map.values());
}

function parse123avList(html, currentPage) {
  const page = currentPage || 1;
  const videos = [];
  const seen = new Set();
  const blockRe = /<div\b[^>]*class=["'][^"']*\bcard\b[^"']*["'][^>]*>[\s\S]*?(?=<div\b[^>]*class=["'][^"']*\bcard\b|$)/gi;
  let m;
  while ((m = blockRe.exec(html)) !== null) {
    const block = m[0];
    const lm = block.match(/<a\b[^>]*href=["']([^"']*\/v\/([^"'/?#]+))["']/i);
    if (!lm) continue;
    const slug = lm[2];
    if (seen.has(slug)) continue;
    seen.add(slug);

    const imgM = block.match(/<img\b[^>]+>/i);
    let thumb = '';
    let alt = '';
    if (imgM) {
      thumb = toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src'), 'https://123av.com');
      alt = getAttr(imgM[0], 'alt');
    }
    const titleM = block.match(/class=["'][^"']*\bcard__link\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/i);
    const title = normalizeTextNFKC((titleM ? stripTags(titleM[1]) : '') || alt || slug.toUpperCase());
    const durM = block.match(/class=["'][^"']*\bcard__dur\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const duration = durM ? stripTags(durM[1]) : '';
    const badge = slug.indexOf('-uncensored-leaked') >= 0 ? '無修正リーク' : slug.indexOf('-uncensored') >= 0 ? '無修正' : undefined;

    videos.push({
      slug: slug,
      code: extractVideoCode(slug),
      title: title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: duration,
      url: 'https://123av.com/ja/v/' + encodeURIComponent(slug),
      badge: badge,
    });
  }

  let hasNext = /rel=["']next["']|aria-label=["']次へ["']/i.test(html);
  let maxPage = page;
  const pageRe = /[?&]page=(\d+)|\bmax=["'](\d+)["']/g;
  while ((m = pageRe.exec(html)) !== null) {
    const p = parseInt(m[1] || m[2], 10);
    if (Number.isFinite(p) && p > maxPage) maxPage = p;
    if (m[1] && p > page) hasNext = true;
  }

  return {
    videos: videos,
    pagination: { currentPage: page, hasNext: hasNext, hasPrev: page > 1, totalPages: maxPage > page ? maxPage : undefined },
  };
}

function parse123avEpisodes(html) {
  const m = html.match(/x-data=["']player\(JSON\.parse\((['"])([\s\S]*?)\1\)/i);
  if (!m) return [];
  try {
    const rawHtmlDecoded = m[2]
      .replace(/&quot;/g, '"')
      .replace(/&#0*39;/g, "'")
      .replace(/&amp;/g, '&');
    const jsUnescaped = rawHtmlDecoded.replace(/\\(u[0-9a-fA-F]{4}|\\|\/|'|")/g, function (full, esc) {
      if (esc === '\\') return '\\';
      if (esc === '/') return '/';
      if (esc === "'") return "'";
      if (esc === '"') return '"';
      if (esc.charAt(0) === 'u') return String.fromCharCode(parseInt(esc.slice(1), 16));
      return full;
    });
    const parsed = JSON.parse(jsUnescaped);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function parse123avDetail(html, sourceUrl) {
  const slugMatch = String(sourceUrl || '').match(/\/v\/([^/?#]+)/);
  const slug = slugMatch ? decodeURIComponent(slugMatch[1]) : 'stream';
  const code = extractVideoCode(slug);

  const h1 = html.match(/<h1[^>]*class=["'][^"']*watch__title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = normalizeTextNFKC(
    (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || code).replace(/\s*[—-]\s*123AV.*$/i, '').replace(/\s+/g, ' ').trim(),
  );

  let duration = '';
  let releaseDate = '';
  const actresses = [];
  let maker = '';
  const genres = [];

  const rowRe = /<div\b[^>]*class=["'][^"']*\bwatch__info-row\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi;
  let rm;
  while ((rm = rowRe.exec(html)) !== null) {
    const dtM = rm[1].match(/<dt[^>]*>([\s\S]*?)<\/dt>/i);
    const ddM = rm[1].match(/<dd[^>]*>([\s\S]*?)<\/dd>/i);
    if (!dtM || !ddM) continue;
    const dt = stripTags(dtM[1]);
    const ddHtml = ddM[1];
    if (dt === '発売日') {
      releaseDate = stripTags(ddHtml);
    } else if (dt === '再生時間') {
      duration = stripTags(ddHtml);
    } else if (dt === '出演者') {
      const aRe = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;
      let am;
      while ((am = aRe.exec(ddHtml)) !== null) {
        const name = stripTags(am[1]);
        if (name && actresses.indexOf(name) < 0) actresses.push(name);
      }
    } else if (dt === 'メーカー') {
      maker = normalizeTextNFKC(stripTags(ddHtml));
    } else if (dt === 'ジャンル') {
      const gRe = /<a\b[^>]*href=["']([^"']*\/genres\/([^"'/?#]+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let gm;
      while ((gm = gRe.exec(ddHtml)) !== null) {
        const gSlug = decodeURIComponent(gm[2]);
        const name = normalizeTextNFKC(stripTags(gm[3]));
        if (gSlug && name && !genres.some((g) => g.slug === gSlug)) {
          genres.push({ slug: gSlug, name: name, url: 'https://123av.com/ja/genres/' + encodeURIComponent(gSlug) });
        }
      }
    }
  }

  const descM = html.match(/class=["'][^"']*\bwatch__desc-text\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  const description = descM ? stripTags(descM[1]) : '';
  const episodes = parse123avEpisodes(html);
  let poster = '';
  const streams = [];

  for (let i = 0; i < Math.min(4, episodes.length); i++) {
    const ep = episodes[i];
    const embedUrl = (ep && ep.url ? String(ep.url) : '').trim();
    if (!isSafeHttpUrl(embedUrl)) continue;
    try {
      const parsedEmbed = parseUrlParts(embedUrl);
      const qs = parseQueryString(parsedEmbed.search);
      if (!poster && qs.poster && isSafeHttpUrl(qs.poster)) {
        poster = qs.poster;
      }
      const hashMatch = parsedEmbed.pathname.match(/\/e\/([a-z0-9_]+)/i);
      if (!hashMatch) continue;
      qs.id = hashMatch[1];
      const qsStr = Object.keys(qs)
        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(qs[k]))
        .join('&');
      const streamApi = parsedEmbed.origin + '/stream' + (qsStr ? '?' + qsStr : '');

      const streamRes = safeFetch(streamApi, {
        headers: { 'User-Agent': DEFAULT_UA, Accept: 'application/json', Referer: embedUrl },
      });
      if (streamRes.getResponseCode() < 200 || streamRes.getResponseCode() >= 300) continue;
      const payload = JSON.parse(streamRes.getContentText('UTF-8'));
      const mediaUrl = payload && payload.media && payload.media.stream ? String(payload.media.stream).trim() : '';
      if (mediaUrl && isSafeHttpUrl(mediaUrl) && !streams.some((s) => s.url === mediaUrl)) {
        streams.push({
          label: episodes.length > 1 ? 'Part ' + (ep.name || i + 1) + ' (自動 HD HLS)' : '自動 (HD Multi-Bitrate HLS)',
          quality: 'auto',
          url: mediaUrl,
          type: /\.mp4(\?|$)/i.test(mediaUrl) ? 'mp4' : 'hls',
          sourceType: 'master',
          referer: parsedEmbed.origin + '/',
        });
      }
    } catch (e) {}
  }

  return {
    slug: slug,
    code: code,
    title: title || code,
    poster: poster,
    duration: duration,
    releaseDate: releaseDate,
    actresses: actresses,
    genres: genres,
    maker: maker,
    description: description,
    sourceUrl: sourceUrl,
    streams: streams,
  };
}

function resolveStreamsVia123av(slugOrUrl) {
  const cleanCode = extractVideoCode(slugOrUrl);
  const candidates = [];
  if (String(slugOrUrl).indexOf('https://123av.com/') === 0 || String(slugOrUrl).indexOf('https://www.123av.com/') === 0) {
    candidates.push(slugOrUrl);
  } else {
    const slugPart = String(slugOrUrl || '')
      .replace(/^https?:\/\/[^/]+/, '')
      .replace(/^\/(?:dm\d+\/)?(?:ja|en|cn)\//, '')
      .replace(/^v\//, '')
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    if (slugPart && slugPart.indexOf('/') < 0) {
      const normalized = slugPart.replace(/-uncensored-leak(?:-aaa\d+)?$/i, '-uncensored-leaked');
      candidates.push('https://123av.com/ja/v/' + encodeURIComponent(normalized));
      const codeSlug = cleanCode.toLowerCase();
      if (codeSlug && codeSlug !== normalized) {
        candidates.push('https://123av.com/ja/v/' + encodeURIComponent(codeSlug));
      }
    }
  }

  const tryCandidate = (pageUrl) => {
    try {
      const pr = safeFetch(pageUrl, {
        headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://123av.com/', 'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8' },
      });
      if (pr.getResponseCode() < 200 || pr.getResponseCode() >= 300) return null;
      const html = pr.getContentText('UTF-8');
      if (html.indexOf('player(') < 0) return null;
      const detail = parse123avDetail(html, pageUrl);
      return detail.streams.length > 0 ? detail : null;
    } catch (e) {
      return null;
    }
  };

  for (let i = 0; i < candidates.length; i++) {
    const detail = tryCandidate(candidates[i]);
    if (detail) return { streams: detail.streams, detailFrom123av: detail };
  }

  try {
    const sr = safeFetch('https://123av.com/ja/search?keyword=' + encodeURIComponent(cleanCode), {
      headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://123av.com/', 'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8' },
    });
    if (sr.getResponseCode() >= 200 && sr.getResponseCode() < 300) {
      const parsed = parse123avList(sr.getContentText('UTF-8'), 1);
      const codeLower = cleanCode.toLowerCase();
      parsed.videos.sort(
        (a, b) =>
          (a.slug.toLowerCase() === codeLower ? 0 : a.code.toLowerCase() === codeLower ? 1 : 2) -
          (b.slug.toLowerCase() === codeLower ? 0 : b.code.toLowerCase() === codeLower ? 1 : 2),
      );
      for (let i = 0; i < Math.min(2, parsed.videos.length); i++) {
        if (candidates.indexOf(parsed.videos[i].url) >= 0) continue;
        const detail = tryCandidate(parsed.videos[i].url);
        if (detail) return { streams: detail.streams, detailFrom123av: detail };
      }
    }
  } catch (e) {}

  return { streams: [], detailFrom123av: {} };
}

function parseNjavGenres(html, base) {
  const bUrl = base || 'https://njavtv.com';
  const map = new Map();
  const re = /<a\b[^>]*href=["']([^"']*\/genres\/([^"'/?#]+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const slug = decodeURIComponent(m[2]);
    const txt = stripTags(m[3]);
    if (!slug || slug === 'genres' || !txt || txt.length > 80) continue;
    const cm = txt.match(/^([\d,]+)\s*(?:ビデオ|videos?|本)?$/i);
    if (cm) {
      const ex = map.get(slug);
      if (ex) ex.count = cm[1];
      continue;
    }
    const trailing = txt.match(/^(.+?)\s+([\d,]+)$/);
    const name = trailing ? trailing[1].trim() : txt;
    const count = trailing ? trailing[2] : undefined;
    if (!map.has(slug)) {
      map.set(slug, { slug: slug, name: name, count: count, url: toAbs(m[1], bUrl) });
    }
  }
  return Array.from(map.values());
}

function parseNjavVideos(html, currentPage, base) {
  const page = currentPage || 1;
  const bUrl = base || 'https://njavtv.com';
  const videos = [];
  const seen = new Set();
  const reserved = new Set(['genres', 'search', 'actresses', 'makers', 'labels', 'series', 'release', 'new', 'popular', 'today-hot', 'weekly-hot', 'monthly-hot', 'uncensored-leak', 'fc2', 'login', 'register', 'saved', 'history', 'dmca', 'contact', 'ja', 'en', 'cn']);

  const blockRe = /<div\b[^>]*class=["'][^"']*\bthumbnail\b[^"']*["'][^>]*>[\s\S]*?(?=<div\b[^>]*class=["'][^"']*\bthumbnail\b|$)/gi;
  let m;
  while ((m = blockRe.exec(html)) !== null) {
    const block = m[0];
    const linkM = block.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
    if (!linkM) continue;
    const href = decodeHtml(linkM[1]);
    const um = href.match(/^(?:https?:\/\/[^/]+)?\/(?:dm\d+\/)?(?:ja|en|cn)?\/?([a-zA-Z0-9][a-zA-Z0-9_-]{2,80})(?:\?.*)?$/);
    if (!um) continue;
    const slug = um[1];
    if (reserved.has(slug.toLowerCase()) || seen.has(slug)) continue;

    const imgM = block.match(/<img\b[^>]+>/i);
    let thumb = '';
    let alt = '';
    if (imgM) {
      thumb = toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'data-original') || getAttr(imgM[0], 'src'), bUrl);
      alt = getAttr(imgM[0], 'alt');
    }
    const titleLinkM = block.match(/<a\b[^>]*class=["'][^"']*text-secondary[^"']*["'][^>]*>([\s\S]*?)<\/a>/i);
    const title = (titleLinkM ? stripTags(titleLinkM[1]) : '') || alt || slug.toUpperCase();
    const durM = stripTags(block).match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);

    seen.add(slug);
    videos.push({
      slug: slug,
      code: extractVideoCode(slug),
      title: title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: durM ? durM[1] : '',
      url: toAbs(href, bUrl),
    });
  }

  let hasNext = /rel=["']next["']/i.test(html);
  let maxPage = page;
  const pageRe = /[?&]page=(\d+)/g;
  while ((m = pageRe.exec(html)) !== null) {
    const p = parseInt(m[1], 10);
    if (p > maxPage) maxPage = p;
    if (p > page) hasNext = true;
  }

  return { videos: videos, pagination: { currentPage: page, hasNext: hasNext, hasPrev: page > 1, totalPages: maxPage > page ? maxPage : undefined } };
}

function extractStreamsFromHtml(html, sourceUrl) {
  const sUrl = sourceUrl || 'https://njavtv.com/';
  const corpus = [html].concat(unpackDeanEdwards(html)).join('\n');
  const streamMap = new Map();

  const rawM3u8 = /(https?:\/\/[^\s"'`<>\\]+\.m3u8(?:\?[^\s"'`<>\\]*)?)/gi;
  let m;
  while ((m = rawM3u8.exec(corpus)) !== null) {
    const u = m[1].replace(/\\\//g, '/');
    if (isSafeHttpUrl(u) && !streamMap.has(u)) {
      streamMap.set(u, {
        label: u.indexOf('playlist.m3u8') >= 0 || u.indexOf('master') >= 0 ? '自動 (Master Playlist)' : 'HLS Stream',
        quality: u.indexOf('1080') >= 0 ? '1080p' : u.indexOf('720') >= 0 ? '720p' : 'auto',
        url: u,
        type: 'hls',
        sourceType: u.indexOf('playlist.m3u8') >= 0 ? 'master' : 'direct',
      });
    }
  }

  const surritRe = /(?:surrit\.com|nineyu\.com)[\/\\'"]+([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;
  while ((m = surritRe.exec(corpus)) !== null) {
    const u = 'https://surrit.com/' + m[1] + '/playlist.m3u8';
    if (!streamMap.has(u)) {
      streamMap.set(u, { label: '自動 (Master Playlist)', quality: 'auto', url: u, type: 'hls', sourceType: 'master' });
    }
  }

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || 'Video').replace(/\s*-\s*njavtv.*$/i, '').trim();
  const poster = getMeta(html, 'og:image');
  const slugM = sUrl.match(/\/(?:dm\d+\/)?(?:ja|en|cn)\/([^/?#]+)/);
  const slug = slugM ? slugM[1] : 'stream';

  return {
    slug: slug,
    code: extractVideoCode(slug),
    title: title,
    poster: isSafeHttpUrl(poster) ? poster : '',
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: parseNjavGenres(html),
    maker: '',
    description: getMeta(html, 'description'),
    sourceUrl: sUrl,
    streams: Array.from(streamMap.values()),
  };
}

function parseTwrankList(html, currentPage) {
  const page = currentPage || 1;
  const videos = [];
  const seen = new Set();
  const re = /<a\b[^>]*href=["']([^"']*\/videos\/(\d+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const id = m[2];
    if (seen.has(id)) continue;
    const inner = m[3];
    const imgM = inner.match(/<img\b[^>]+>/i);
    let thumb = '';
    let alt = '';
    if (imgM) {
      thumb = toAbs(getAttr(imgM[0], 'data-orig') || getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src'), 'https://twrank.net');
      alt = getAttr(imgM[0], 'alt');
    }
    const txt = stripTags(inner);
    const title = (alt || txt || 'Twitter 動画 #' + id).slice(0, 140);
    const durM = txt.match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);
    seen.add(id);
    videos.push({
      slug: id,
      code: 'TW-' + id,
      title: title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: durM ? durM[1] : '',
      url: toAbs(m[1], 'https://twrank.net'),
      badge: '#' + (videos.length + 1),
    });
  }
  return { videos: videos, pagination: { currentPage: page, hasNext: videos.length >= 16, hasPrev: page > 1 } };
}

function parseTwrankDetail(html, sourceUrl) {
  const streams = [];
  const seen = new Set();
  const add = (u, label, q) => {
    const clean = String(u || '').replace(/&amp;/g, '&').trim();
    if (!isSafeHttpUrl(clean) || seen.has(clean)) return;
    seen.add(clean);
    streams.push({ label: label, quality: q, url: clean, type: clean.indexOf('.m3u8') >= 0 ? 'hls' : 'mp4', sourceType: 'direct' });
  };

  let m;
  const proxyRe = /https?:\/\/twrank\.net\/media\/video\?[^"'\s<>]+/gi;
  while ((m = proxyRe.exec(html)) !== null) {
    try {
      const qs = parseUrlParts(m[0].replace(/&amp;/g, '&')).search;
      const inner = parseQueryString(qs).url;
      if (inner) add(inner, 'Twitter MP4', 'auto');
    } catch (e) {}
  }
  const directRe = /(https?:\/\/video\.twimg\.com\/[^\s"'<>\\]+)/gi;
  while ((m = directRe.exec(html)) !== null) {
    add(m[1].replace(/\\\//g, '/'), 'Twitter MP4', 'auto');
  }

  const idM = sourceUrl.match(/\/videos\/(\d+)/);
  const id = idM ? idM[1] : 'twrank';
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || 'Twitter 動画 #' + id).replace(/\s*\|\s*twrank.*$/i, '').trim();
  return {
    slug: id,
    code: 'TW-' + id,
    title: title,
    poster: getMeta(html, 'og:image'),
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: [],
    maker: 'twrank.net',
    description: getMeta(html, 'description'),
    sourceUrl: sourceUrl,
    streams: streams,
  };
}

function parsePornhubList(html, currentPage) {
  const page = currentPage || 1;
  const videos = [];
  const seen = new Set();
  const cardRe = /<li\b[^>]*class=["'][^"']*pcVideoListItem[^"']*["'][^>]*>[\s\S]*?<\/li>/gi;
  let m;
  while ((m = cardRe.exec(html)) !== null) {
    const block = m[0];
    const lm = block.match(/<a\b[^>]*href=["']([^"']*\/view_video\.php\?viewkey=([a-zA-Z0-9]+)[^"']*)["'][^>]*>/i);
    if (!lm) continue;
    const vk = lm[2];
    if (seen.has(vk)) continue;
    const imgM = block.match(/<img\b[^>]+>/i);
    const thumb = imgM
      ? toAbs(getAttr(imgM[0], 'data-mediumthumb') || getAttr(imgM[0], 'data-thumb_url') || getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src'), 'https://jp.pornhub.com')
      : '';
    const titleM = block.match(/class=["']title["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
    const title = (titleM ? stripTags(titleM[1]) : getAttr(lm[0], 'title')) || vk;
    const durM = block.match(/class=["'][^"']*duration[^"']*["'][^>]*>([^<]+)</i);
    seen.add(vk);
    videos.push({
      slug: vk,
      code: 'PH-' + vk.slice(0, 8).toUpperCase(),
      title: title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: durM ? durM[1].trim() : '',
      url: toAbs(lm[1], 'https://jp.pornhub.com'),
    });
  }
  return { videos: videos, pagination: { currentPage: page, hasNext: videos.length >= 20, hasPrev: page > 1 } };
}

function parsePornhubDetail(html, sourceUrl) {
  const streamMap = new Map();
  let flashTitle = '';
  let flashPoster = '';
  const fvM = html.match(/var\s+flashvars_\d+\s*=\s*(\{[\s\S]*?\});/);
  if (fvM) {
    try {
      const data = JSON.parse(fvM[1]);
      flashTitle = data.video_title || '';
      flashPoster = data.image_url || '';
      const defs = data.mediaDefinitions || [];
      for (let i = 0; i < defs.length; i++) {
        const def = defs[i];
        const u = String(def.videoUrl || '').trim();
        if (!u || u.indexOf('/video/get_media') >= 0 || !isSafeHttpUrl(u)) continue;
        const fmt = String(def.format || '').toLowerCase();
        if (fmt !== 'hls' && fmt !== 'mp4' && u.indexOf('.m3u8') < 0) continue;
        const q = Array.isArray(def.quality) ? String(def.quality[0] || 'auto') : String(def.quality || 'auto');
        const qLabel = /^\d+$/.test(q) ? q + 'p' : q;
        streamMap.set(u, { label: qLabel + ' (' + (fmt === 'mp4' ? 'MP4' : 'HLS') + ')', quality: qLabel, url: u, type: fmt === 'mp4' ? 'mp4' : 'hls', sourceType: 'variant' });
      }
    } catch (e) {}
  }
  const streams = Array.from(streamMap.values()).sort((a, b) => {
    const score = (s) => (s.url.indexOf('ev-h.phncdn.com') >= 0 ? 10000 : 0) + (parseInt(s.quality.replace(/\D/g, ''), 10) || 0);
    return score(b) - score(a);
  });
  const vk = (sourceUrl.match(/viewkey=([a-zA-Z0-9]+)/) || [])[1] || 'pornhub';
  return {
    slug: vk,
    code: 'PH-' + vk.slice(0, 8).toUpperCase(),
    title: flashTitle || getMeta(html, 'og:title') || 'Pornhub Video',
    poster: flashPoster || getMeta(html, 'og:image'),
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: [],
    maker: 'Pornhub',
    description: getMeta(html, 'description'),
    sourceUrl: sourceUrl,
    streams: streams,
  };
}

function parseMomongaList(html, currentPage) {
  const page = currentPage || 1;
  const items = [];
  const seen = new Set();
  const re = /<a\b[^>]*href=["']([^"']*\/(?:fanzine|magazine)\/([^"'/?#]+)\/?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const id = m[2];
    if (seen.has(id)) continue;
    const inner = m[3];
    const imgM = inner.match(/<img\b[^>]+>/i);
    if (!imgM) continue;
    const thumb = toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'data-original') || getAttr(imgM[0], 'src'), 'https://momon-ga.com');
    const spanM = inner.match(/<span[^>]*>([\s\S]*?)<\/span>/i);
    const title = (spanM ? stripTags(spanM[1]) : getAttr(imgM[0], 'alt')) || id;
    seen.add(id);
    items.push({ id: id, title: title, thumbnail: isSafeHttpUrl(thumb) ? thumb : '', url: toAbs(m[1], 'https://momon-ga.com') });
  }
  return { items: items, pagination: { currentPage: page, hasNext: /rel=["']next["']|next page-numbers/i.test(html), hasPrev: page > 1 } };
}

function parseMomongaDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const re = /<img\b[^>]+>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'data-original') || getAttr(m[0], 'src');
    if (!raw || (raw.indexOf('galleries/') < 0 && raw.indexOf('momon-ga.me') < 0)) continue;
    const abs = toAbs(raw, 'https://momon-ga.com');
    if (abs && isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || '漫画').replace(/\s*\|\s*モモンガッ!!.*$/i, '').trim();
  return { title: title, url: sourceUrl, tags: [], pageUrls: pageUrls, referer: 'https://momon-ga.com/' };
}

function parsePashalismList(html, currentPage) {
  const page = currentPage || 1;
  const items = [];
  const seen = new Set();
  const artRe = /<article\b[\s\S]*?<\/article>/gi;
  let m;
  while ((m = artRe.exec(html)) !== null) {
    const block = m[0];
    const dhM = block.match(/data-href=["']([^"']+)["']/i);
    const tLinkM = block.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*title=["']([^"']*)["']/i);
    const rawUrl = dhM ? dhM[1] : tLinkM ? tLinkM[1] : '';
    const absUrl = toAbs(rawUrl, 'https://pashalism.com');
    if (!absUrl || !isSafeHttpUrl(absUrl) || seen.has(absUrl)) continue;
    const imgM = block.match(/<img\b[^>]+>/i);
    const rawThumb = imgM ? getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'data-lazy-src') || getAttr(imgM[0], 'src') : '';
    const thumb = rawThumb.indexOf('data:') === 0 ? '' : toAbs(rawThumb, 'https://pashalism.com');
    const title = (tLinkM ? decodeHtml(tLinkM[2]) : imgM ? getAttr(imgM[0], 'alt') : '') || '記事';
    seen.add(absUrl);
    items.push({ id: absUrl.split('/').filter(Boolean).pop() || 'ps-' + (items.length + 1), title: title, thumbnail: isSafeHttpUrl(thumb) ? thumb : '', url: absUrl });
  }
  return { items: items, pagination: { currentPage: page, hasNext: /next|page\/\d+/i.test(html), hasPrev: page > 1 } };
}

function parsePashalismDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const re = /<img\b[^>]+>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'data-lazy-src') || getAttr(m[0], 'data-original') || getAttr(m[0], 'src');
    if (!raw || raw.indexOf('data:') === 0) continue;
    const abs = toAbs(raw, 'https://pashalism.com');
    const lower = abs.toLowerCase();
    if (lower.indexOf('/wp-content/uploads/') < 0) continue;
    if (lower.indexOf('logopashari') >= 0 || lower.indexOf('freefont_logo') >= 0 || lower.indexOf('pasyaa-') >= 0 || /\/\d+-\d+\.png$/i.test(lower)) continue;
    if (isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || 'ぱしゃりずむ').replace(/\s*[-|]\s*エロ画像ぱしゃりずむ.*$/i, '').trim();
  return { title: title, url: sourceUrl, tags: [], pageUrls: pageUrls, referer: 'https://pashalism.com/' };
}

function parseEropuruPage(html, currentPage) {
  const page = currentPage || 1;
  const collections = [];
  const seenColl = new Set();
  const collRe = /<li\b[^>]*class=["'][^"']*collect-box__item[^"']*["'][^>]*>[\s\S]*?<\/li>/gi;
  let m;
  while ((m = collRe.exec(html)) !== null) {
    const b = m[0];
    const lm = b.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
    if (!lm) continue;
    const absUrl = toAbs(lm[1], 'https://www.eropuru.com');
    if (!absUrl || seenColl.has(absUrl)) continue;
    const imgM = b.match(/<img\b[^>]+>/i);
    const thumb = imgM ? toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src'), 'https://www.eropuru.com') : '';
    const nameM = b.match(/class=["'][^"']*collect-box__name[^"']*["'][^>]*>([\s\S]*?)<\//i);
    const cntM = b.match(/class=["'][^"']*collect-box__count[^"']*["'][^>]*>([\s\S]*?)<\//i);
    seenColl.add(absUrl);
    collections.push({
      id: lm[1],
      title: nameM ? stripTags(nameM[1]) : absUrl,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      url: absUrl,
      countText: cntM ? stripTags(cntM[1]) : undefined,
      isCollection: true,
    });
  }

  const items = [];
  const seenItems = new Set();
  const artRe = /<article\b[^>]*class=["'][^"']*dmm-box[^"']*["'][^>]*>[\s\S]*?<\/article>/gi;
  while ((m = artRe.exec(html)) !== null) {
    const b = m[0];
    const dm = b.match(/data-dmm-link=["']([^"']+)["']/i);
    if (!dm || seenItems.has(dm[1])) continue;
    const pkgId = dm[1];
    const tM = b.match(/class=["'][^"']*dmm-box__title[^"']*["'][^>]*>([\s\S]*?)<\//i);
    const imgM = b.match(/<img\b[^>]*class=["'][^"']*photo-grid__img[^"']*["'][^>]*>/i);
    const thumb = imgM ? toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src'), 'https://www.eropuru.com') : '';
    seenItems.add(pkgId);
    items.push({
      id: pkgId,
      title: tM ? stripTags(tM[1]) : '作品 #' + pkgId,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      url: 'https://www.eropuru.com/package/' + encodeURIComponent(pkgId),
      label: '作品ギャラリー',
    });
  }

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const pageTitle = (h1 ? stripTags(h1[1]) : 'エロプル').replace(/\s*[-|]\s*エロ画像専門データベース.*$/i, '').trim();
  return {
    pageTitle: pageTitle,
    collections: collections,
    items: items,
    pagination: { currentPage: page, hasNext: html.indexOf('次へ') >= 0 || /[?&]p=\d+/.test(html), hasPrev: page > 1 },
  };
}

function parseEropuruDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const re = /<img\b[^>]+>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'src');
    if (!raw || raw.indexOf('data:') === 0) continue;
    const abs = toAbs(raw, 'https://www.eropuru.com');
    if (!/eropuru\.com\//i.test(abs) || abs.indexOf('-0ps.jpg') >= 0) continue;
    if (isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }
  const tM = html.match(/class=["'][^"']*dmm-box__title[^"']*["'][^>]*>([\s\S]*?)<\//i) || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  return { title: tM ? stripTags(tM[1]) : 'エロプル ギャラリー', url: sourceUrl, tags: [], pageUrls: pageUrls, referer: 'https://www.eropuru.com/' };
}

function parseNukibooksList(html, currentPage) {
  const page = currentPage || 1;
  const items = [];
  const seen = new Set();
  const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = aRe.exec(html)) !== null) {
    const attrs = m[1];
    if (!/class=["'][^"']*\bgallery-item\b/i.test(attrs)) continue;
    const href = getAttr('<a' + attrs + '>', 'href');
    const absUrl = toAbs(href, 'https://nukibooks.com');
    if (!absUrl || !isSafeHttpUrl(absUrl)) continue;
    const idM = absUrl.match(/\/articles\/(\d+)/);
    const id = idM ? idM[1] : 'nuki-' + (items.length + 1);
    if (seen.has(id)) continue;

    const inner = m[2];
    const imgM = inner.match(/<img\b[^>]+>/i);
    const rawThumb = imgM ? getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src') : '';
    const thumb = toAbs(rawThumb, 'https://nukibooks.com');
    const ttlM = inner.match(/class=["'][^"']*gallery-item-ttl[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    const title = ((ttlM ? stripTags(ttlM[1]) : imgM ? getAttr(imgM[0], 'alt') : '') || ('作品 #' + id)).replace(/\s+/g, ' ').trim();

    seen.add(id);
    items.push({
      id: id,
      title: title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      url: absUrl,
      label: '#' + id,
    });
  }

  let hasNext = /<a\b[^>]*class=["'][^"']*\bnext\b/i.test(html);
  let maxPage = page;
  const pagRe = /[?&]page=(\d+)/gi;
  let pm;
  while ((pm = pagRe.exec(html)) !== null) {
    const p = parseInt(pm[1], 10);
    if (p > maxPage) maxPage = p;
    if (p > page) hasNext = true;
  }

  return {
    items: items,
    pagination: {
      currentPage: page,
      hasNext: hasNext,
      hasPrev: page > 1,
      totalPages: maxPage > page ? maxPage : undefined,
    },
  };
}

function parseNukibooksDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const listStart = html.indexOf('article-page-list');
  const scopeHtml = listStart >= 0 ? html.slice(listStart) : html;
  const endIdx = scopeHtml.indexOf('gallery-item');
  const pageSection = endIdx >= 0 ? scopeHtml.slice(0, endIdx) : scopeHtml;

  const imgRe = /<img\b[^>]+>/gi;
  let m;
  while ((m = imgRe.exec(pageSection)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'src');
    if (!raw || raw.indexOf('data:') === 0) continue;
    const abs = toAbs(raw, 'https://nukibooks.com');
    if (!abs || !isSafeHttpUrl(abs)) continue;
    const lower = abs.toLowerCase();
    if (lower.indexOf('nukibooks.png') >= 0 || lower.indexOf('/thumbnails/') >= 0) continue;
    if (!seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || 'NukiBooks')
    .replace(/\s*[-|]\s*NukiBooks.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  const artists = [];
  const artRe = /<a\b[^>]*href=["'][^"']*\/(?:artists|circles)\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = artRe.exec(html)) !== null) {
    const nameM = m[1].match(/<span\b[^>]*class=["'][^"']*\bname\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const name = stripTags(nameM ? nameM[1] : m[1]).trim();
    if (name && name !== 'N/A' && artists.indexOf(name) < 0) artists.push(name);
  }

  const tags = [];
  const tagRe = /<a\b[^>]*class=["'][^"']*\btag\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = tagRe.exec(html)) !== null) {
    const nameM = m[1].match(/<span\b[^>]*class=["'][^"']*\bname\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const t = stripTags(nameM ? nameM[1] : m[1]).trim();
    if (t && t !== 'N/A' && tags.indexOf(t) < 0 && tags.length < 24) tags.push(t);
  }

  return {
    title: title,
    url: sourceUrl,
    artist: artists.length > 0 ? artists.slice(0, 4).join(', ') : undefined,
    tags: tags,
    pageUrls: pageUrls,
    referer: 'https://nukibooks.com/',
  };
}

function rewriteM3u8Manifest(manifestText, baseUrl, explicitReferer) {
  const refSuffix = explicitReferer ? '&ref=' + encodeURIComponent(explicitReferer) : '';
  const toProxy = (rawRef, isAttr) => {
    try {
      const abs = toAbs(rawRef.trim(), baseUrl);
      if (!abs) return rawRef;
      const extHint = isAttr ? '' : abs.toLowerCase().indexOf('.m3u8') >= 0 ? '&ext=.m3u8' : '&ext=.ts';
      return '/api/hls-proxy?url=' + encodeURIComponent(abs) + extHint + refSuffix;
    } catch (e) {
      return rawRef;
    }
  };
  return manifestText
    .split(/\r?\n/)
    .map((line) => {
      const t = line.trim();
      if (!t) return line;
      if (t[0] === '#') {
        return line.replace(/URI="([^"]+)"/gi, (_, u) => 'URI="' + toProxy(u, true) + '"');
      }
      return toProxy(t, false);
    })
    .join('\n');
}

function parseHlsMasterVariants(manifestText, baseUrl) {
  const lines = manifestText.split(/\r?\n/);
  const variants = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (l.indexOf('#EXT-X-STREAM-INF:') !== 0) continue;
    const bw = parseInt((l.match(/BANDWIDTH=(\d+)/i) || [])[1] || '0', 10);
    const res = (l.match(/RESOLUTION=(\d+x\d+)/i) || [])[1] || '';
    let nextUri = '';
    for (let j = i + 1; j < lines.length; j++) {
      const c = lines[j].trim();
      if (c && c[0] !== '#') {
        nextUri = c;
        break;
      }
    }
    if (nextUri) {
      const height = res.indexOf('x') >= 0 ? res.split('x')[1] + 'p' : '';
      variants.push({
        label: height ? height + ' (' + res + ')' : bw > 0 ? Math.round(bw / 1000) + ' kbps' : 'Stream',
        resolution: res,
        bandwidth: bw,
        url: toAbs(nextUri, baseUrl),
      });
    }
  }
  return variants.sort((a, b) => b.bandwidth - a.bandwidth);
}

// --- RPC API Dispatcher called via google.script.run ---
function apiDispatch(method, pathAndQuery, bodyJson, customHeadersJson) {
  const reqMethod = String(method || 'GET').toUpperCase();
  const raw = String(pathAndQuery || '/');
  const qIdx = raw.indexOf('?');
  const path = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
  const qs = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
  const query = parseQueryString(qs);
  let customHeaders = {};
  try {
    customHeaders = customHeadersJson ? JSON.parse(customHeadersJson) : {};
  } catch (e) {}

  try {
    if (path === '/api/health') {
      return gasJson({ ok: true, runtime: 'google-apps-script', hasServerFlareSolverr: false });
    }

    // --- njavtv (with 123av.com + javgg.net + Recombee fallback) ---
    if (path === '/api/genres') {
      const res = fetchTargetPage('https://njavtv.com/ja/genres', customHeaders);
      if (res.ok) return gasJson({ ok: true, genres: parseNjavGenres(res.html) });
      const avRes = fetchTargetPage('https://123av.com/ja/genres', customHeaders, ['123av.com', 'www.123av.com']);
      if (avRes.ok) {
        const avGenres = parse123avGenres(avRes.html);
        if (avGenres.length > 0) return gasJson({ ok: true, viaFallback: '123av', genres: avGenres });
      }
      const jRes = fetchTargetPage('https://javgg.net/jav/', customHeaders);
      if (jRes.ok) return gasJson({ ok: true, viaFallback: 'javgg', genres: parseJavggGenres(jRes.html) });
      return gasJson({ ok: true, viaFallback: 'curated', genres: MISSAV_CURATED_GENRES });
    }

    if (path.indexOf('/api/genres/') === 0) {
      const slug = sanitizeSlug(decodeURIComponent(path.slice('/api/genres/'.length)));
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      const sort = query.sort || '';
      let target = 'https://njavtv.com/ja/genres/' + encodeURIComponent(slug);
      if (page > 1) target = appendQueryParam(target, 'page', page);
      if (sort) target = appendQueryParam(target, 'sort', sort);

      const res = fetchTargetPage(target, customHeaders);
      if (res.ok) {
        const parsed = parseNjavVideos(res.html, page);
        return gasJson({ ok: true, slug: slug, videos: attachBase64Thumbnails(parsed.videos, 'https://njavtv.com/', 16), pagination: parsed.pagination });
      }
      const avSlug = resolve123avGenreSlug(slug);
      let avUrl = 'https://123av.com/ja/genres/' + encodeURIComponent(avSlug);
      if (page > 1) avUrl = appendQueryParam(avUrl, 'page', page);
      const avSort = resolve123avSort(sort);
      if (avSort) avUrl = appendQueryParam(avUrl, 'sort', avSort);
      const avRes = fetchTargetPage(avUrl, customHeaders, ['123av.com', 'www.123av.com']);
      if (avRes.ok) {
        const parsedAv = parse123avList(avRes.html, page);
        if (parsedAv.videos.length > 0) {
          return gasJson({ ok: true, slug: slug, viaFallback: '123av', videos: attachBase64Thumbnails(parsedAv.videos, 'https://123av.com/', 16), pagination: parsedAv.pagination });
        }
      }
      const jUrl = page > 1 ? 'https://javgg.net/genre/' + encodeURIComponent(slug) + '/page/' + page + '/' : 'https://javgg.net/genre/' + encodeURIComponent(slug) + '/';
      const jRes = fetchTargetPage(jUrl, customHeaders);
      if (jRes.ok) {
        const parsed = parseJavggList(jRes.html, page);
        return gasJson({ ok: true, slug: slug, viaFallback: 'javgg', videos: attachBase64Thumbnails(parsed.videos, 'https://javgg.net/', 16), pagination: parsed.pagination });
      }
      const rec = browseMissavViaRecombee({ mode: 'genre', slug: slug, page: page, sort: sort });
      if (rec.videos.length > 0) {
        return gasJson({ ok: true, slug: slug, viaFallback: 'recombee', videos: attachBase64Thumbnails(rec.videos, 'https://missav.ws/', 16), pagination: rec.pagination });
      }
      return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: target });
    }

    if (path === '/api/search') {
      const q = (query.q || '').trim();
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      const sort = query.sort || '';
      if (!q) return gasJson({ ok: false, error: '検索キーワードを入力してください' }, 400);

      let target = 'https://njavtv.com/ja/search/' + encodeURIComponent(q);
      if (page > 1) target = appendQueryParam(target, 'page', page);
      const res = fetchTargetPage(target, customHeaders);
      if (res.ok) {
        const parsed = parseNjavVideos(res.html, page);
        return gasJson({ ok: true, query: q, videos: attachBase64Thumbnails(parsed.videos, 'https://njavtv.com/', 16), pagination: parsed.pagination });
      }
      let avSearchUrl = 'https://123av.com/ja/search?keyword=' + encodeURIComponent(q);
      if (page > 1) avSearchUrl = appendQueryParam(avSearchUrl, 'page', page);
      const avRes = fetchTargetPage(avSearchUrl, customHeaders, ['123av.com', 'www.123av.com']);
      if (avRes.ok) {
        const parsedAv = parse123avList(avRes.html, page);
        if (parsedAv.videos.length > 0) {
          return gasJson({ ok: true, query: q, viaFallback: '123av', videos: attachBase64Thumbnails(parsedAv.videos, 'https://123av.com/', 16), pagination: parsedAv.pagination });
        }
      }
      const jUrl = page > 1 ? 'https://javgg.net/page/' + page + '/?s=' + encodeURIComponent(q) : 'https://javgg.net/?s=' + encodeURIComponent(q);
      const jRes = fetchTargetPage(jUrl, customHeaders);
      if (jRes.ok) {
        const parsed = parseJavggList(jRes.html, page);
        if (parsed.videos.length > 0) {
          return gasJson({ ok: true, query: q, viaFallback: 'javgg', videos: attachBase64Thumbnails(parsed.videos, 'https://javgg.net/', 16), pagination: parsed.pagination });
        }
      }
      const rec = browseMissavViaRecombee({ mode: 'search', q: q, page: page, sort: sort });
      if (rec.videos.length > 0) {
        return gasJson({ ok: true, query: q, viaFallback: 'recombee', videos: attachBase64Thumbnails(rec.videos, 'https://missav.ws/', 16), pagination: rec.pagination });
      }
      return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: target });
    }

    // --- MissAV ---
    if (path === '/api/sites/missav/browse') {
      const mode = query.mode || 'genres';
      const slug = query.slug || '';
      const q = (query.q || '').trim();
      const sort = query.sort || '';
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);

      if (getHeaderCI(customHeaders, 'x-flaresolverr-url').trim()) {
        let t = 'https://missav.ws/ja/genres?page=' + page;
        if (mode === 'search' && q) t = 'https://missav.ws/ja/search/' + encodeURIComponent(q) + (page > 1 ? '?page=' + page : '');
        else if (mode === 'genre' && slug) t = 'https://missav.ws/ja/genres/' + encodeURIComponent(sanitizeSlug(slug)) + (page > 1 ? '?page=' + page : '');
        const res = fetchTargetPage(t, customHeaders);
        if (res.ok) {
          const parsed = parseNjavVideos(res.html, page, 'https://missav.ws');
          return gasJson({
            ok: true,
            viaFlareSolverr: true,
            genres: parseNjavGenres(res.html, 'https://missav.ws'),
            videos: attachBase64Thumbnails(parsed.videos, 'https://missav.ws/', 16),
            pagination: parsed.pagination,
          });
        }
      }

      const rec = browseMissavViaRecombee({ mode: mode, slug: slug, q: q, page: page, sort: sort });
      return gasJson({
        ok: true,
        viaRecombee: true,
        genres: rec.genres,
        videos: attachBase64Thumbnails(rec.videos, 'https://missav.ws/', 16),
        pagination: rec.pagination,
      });
    }

    // --- Twrank ---
    if (path === '/api/sites/twrank/list') {
      const period = query.period || 'daily';
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      let t = period === 'new' ? 'https://twrank.net/new' : 'https://twrank.net/';
      if (period !== 'new' && ['daily', 'weekly', 'monthly'].indexOf(period) >= 0) t = appendQueryParam(t, 'period', period);
      if (page > 1) t = appendQueryParam(t, 'page', page);
      const res = fetchTargetPage(t, customHeaders, ['twrank.net', 'www.twrank.net']);
      if (!res.ok) return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: t });
      const parsed = parseTwrankList(res.html, page);
      return gasJson({ ok: true, videos: attachBase64Thumbnails(parsed.videos, 'https://twrank.net/', 16), pagination: parsed.pagination });
    }

    // --- Pornhub ---
    if (path === '/api/sites/pornhub/list') {
      const q = (query.q || '').trim();
      const sort = query.sort || '';
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      let t = q ? 'https://jp.pornhub.com/video/search' : page > 1 || sort ? 'https://jp.pornhub.com/video' : 'https://jp.pornhub.com/';
      if (q) t = appendQueryParam(t, 'search', q);
      if (sort) t = appendQueryParam(t, 'o', sort);
      if (page > 1) t = appendQueryParam(t, 'page', page);
      const res = fetchTargetPage(t, customHeaders, ['jp.pornhub.com', 'www.pornhub.com', 'pornhub.com']);
      if (!res.ok) return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: t });
      const parsed = parsePornhubList(res.html, page);
      return gasJson({ ok: true, videos: attachBase64Thumbnails(parsed.videos, 'https://jp.pornhub.com/', 16), pagination: parsed.pagination });
    }

    // --- momon-ga ---
    if (path === '/api/sites/momon-ga/list') {
      const cat = query.category || 'chin';
      const q = (query.q || '').trim();
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      const baseMap = { fanzine: '/fanzine/', magazine: '/magazine/', trend: '/trend/', popularity: '/popularity/', rated: '/rated/' };
      const basePath = baseMap[cat] || '/cartoonist/chin/';
      const target = q
        ? 'https://momon-ga.com/?s=' + encodeURIComponent(q) + (page > 1 ? '&paged=' + page : '')
        : page > 1
          ? 'https://momon-ga.com' + basePath + 'page/' + page + '/'
          : 'https://momon-ga.com' + basePath;
      const res = fetchTargetPage(target, customHeaders, ['momon-ga.com', 'www.momon-ga.com']);
      if (!res.ok) return gasJson({ ok: false, error: res.error, targetUrl: target });
      const parsed = parseMomongaList(res.html, page);
      return gasJson({ ok: true, items: attachBase64Thumbnails(parsed.items, 'https://momon-ga.com/', 20), pagination: parsed.pagination });
    }

    if (path === '/api/sites/momon-ga/detail') {
      const v = validateExternalUrl(query.url || '', ['momon-ga.com', 'www.momon-ga.com']);
      const res = fetchTargetPage(v.href, customHeaders);
      if (!res.ok) return gasJson({ ok: false, error: res.error, targetUrl: v.href });
      const detail = parseMomongaDetail(res.html, res.finalUrl);
      const initialImages = fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://momon-ga.com/');
      return gasJson({ ok: true, manga: Object.assign({}, detail, { initialImages: initialImages }) });
    }

    // --- Hitomi.la ---
    if (path === '/api/sites/hitomi/list') {
      const category = (query.category || 'index').trim();
      const q = (query.q || '').trim();
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      const parsed = browseHitomi(category, q, page);
      return gasJson({
        ok: true,
        items: attachBase64Thumbnails(parsed.items, HITOMI_REFERER, 10),
        pagination: parsed.pagination,
      });
    }

    if (path === '/api/sites/hitomi/detail') {
      const rawUrl = (query.url || query.id || '').trim();
      const id = extractHitomiId(rawUrl);
      if (!id) return gasJson({ ok: false, error: '作品ID または URL を指定してください' }, 400);
      const gg = fetchHitomiGg();
      const info = fetchHitomiGalleryInfo(id);
      if (!info) return gasJson({ ok: false, error: 'Hitomi.la 作品 #' + id + ' の取得に失敗しました' }, 400);
      const pageUrls = (info.files || []).map((f) => buildHitomiPageUrl(f, gg)).filter(Boolean);
      const initialImages = fetchImagesAsBase64Batch(pageUrls.slice(0, 8), HITOMI_REFERER);
      const tags = (info.tags || []).map((t) => (t.female ? '♀ ' + t.tag : t.male ? '♂ ' + t.tag : t.tag));
      const artist =
        (info.artists || []).map((a) => a.artist).filter(Boolean).join(', ') ||
        (info.groups || []).map((g) => g.group).filter(Boolean).join(', ') ||
        undefined;
      return gasJson({
        ok: true,
        manga: {
          title: String(info.japanese_title || info.title || 'Gallery #' + id).trim(),
          url: 'https://hitomi.la/reader/' + id + '.html',
          artist: artist,
          tags: tags,
          pageUrls: pageUrls,
          initialImages: initialImages,
          referer: HITOMI_REFERER,
        },
      });
    }

    // --- NukiBooks ---
    if (path === '/api/sites/nukibooks/list') {
      const category = (query.category || '').trim();
      const sortType = (query.type || '').trim();
      const q = (query.q || '').trim();
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);

      let target = 'https://nukibooks.com/';
      if (q) {
        target = 'https://nukibooks.com/articles/search?keyword=' + encodeURIComponent(q);
        if (page > 1) target = appendQueryParam(target, 'page', page);
      } else if (category === 'trend') {
        target = 'https://nukibooks.com/articles/trend';
      } else if (category === 'rank') {
        target = 'https://nukibooks.com/articles/rank';
      } else if (/^[124]$/.test(category)) {
        target = 'https://nukibooks.com/categories/' + category;
        if (sortType === 'popular') target = appendQueryParam(target, 'type', 'popular');
        if (page > 1) target = appendQueryParam(target, 'page', page);
      }

      const res = fetchTargetPage(target, customHeaders, ['nukibooks.com', 'www.nukibooks.com']);
      if (!res.ok) return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: target });
      const parsed = parseNukibooksList(res.html, page);
      return gasJson({ ok: true, items: attachBase64Thumbnails(parsed.items, 'https://nukibooks.com/', 20), pagination: parsed.pagination });
    }

    if (path === '/api/sites/nukibooks/detail') {
      const rawUrl = (query.url || '').trim();
      const rawId = (query.id || '').trim();
      const target = rawUrl || (/^\d+$/.test(rawId) ? 'https://nukibooks.com/articles/' + rawId : '');
      if (!target) return gasJson({ ok: false, error: '作品ページ URL または ID を指定してください' }, 400);
      const v = validateExternalUrl(target, ['nukibooks.com', 'www.nukibooks.com']);
      const res = fetchTargetPage(v.href, customHeaders, ['nukibooks.com', 'www.nukibooks.com']);
      if (!res.ok) return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: v.href });
      const detail = parseNukibooksDetail(res.html, res.finalUrl);
      const initialImages = fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://nukibooks.com/');
      return gasJson({ ok: true, manga: Object.assign({}, detail, { initialImages: initialImages }) });
    }

    // --- Pashalism ---
    if (path === '/api/sites/pashalism/list') {
      const cat = (query.category || '').replace(/^\/+|\/+$/g, '');
      const q = (query.q || '').trim();
      const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
      let target = page > 1 ? 'https://pashalism.com/page/' + page + '/' : 'https://pashalism.com/';
      if (q) target += '?s=' + encodeURIComponent(q);
      else if (cat) target = page > 1 ? 'https://pashalism.com/category/' + cat + '/page/' + page + '/' : 'https://pashalism.com/category/' + cat + '/';
      const res = fetchTargetPage(target, customHeaders, ['pashalism.com', 'www.pashalism.com']);
      if (!res.ok) return gasJson({ ok: false, error: res.error, targetUrl: target });
      const parsed = parsePashalismList(res.html, page);
      return gasJson({ ok: true, items: attachBase64Thumbnails(parsed.items, 'https://pashalism.com/', 16), pagination: parsed.pagination });
    }

    if (path === '/api/sites/pashalism/detail') {
      const v = validateExternalUrl(query.url || '', ['pashalism.com', 'www.pashalism.com']);
      const res = fetchTargetPage(v.href, customHeaders);
      if (!res.ok) return gasJson({ ok: false, error: res.error, targetUrl: v.href });
      const detail = parsePashalismDetail(res.html, res.finalUrl);
      const initialImages = fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://pashalism.com/');
      return gasJson({ ok: true, manga: Object.assign({}, detail, { initialImages: initialImages }) });
    }

    // --- Eropuru ---
    if (path === '/api/sites/eropuru/list') {
      const rawPath = (query.path || '/').trim();
      const page = Math.max(1, parseInt(query.p || '1', 10) || 1);
      const sort = (query.s || '').trim();
      const full = rawPath.indexOf('https://') === 0 ? rawPath : 'https://www.eropuru.com' + (rawPath[0] === '/' ? rawPath : '/' + rawPath);
      const v = validateExternalUrl(full, ['www.eropuru.com', 'eropuru.com']);
      let target = v.href;
      if (page > 1) target = appendQueryParam(target, 'p', page);
      if (/^[1-4]$/.test(sort)) target = appendQueryParam(target, 's', sort);
      const res = fetchTargetPage(target, customHeaders);
      if (!res.ok) return gasJson({ ok: false, error: res.error, targetUrl: target });
      const parsed = parseEropuruPage(res.html, page);
      return gasJson({
        ok: true,
        pageTitle: parsed.pageTitle,
        currentPath: parseUrlParts(res.finalUrl).pathname,
        collections: attachBase64Thumbnails(parsed.collections.slice(0, 12), 'https://www.eropuru.com/', 12),
        items: attachBase64Thumbnails(parsed.items, 'https://www.eropuru.com/', 16),
        pagination: parsed.pagination,
      });
    }

    if (path === '/api/sites/eropuru/detail') {
      const v = validateExternalUrl(query.url || '', ['www.eropuru.com', 'eropuru.com']);
      const res = fetchTargetPage(v.href, customHeaders);
      if (!res.ok) return gasJson({ ok: false, error: res.error, targetUrl: v.href });
      const detail = parseEropuruDetail(res.html, res.finalUrl);
      const initialImages = fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://www.eropuru.com/');
      return gasJson({ ok: true, manga: Object.assign({}, detail, { initialImages: initialImages }) });
    }

    // --- Batch Base64 Pages ---
    if (path === '/api/manga/pages' && reqMethod === 'POST') {
      const body = bodyJson ? JSON.parse(bodyJson) : {};
      const urls = Array.isArray(body.urls) ? body.urls.slice(0, 12).filter((u) => isSafeHttpUrl(u)) : [];
      const referer = typeof body.referer === 'string' && body.referer.indexOf('https://') === 0 ? body.referer : 'https://momon-ga.com/';
      const images = fetchImagesAsBase64Batch(urls, referer);
      return gasJson({ ok: true, images: images });
    }

    // --- Video Detail & Stream Extraction ---
    if (path === '/api/video') {
      const site = (query.site || '').toLowerCase();
      const slug = query.slug || '';
      const rawUrl = query.url || '';
      let targetUrl = rawUrl;
      if (!targetUrl && slug) {
        const s = sanitizeSlug(slug);
        if (site === 'missav') targetUrl = 'https://missav.ws/ja/' + encodeURIComponent(s);
        else if (site === 'twrank') targetUrl = 'https://twrank.net/videos/' + encodeURIComponent(s);
        else if (site === 'pornhub') targetUrl = 'https://jp.pornhub.com/view_video.php?viewkey=' + encodeURIComponent(s);
        else targetUrl = 'https://njavtv.com/ja/' + encodeURIComponent(s);
      }
      if (!targetUrl) return gasJson({ ok: false, error: 'slug または url を指定してください' }, 400);

      const hasSolver = Boolean(getHeaderCI(customHeaders, 'x-flaresolverr-url').trim());
      const isMissav = site === 'missav' || targetUrl.indexOf('missav.') >= 0;
      const isNjav = site === 'njavtv' || targetUrl.indexOf('njavtv.') >= 0;

      const res =
        isMissav && !hasSolver
          ? { ok: false, status: 403, cloudflareBlocked: true, error: 'missav.ws blocked' }
          : fetchTargetPage(targetUrl, customHeaders);

      if (!res.ok) {
        if (isMissav || isNjav) {
          const slugCandidate = slug || targetUrl.split('/').pop() || '';
          const code = extractVideoCode(slugCandidate);
          const meta = lookupMissavMetaViaRecombee(slugCandidate);
          const avRes = resolveStreamsVia123av(slugCandidate);
          let streams = avRes.streams;
          let javggRes = { streams: [], detailFromJavgg: {} };
          if (streams.length === 0) {
            javggRes = resolveStreamsViaJavgg(slugCandidate);
            streams = javggRes.streams;
          }
          if (streams.length > 0) {
            const avDetail = avRes.detailFrom123av || {};
            let poster = (meta && meta.poster) || avDetail.poster || javggRes.detailFromJavgg.poster || '';
            if (poster) {
              const posterRef = poster.indexOf('123av.') >= 0 ? 'https://123av.com/' : 'https://missav.ws/';
              const b64 = fetchImageAsBase64(poster, posterRef);
              if (b64) poster = b64;
            }
            return gasJson({
              ok: true,
              viaFallback: true,
              video: {
                slug: slugCandidate || code.toLowerCase(),
                code: code,
                title: (meta && meta.title) || avDetail.title || javggRes.detailFromJavgg.title || code,
                poster: poster,
                duration: (meta && meta.duration) || avDetail.duration || '',
                releaseDate: (meta && meta.releaseDate) || avDetail.releaseDate || '',
                actresses: (meta && meta.actresses && meta.actresses.length ? meta.actresses : avDetail.actresses) || [],
                genres:
                  meta && meta.genres && meta.genres.length
                    ? meta.genres
                    : avDetail.genres && avDetail.genres.length
                      ? avDetail.genres
                      : javggRes.detailFromJavgg.genres || [],
                maker: (meta && meta.maker) || avDetail.maker || '',
                description: avDetail.description || '',
                sourceUrl: targetUrl,
                streams: streams,
              },
            });
          }
        }
        return gasJson({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: targetUrl });
      }

      const host = parseUrlParts(res.finalUrl).hostname;
      let detail;
      let imgRef = 'https://njavtv.com/';
      if (host.indexOf('123av.') >= 0) {
        detail = parse123avDetail(res.html, res.finalUrl);
        imgRef = 'https://123av.com/';
      } else if (host.indexOf('twrank.net') >= 0) {
        detail = parseTwrankDetail(res.html, res.finalUrl);
        imgRef = 'https://twrank.net/';
      } else if (host.indexOf('pornhub.com') >= 0) {
        detail = parsePornhubDetail(res.html, res.finalUrl);
        imgRef = 'https://jp.pornhub.com/';
        for (let attempt = 0; attempt < 4; attempt++) {
          const p0 = detail.streams[0];
          if (!p0 || p0.url.indexOf('hv-h.phncdn.com') < 0) break;
          const probe = safeFetch(p0.url, { headers: { 'User-Agent': DEFAULT_UA } });
          if (probe.getResponseCode() >= 200 && probe.getResponseCode() < 300) break;
          const retry = fetchTargetPage(targetUrl, customHeaders);
          if (!retry.ok) break;
          detail = parsePornhubDetail(retry.html, retry.finalUrl);
        }
      } else {
        detail = extractStreamsFromHtml(res.html, res.finalUrl);
        if (host.indexOf('missav') >= 0) imgRef = 'https://missav.ws/';
      }
      if (detail.poster) {
        const b64 = fetchImageAsBase64(detail.poster, imgRef);
        if (b64) detail.poster = b64;
      }
      return gasJson({ ok: true, video: detail });
    }

    // --- Image Proxy ---
    if (path === '/api/image-proxy') {
      const target = validateExternalUrl(query.url || '');
      const ref =
        query.referer ||
        (target.hostname.indexOf('gold-usergeneratedcontent.net') >= 0 || target.hostname.indexOf('hitomi.la') >= 0
          ? HITOMI_REFERER
          : '');
      const hdrs = { 'User-Agent': DEFAULT_UA, Accept: 'image/*,*/*;q=0.8' };
      if (ref) hdrs.Referer = ref;
      const r = safeFetch(target.href, { headers: hdrs });
      const code = r.getResponseCode();
      if (code < 200 || code >= 300) return { status: code, contentType: 'text/plain', body: 'Image error' };
      const ct = getHeaderCI(r.getHeaders(), 'content-type') || 'image/jpeg';
      return {
        __binary: true,
        status: 200,
        contentType: ct,
        base64: Utilities.base64Encode(r.getContent()),
      };
    }

    // --- HLS Proxy ---
    if (path === '/api/hls-proxy') {
      const target = validateExternalUrl(query.url || '');
      const refRaw = (query.ref || '').trim();
      const hdrs = { 'User-Agent': getHeaderCI(customHeaders, 'x-custom-ua') || DEFAULT_UA, Accept: '*/*' };
      applyStreamHostHeaders(hdrs, target.href, refRaw);
      const range = getHeaderCI(customHeaders, 'range');
      if (range) hdrs.Range = range;

      const r = safeFetch(target.href, { headers: hdrs });
      const code = r.getResponseCode();
      const rHdrs = r.getHeaders();
      const ct = (getHeaderCI(rHdrs, 'content-type') || '').toLowerCase();
      const bytes = r.getContent();

      let prefix = '';
      for (let i = 0; i < Math.min(16, bytes.length); i++) {
        prefix += String.fromCharCode(bytes[i] & 0xff);
      }
      const isM3u8 = ct.indexOf('mpegurl') >= 0 || ct.indexOf('m3u') >= 0 || target.href.toLowerCase().indexOf('.m3u8') >= 0 || prefix.indexOf('#EXTM3U') === 0;

      if (isM3u8) {
        const text = r.getContentText('UTF-8');
        return {
          status: code,
          contentType: 'application/vnd.apple.mpegurl; charset=utf-8',
          body: rewriteM3u8Manifest(text, target.href, refRaw),
        };
      }

      const stripped = stripDisguisedPngHeader(bytes);
      const outBytes = stripped.bytes;
      const outCt =
        stripped.stripped || (ct.indexOf('image/') === 0 && (outBytes[0] & 0xff) === 0x47)
          ? 'video/mp2t'
          : ct || 'application/octet-stream';

      return {
        __binary: true,
        status: code === 206 ? 206 : code,
        contentType: outCt,
        base64: Utilities.base64Encode(outBytes),
      };
    }

    // --- HLS Variants ---
    if (path === '/api/hls-variants') {
      const target = validateExternalUrl(query.url || '');
      const refRaw = (query.ref || '').trim();
      const hdrs = { 'User-Agent': getHeaderCI(customHeaders, 'x-custom-ua') || DEFAULT_UA };
      applyStreamHostHeaders(hdrs, target.href, refRaw);
      const r = safeFetch(target.href, { headers: hdrs });
      if (r.getResponseCode() < 200 || r.getResponseCode() >= 300) return gasJson({ ok: false, variants: [] });
      const text = r.getContentText('UTF-8');
      return gasJson({ ok: true, variants: parseHlsMasterVariants(text, target.href) });
    }

    return gasJson({ ok: false, error: 'Not Found' }, 404);
  } catch (err) {
    return gasJson({ ok: false, error: (err && err.message) || 'GAS Error' }, 400);
  }
}
