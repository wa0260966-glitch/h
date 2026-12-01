// MIST Cloudflare Worker API (Zero-Dependency Pure JS)
// Deploy at: https://ero.h4534470.workers.dev/

const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const RECOMBEE_HOST = 'client-rapi-missav.recombee.com';
const RECOMBEE_DB = 'missav-default';
const RECOMBEE_PUBLIC_TOKEN =
  'Ikkg568nlM51RHvldlPvc2GzZPE9R4XGzaH9Qj4zK9npbbbTly1gj9K4mgRn0QlV';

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

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-flaresolverr-url, x-custom-ua, x-custom-cookie, Range',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Type, Content-Range',
};

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

function isSafeHttpUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateExternalUrl(raw, allowedHosts = null) {
  if (!raw || typeof raw !== 'string' || raw.length > 2048) {
    throw new Error('無効なURL形式です');
  }
  const u = new URL(raw.trim());
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('許可されていないプロトコルです');
  }
  const h = u.hostname.toLowerCase();
  if (
    !h ||
    h === 'localhost' ||
    h.endsWith('.local') ||
    h.endsWith('.internal') ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h)
  ) {
    throw new Error('許可されていないホストです');
  }
  if (allowedHosts && !allowedHosts.some((a) => h === a || h.endsWith('.' + a))) {
    throw new Error(`許可されていないホストです: ${h}`);
  }
  return u;
}

function toAbs(raw, base) {
  if (!raw) return '';
  try {
    return new URL(raw.trim(), base).toString();
  } catch {
    return '';
  }
}

function decodeHtml(str) {
  return (str || '')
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
  return decodeHtml((html || '').replace(/<[^>]+>/g, ' '));
}

function getAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = tag.match(re);
  return decodeHtml(m ? m[1] || m[2] || m[3] || '' : '');
}

function getMeta(html, key) {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']*)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${key}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtml(m[1]) : '';
}

function sanitizeSlug(s) {
  const t = (s || '').trim();
  if (!t || t.length > 200 || t.includes('..') || t.includes('\\') || /[\s<>"'`]/.test(t)) {
    throw new Error('無効なスラッグです');
  }
  return t;
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function stripDisguisedPngHeader(bytes) {
  if (
    bytes.length < 400 ||
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47
  ) {
    return { bytes, stripped: false };
  }
  const limit = Math.min(bytes.length - 377, 2048);
  for (let i = 8; i <= limit; i++) {
    if (bytes[i] === 0x47 && bytes[i + 188] === 0x47 && bytes[i + 376] === 0x47) {
      return { bytes: bytes.subarray(i), stripped: true };
    }
  }
  return { bytes, stripped: false };
}

function applyStreamHostHeaders(headers, rawUrl, explicitReferer = '') {
  try {
    if (explicitReferer) {
      const refUrl = new URL(explicitReferer);
      if (refUrl.protocol === 'http:' || refUrl.protocol === 'https:') {
        headers.Referer = `${refUrl.origin}/`;
        headers.Origin = refUrl.origin;
        return;
      }
    }
  } catch {}
  try {
    const h = new URL(rawUrl).hostname.toLowerCase();
    if (h.includes('surrit.com') || h.includes('nineyu.com') || h.includes('njavtv.com')) {
      headers.Referer = 'https://njavtv.com/';
      headers.Origin = 'https://njavtv.com';
    } else if (h.includes('missav')) {
      headers.Referer = 'https://missav.ws/';
      headers.Origin = 'https://missav.ws';
    } else if (h.includes('f4splay') || h.includes('f4stream') || h.includes('f4jav') || h.includes('.f4s.') || h.endsWith('.f4s.top') || h === 'f4s.top') {
      headers.Referer = 'https://f4jav.xyz/';
      headers.Origin = 'https://f4jav.xyz';
    } else if (h.includes('earnvid') || h.includes('streamhg')) {
      headers.Referer = `https://${h}/`;
      headers.Origin = `https://${h}`;
    } else if (
      h.includes('sadie-shop') ||
      h.includes('skylar-shop') ||
      h.includes('wildfreespirit') ||
      h.includes('deepfreespace') ||
      h.includes('parker-shop') ||
      h.includes('hannah-store') ||
      h.includes('strongtrueheart') ||
      /\/oo\d+\//i.test(rawUrl)
    ) {
      headers.Referer = 'https://sadie-shop.site/';
      headers.Origin = 'https://sadie-shop.site';
    }
  } catch {}
}

// --- Fetchers ---
async function fetchTargetPage(targetUrl, req, allowedHosts = null) {
  const validated = validateExternalUrl(targetUrl, allowedHosts);
  const solverUrl = req.headers.get('x-flaresolverr-url') || '';
  const ua = req.headers.get('x-custom-ua') || DEFAULT_UA;
  const cookie = req.headers.get('x-custom-cookie') || '';

  if (solverUrl.trim()) {
    try {
      const sv = validateExternalUrl(solverUrl.trim());
      const r = await fetch(sv.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cmd: 'request.get', url: validated.toString(), maxTimeout: 35000 }),
      });
      if (r.ok) {
        const d = await r.json();
        if (d.status === 'ok' && d.solution?.response) {
          return {
            ok: true,
            status: d.solution.status ?? 200,
            html: d.solution.response,
            finalUrl: d.solution.url || validated.toString(),
            cloudflareBlocked: false,
            viaFlareSolverr: true,
          };
        }
      }
    } catch (e) {
      return { ok: false, status: 502, html: '', finalUrl: validated.toString(), cloudflareBlocked: false, error: `FlareSolverr Error: ${e.message}` };
    }
  }

  const hdrs = {
    'User-Agent': ua,
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
  };
  if (cookie.trim()) hdrs.Cookie = cookie.trim();

  let res = await fetch(validated.toString(), { headers: hdrs, redirect: 'follow' });
  let html = await res.text();
  if (res.status === 503 && !html.includes('Just a moment')) {
    await new Promise((r) => setTimeout(r, 600));
    res = await fetch(validated.toString(), { headers: hdrs, redirect: 'follow' });
    html = await res.text();
  }

  const cfMitigated = res.headers.get('cf-mitigated') || '';
  const cfBlocked =
    cfMitigated === 'challenge' ||
    ((res.status === 403 || res.status === 503) &&
      (html.includes('Just a moment') || html.includes('challenges.cloudflare.com') || html.includes('_cf_chl_opt')));

  if (cfBlocked || res.status === 403) {
    return {
      ok: false,
      status: res.status,
      html: '',
      finalUrl: res.url || validated.toString(),
      cloudflareBlocked: true,
      viaFlareSolverr: false,
      error: `${validated.hostname} が Cloudflare 保護 (${res.status}) を返しました。`,
    };
  }
  if (!res.ok) {
    return { ok: false, status: res.status, html: '', finalUrl: res.url || validated.toString(), cloudflareBlocked: false, viaFlareSolverr: false, error: `HTTP ${res.status}` };
  }
  return { ok: true, status: res.status, html, finalUrl: res.url || validated.toString(), cloudflareBlocked: false, viaFlareSolverr: false };
}


// --- Hitomi.la Resolver (gg.js + .nozomi Range + SHA-256 B-Tree + Base64) ---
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
let hitomiGgCache = null;
let hitomiVerCache = null;

async function fetchHitomiGg() {
  if (hitomiGgCache && Date.now() - hitomiGgCache.fetchedAt < 300000) return hitomiGgCache;
  const r = await fetch(`${HITOMI_LTN_BASE}/gg.js?_=${Date.now()}`, {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER },
  });
  if (!r.ok) {
    if (hitomiGgCache) return hitomiGgCache;
    throw new Error(`Hitomi gg.js HTTP ${r.status}`);
  }
  const js = await r.text();
  const defM = js.match(/var\s+o\s*=\s*(\d+)/);
  const altM = js.match(/o\s*=\s*(\d+)\s*;\s*break/);
  const bM = js.match(/b:\s*['"]([^'"]+)['"]/);
  const cases = new Set();
  for (const m of js.matchAll(/case\s+(\d+)\s*:/g)) {
    cases.add(parseInt(m[1], 10));
  }
  let b = bM?.[1]?.trim() || '';
  if (b && !b.endsWith('/')) b += '/';
  hitomiGgCache = {
    defaultO: defM ? parseInt(defM[1], 10) : 0,
    altO: altM ? parseInt(altM[1], 10) : 1,
    b,
    cases,
    fetchedAt: Date.now(),
  };
  return hitomiGgCache;
}

function hitomiM(gg, g) {
  return gg.cases.has(g) ? gg.altO : gg.defaultO;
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
  return `https://${sub}.gold-usergeneratedcontent.net/webpbigtn/${hash.slice(-1)}/${hash.slice(-3, -1)}/${hash}.webp`;
}

function buildHitomiPageUrl(file, gg) {
  const m = /(..)(.)$/.exec(file.hash);
  if (!m || !file.hash) return '';
  const o = hitomiM(gg, parseInt(m[2] + m[1], 16));
  const s = hitomiS(file.hash);
  const b = gg.b.endsWith('/') ? gg.b : gg.b + '/';
  if (file.haswebp) return `https://w${1 + o}.gold-usergeneratedcontent.net/${b}${s}/${file.hash}.webp`;
  if (file.hasavif) return `https://a${1 + o}.gold-usergeneratedcontent.net/${b}${s}/${file.hash}.avif`;
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  return `https://${String.fromCharCode(97 + o)}a.gold-usergeneratedcontent.net/images/${b}${s}/${file.hash}.${ext}`;
}

function extractHitomiId(input) {
  const t = (input || '').trim();
  if (/^\d{4,9}$/.test(t)) return parseInt(t, 10);
  const m =
    t.match(/hitomi\.la\/(?:doujinshi|manga|cg|gamecg|anime|imageset|reader)\/[^\s?#]*?-(\d{4,9})\.html/i) ||
    t.match(/hitomi\.la\/(?:galleries|reader)\/(\d{4,9})(?:\.html)?/i);
  return m?.[1] ? parseInt(m[1], 10) : null;
}

function parseInt32BE(buf) {
  const view = new DataView(buf);
  const count = Math.floor(buf.byteLength / 4);
  const out = [];
  for (let i = 0; i < count; i++) out.push(view.getInt32(i * 4, false));
  return out;
}

async function fetchHitomiIndexVersion() {
  if (hitomiVerCache && Date.now() - hitomiVerCache.fetchedAt < 300000) return hitomiVerCache.version;
  const r = await fetch(`${HITOMI_LTN_BASE}/galleriesindex/version`, {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER },
  });
  if (!r.ok) throw new Error(`Hitomi version HTTP ${r.status}`);
  const version = (await r.text()).trim();
  hitomiVerCache = { version, fetchedAt: Date.now() };
  return version;
}

function decodeHitomiNode(buf) {
  if (buf.byteLength < 8) return null;
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  let pos = 0;
  const numKeys = view.getInt32(pos, false);
  pos += 4;
  if (numKeys < 0 || numKeys > 32) return null;
  const keys = [];
  for (let i = 0; i < numKeys; i++) {
    if (pos + 4 > buf.byteLength) return null;
    const keySize = view.getInt32(pos, false);
    pos += 4;
    if (keySize <= 0 || keySize > 64 || pos + keySize > buf.byteLength) return null;
    keys.push(bytes.subarray(pos, pos + keySize));
    pos += keySize;
  }
  if (pos + 4 > buf.byteLength) return null;
  const numDatas = view.getInt32(pos, false);
  pos += 4;
  if (numDatas < 0 || numDatas > 32) return null;
  const datas = [];
  for (let i = 0; i < numDatas; i++) {
    if (pos + 12 > buf.byteLength) return null;
    const offset = Number(view.getBigUint64(pos, false));
    pos += 8;
    const length = view.getInt32(pos, false);
    pos += 4;
    datas.push({ offset, length });
  }
  const subnodeAddresses = [];
  for (let i = 0; i < 17; i++) {
    if (pos + 8 > buf.byteLength) subnodeAddresses.push(0);
    else {
      subnodeAddresses.push(Number(view.getBigUint64(pos, false)));
      pos += 8;
    }
  }
  return { keys, datas, subnodeAddresses };
}

function cmpUint8(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return a.length - b.length;
}

async function lookupHitomiBTree(term, version) {
  const norm = term.trim().replace(/_/g, ' ').toLowerCase();
  if (!norm) return [];
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(norm));
  const targetKey = new Uint8Array(digest, 0, 4);
  const indexUrl = `${HITOMI_LTN_BASE}/galleriesindex/galleries.${version}.index`;
  const dataUrl = `${HITOMI_LTN_BASE}/galleriesindex/galleries.${version}.data`;
  let addr = 0;
  let matched = null;
  for (let depth = 0; depth < 12; depth++) {
    const r = await fetch(indexUrl, {
      headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: `bytes=${addr}-${addr + 463}` },
    });
    if (!r.ok) break;
    const node = decodeHitomiNode(await r.arrayBuffer());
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
  const dr = await fetch(dataUrl, {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: `bytes=${matched.offset}-${matched.offset + matched.length - 1}` },
  });
  if (!dr.ok) return [];
  const dbuf = await dr.arrayBuffer();
  if (dbuf.byteLength < 4) return [];
  const dview = new DataView(dbuf);
  const count = Math.min(Math.max(0, dview.getInt32(0, false)), Math.floor((dbuf.byteLength - 4) / 4));
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(dview.getInt32(4 + i * 4, false));
  return ids;
}

async function lookupHitomiNamespace(token) {
  const idx = token.indexOf(':');
  if (idx <= 0) return null;
  const ns = token.slice(0, idx).toLowerCase();
  const val = token.slice(idx + 1).replace(/_/g, ' ').trim().toLowerCase();
  if (!val) return null;
  let p = '';
  if (ns === 'female' || ns === 'male') p = `tag/${encodeURIComponent(`${ns}:${val}`)}-japanese.nozomi`;
  else if (ns === 'tag') p = `tag/${encodeURIComponent(val)}-japanese.nozomi`;
  else if (['artist', 'series', 'group', 'character', 'type'].includes(ns)) p = `${ns}/${encodeURIComponent(val)}-japanese.nozomi`;
  else if (ns === 'language') p = `index-${encodeURIComponent(val)}.nozomi`;
  else return null;
  const r = await fetch(`${HITOMI_LTN_BASE}/${p}`, {
    headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: 'bytes=0-199999' },
  });
  if (!r.ok) return [];
  return parseInt32BE(await r.arrayBuffer());
}

async function fetchHitomiGalleryInfo(id) {
  try {
    const r = await fetch(`${HITOMI_LTN_BASE}/galleries/${id}.js`, {
      headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER },
    });
    if (!r.ok) return null;
    const text = (await r.text()).replace(/^\s*var\s+galleryinfo\s*=\s*/, '').trim();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function browseHitomi(category = 'index', q = '', page = 1) {
  const perPage = 10;
  const gg = await fetchHitomiGg();
  let pageIds = [];
  let totalCount;
  if (q.trim()) {
    const direct = extractHitomiId(q);
    let allIds = [];
    if (direct !== null) {
      allIds = [direct];
    } else {
      const tokens = q.trim().split(/\s+/).filter(Boolean).slice(0, 3);
      let ver = null;
      const sets = [];
      for (const tok of tokens) {
        const nsIds = await lookupHitomiNamespace(tok);
        if (nsIds !== null) {
          sets.push(nsIds);
        } else {
          if (!ver) ver = await fetchHitomiIndexVersion();
          sets.push(await lookupHitomiBTree(tok, ver));
        }
      }
      if (sets.length > 0) {
        let common = new Set(sets[0]);
        for (let i = 1; i < sets.length; i++) {
          const nxt = new Set();
          for (const id of sets[i]) if (common.has(id)) nxt.add(id);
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
    const r = await fetch(`${HITOMI_LTN_BASE}/${np}`, {
      headers: { 'User-Agent': DEFAULT_UA, Referer: HITOMI_REFERER, Range: `bytes=${start}-${end}` },
    });
    if (r.ok) {
      pageIds = parseInt32BE(await r.arrayBuffer());
      const cr = r.headers.get('content-range') || '';
      const crm = cr.match(/\/(\d+)\s*$/);
      if (crm) totalCount = Math.floor(parseInt(crm[1], 10) / 4);
    }
  }
  const infos = await Promise.all(pageIds.map((id) => fetchHitomiGalleryInfo(id)));
  const items = [];
  for (let i = 0; i < pageIds.length; i++) {
    const id = pageIds[i];
    const info = infos[i];
    if (!info) continue;
    const firstFile = info.files?.[0];
    const artist = (info.artists || []).map((a) => a.artist).filter(Boolean).join(', ');
    const pageCount = info.files?.length || 0;
    items.push({
      id: String(id),
      title: (info.japanese_title || info.title || `Gallery #${id}`).trim(),
      thumbnail: firstFile ? buildHitomiThumbUrl(firstFile.hash, gg) : '',
      url: `https://hitomi.la/reader/${id}.html`,
      date: info.date ? info.date.slice(0, 10) : undefined,
      likes: pageCount > 0 ? `${pageCount}P` : undefined,
      label: artist || (info.type ? info.type.toUpperCase() : undefined),
    });
  }
  const totalPages = typeof totalCount === 'number' ? Math.max(1, Math.ceil(totalCount / perPage)) : undefined;
  const hasNext = typeof totalPages === 'number' ? page < totalPages : pageIds.length >= perPage;
  return { items, pagination: { currentPage: page, hasPrev: page > 1, hasNext, totalPages } };
}

async function fetchImageAsBase64(imageUrl, referer = '', maxBytes = 6 * 1024 * 1024) {
  if (!imageUrl || imageUrl.startsWith('data:image/')) return imageUrl;
  try {
    const u = validateExternalUrl(imageUrl);
    const hdrs = {
      'User-Agent': DEFAULT_UA,
      Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    };
    if (referer) hdrs.Referer = referer;
    const res = await fetch(u.toString(), { headers: hdrs, redirect: 'follow' });
    if (!res.ok) return '';
    const ct = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
    if (!/^image\/(jpeg|jpg|png|webp|gif|avif)$/.test(ct)) return '';
    const buf = await res.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > maxBytes) return '';
    return `data:${ct};base64,${arrayBufferToBase64(buf)}`;
  } catch {
    return '';
  }
}

async function attachBase64Thumbnails(items, referer, limit = 8, concurrency = 4) {
  const out = items.map((x) => ({ ...x }));
  const targetCount = Math.min(limit, out.length);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, targetCount) }, async () => {
      while (cursor < targetCount) {
        const idx = cursor++;
        if (out[idx].thumbnail) {
          const b64 = await fetchImageAsBase64(out[idx].thumbnail, referer, 2 * 1024 * 1024);
          if (b64) out[idx].thumbnail = b64;
        }
      }
    }),
  );
  return out;
}

async function fetchImagesAsBase64Batch(urls, referer, concurrency = 4) {
  const out = urls.map((url) => ({ url, base64: '' }));
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, out.length) }, async () => {
      while (cursor < out.length) {
        const idx = cursor++;
        out[idx].base64 = await fetchImageAsBase64(out[idx].url, referer);
      }
    }),
  );
  return out;
}

// --- MissAV Recombee (unofficial-api-for-missav) + javgg.net Resolver ---
async function signRecombeePath(path) {
  const ts = Math.floor(Date.now() / 1000);
  const sep = path.includes('?') ? '&' : '?';
  const unsigned = `/${RECOMBEE_DB}${path}${sep}frontend_timestamp=${ts}`;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(RECOMBEE_PUBLIC_TOKEN),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign'],
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(unsigned));
  const sigHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${unsigned}&frontend_sign=${sigHex}`;
}

async function postRecombee(path, body) {
  const signedPath = await signRecombeePath(path);
  const url = `https://${RECOMBEE_HOST}${signedPath}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Origin: 'https://missav.ws',
      Referer: 'https://missav.ws/',
      'User-Agent': DEFAULT_UA,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) return { ok: false, status: res.status, recomms: [] };
  const data = await res.json();
  return { ok: true, status: res.status, recomms: Array.isArray(data.recomms) ? data.recomms : [] };
}

function stripSlugModifiers(slug) {
  return (slug || '')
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
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function extractVideoCode(raw) {
  const clean = stripSlugModifiers((raw || '').split('/').pop() || raw);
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

async function browseMissavViaRecombee({ mode, slug, q, page = 1, sort = '' }) {
  const p = Math.max(1, page || 1);
  const perPage = 24;
  const offset = (p - 1) * perPage;
  const reqCount = Math.min(100, offset + perPage);

  if (mode === 'search' && (q || '').trim()) {
    const res = await postRecombee('/search/users/anon_mist_search/items/', {
      searchQuery: q.trim(),
      count: reqCount,
      cascadeCreate: true,
      returnProperties: true,
    });
    const sliced = res.recomms.slice(offset, offset + perPage);
    return {
      genres: MISSAV_CURATED_GENRES,
      videos: sliced.map(mapRecombeeItemToCard),
      pagination: { currentPage: p, hasNext: res.recomms.length >= reqCount && p < 4, hasPrev: p > 1 },
    };
  }

  let filterExpr;
  if (mode === 'genre' && (slug || '').trim()) {
    const raw = decodeURIComponent(slug.trim());
    const jp = GENRE_SLUG_TO_JP[raw.toLowerCase()] || raw;
    filterExpr = `"${jp.replace(/"/g, '\\"')}" in 'genres'`;
  }

  let boosterExpr;
  if (sort === 'released_at') {
    boosterExpr = `if 'released_at' > ${Math.floor(Date.now() / 1000) - 86400 * 90} then 2.0 else 1.0`;
  }

  const userKey = `mist_${mode}_${slug || 'all'}_${sort || 'def'}_p${p}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);
  const body = { count: perPage, cascadeCreate: true, returnProperties: true };
  if (filterExpr) body.filter = filterExpr;
  if (boosterExpr) body.booster = boosterExpr;

  const res = await postRecombee(`/recomms/users/${encodeURIComponent(userKey)}/items/`, body);
  return {
    genres: MISSAV_CURATED_GENRES,
    videos: res.recomms.map(mapRecombeeItemToCard),
    pagination: { currentPage: p, hasNext: res.recomms.length >= 12, hasPrev: p > 1 },
  };
}

async function lookupMissavMetaViaRecombee(slugOrCode) {
  const cleanCode = extractVideoCode(slugOrCode);
  const res = await postRecombee('/search/users/anon_mist_meta/items/', {
    searchQuery: cleanCode,
    count: 6,
    cascadeCreate: true,
    returnProperties: true,
  });
  if (!res.ok || !res.recomms.length) return null;
  const targetLower = (slugOrCode || '').toLowerCase();
  const codeLower = cleanCode.toLowerCase();
  const match =
    res.recomms.find((x) => x.id.toLowerCase() === targetLower) ||
    res.recomms.find((x) => x.id.toLowerCase() === codeLower) ||
    res.recomms.find((x) => x.id.toLowerCase().startsWith(codeLower)) ||
    res.recomms[0];
  const v = match.values || {};
  return {
    title: (v.title || v.title_ja || v.title_en || cleanCode).trim(),
    poster: `https://d.surrit.com/${encodeURIComponent(match.id)}/cover-n.jpg`,
    duration: formatDurationSeconds(v.duration),
    releaseDate: v.released_at ? new Date(v.released_at * 1000).toISOString().slice(0, 10) : '',
    actresses: Array.isArray(v.actresses) ? v.actresses : [],
    genres: (v.genres || []).map((g) => ({
      slug: g,
      name: g,
      url: `https://missav.ws/ja/genres/${encodeURIComponent(g)}`,
    })),
    maker: (v.markers?.[0] || v.labels?.[0] || '').trim(),
  };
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
        slug,
        name: jp ? `${jp} (${rawName})` : rawName,
        count: cm ? cm[2] : undefined,
        url: `https://javgg.net/genre/${encodeURIComponent(slug)}/`,
      });
    }
  }
  return [...map.values()];
}

function parseJavggList(html, currentPage = 1) {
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
      slug,
      code: extractVideoCode(slug),
      title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: '',
      url: `https://javgg.net/jav/${encodeURIComponent(slug)}/`,
      badge: badge || undefined,
    });
  }

  let hasNext = /rel=["']next["']/i.test(html) || /class=["'][^"']*pagination[\s\S]*?»/i.test(html);
  let maxPage = currentPage;
  const pageRe = /\/page\/(\d+)/g;
  while ((m = pageRe.exec(html)) !== null) {
    const p = parseInt(m[1], 10);
    if (p > maxPage) maxPage = p;
    if (p > currentPage) hasNext = true;
  }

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

async function resolveStreamsFromEmbedUrl(embedUrl) {
  const streams = [];
  if (!isSafeHttpUrl(embedUrl)) return streams;
  const lower = embedUrl.toLowerCase();

  try {
    if (lower.includes('f4jav.xyz') || lower.includes('f4stream.com')) {
      const pageRes = await fetch(embedUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://javgg.net/' } });
      if (!pageRes.ok) return streams;
      const html = await pageRes.text();
      const apiMatch = html.match(/data-api=["']([^"']+)["']/i);
      if (apiMatch) {
        const origin = new URL(embedUrl).origin;
        const apiUrl = new URL(apiMatch[1], origin);
        apiUrl.searchParams.set('ab', '0');
        apiUrl.searchParams.set('ad', '1');
        apiUrl.searchParams.set('sb', '1');
        apiUrl.searchParams.set('n', '1');
        apiUrl.searchParams.set('r', 'https://javgg.net/');
        const playRes = await fetch(apiUrl.toString(), {
          headers: { 'User-Agent': DEFAULT_UA, Accept: 'application/json', Referer: embedUrl, Origin: origin },
        });
        if (playRes.ok) {
          const data = await playRes.json();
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

    const er = await fetch(embedUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://javgg.net/' } });
    if (!er.ok) return streams;
    const html = await er.text();
    const origin = new URL(embedUrl).origin;
    const corpus = [html, ...unpackDeanEdwards(html)].join('\n');

    const hls4 = corpus.match(/["']hls4["']\s*:\s*["']([^"']+\.m3u8[^"']*)["']/i);
    if (hls4) {
      const u = hls4[1].startsWith('/') ? `${origin}${hls4[1]}` : hls4[1];
      if (isSafeHttpUrl(u)) {
        streams.push({ label: '自動 (Earnvid HLS)', quality: 'auto', url: u, type: 'hls', sourceType: 'master' });
      }
    }
    const hls2 = corpus.match(/["']hls2["']\s*:\s*["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/i);
    if (hls2 && isSafeHttpUrl(hls2[1])) {
      streams.push({ label: 'バックアップ (CDN HLS)', quality: 'backup', url: hls2[1], type: 'hls', sourceType: 'master' });
    }
    const rawM3 = corpus.match(/https?:\/\/[^\s"'<>\\]+\.m3u8(?:\?[^\s"'<>\\]*)?/gi) || [];
    for (const r of rawM3) {
      const clean = r.replace(/\\\//g, '/');
      if (isSafeHttpUrl(clean) && !streams.some((s) => s.url === clean)) {
        streams.push({ label: 'HLS Stream', quality: 'auto', url: clean, type: 'hls', sourceType: 'master' });
      }
    }
  } catch {}
  return streams;
}

async function resolveStreamsViaJavgg(slugOrUrl) {
  const cleanCode = extractVideoCode(slugOrUrl);
  const candidates = [];
  let directGuess = '';
  if (slugOrUrl.startsWith('https://javgg.net/')) {
    candidates.push(slugOrUrl);
  } else {
    const slugPart = (slugOrUrl || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/(?:ja|en|cn)\//, '').replace(/^\/+|\/+$/g, '');
    if (slugPart && !slugPart.includes('/')) {
      const candidate = `https://javgg.net/jav/${encodeURIComponent(slugPart)}/`;
      const hasMissavSuffix = /-(uncensored-leak|chinese-subtitle|english-subtitle)(?:-aaa\d+)?$/i.test(slugPart);
      if (!hasMissavSuffix) candidates.push(candidate);
      else directGuess = candidate;
    }
  }

  try {
    const sr = await fetch(`https://javgg.net/?s=${encodeURIComponent(cleanCode)}`, { headers: { 'User-Agent': DEFAULT_UA } });
    if (sr.ok) {
      const parsed = parseJavggList(await sr.text(), 1);
      const codeLower = cleanCode.toLowerCase();
      parsed.videos.sort((a, b) => (a.code.toLowerCase() === codeLower ? 0 : 1) - (b.code.toLowerCase() === codeLower ? 0 : 1));
      for (const v of parsed.videos.slice(0, 3)) {
        if (!candidates.includes(v.url)) candidates.push(v.url);
      }
    }
  } catch {}
  if (directGuess && !candidates.includes(directGuess)) candidates.push(directGuess);

  for (const pageUrl of candidates.slice(0, 3)) {
    try {
      const pr = await fetch(pageUrl, { headers: { 'User-Agent': DEFAULT_UA } });
      if (!pr.ok) continue;
      const html = await pr.text();
      if (!html.includes('<iframe')) continue;

      const iframes = [...html.matchAll(/<iframe[^>]+src=["']([^"']+)["']/gi)]
        .map((x) => decodeHtml(x[1]))
        .filter((u) => isSafeHttpUrl(u) && !u.includes('google') && !u.includes('ads'));

      iframes.sort((a, b) => (a.includes('f4jav.xyz') ? 0 : a.includes('earnvid') ? 1 : 2) - (b.includes('f4jav.xyz') ? 0 : b.includes('earnvid') ? 1 : 2));

      const allStreams = [];
      for (const iframeUrl of iframes.slice(0, 2)) {
        const list = await resolveStreamsFromEmbedUrl(iframeUrl);
        for (const s of list) {
          if (!allStreams.some((x) => x.url === s.url)) allStreams.push(s);
        }
      }

      if (allStreams.length > 0) {
        const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
        const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || cleanCode).replace(/\s*[-|]\s*JAVGG.*$/i, '').trim();
        const poster = getMeta(html, 'og:image');
        return {
          streams: allStreams,
          detailFromJavgg: { title, poster: isSafeHttpUrl(poster) ? poster : '', genres: parseJavggGenres(html).slice(0, 8), sourceUrl: pageUrl },
        };
      }
    } catch {}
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
  const clean = decodeURIComponent(slug || '').trim();
  return NJAV_TO_123AV_GENRE[clean] || NJAV_TO_123AV_GENRE[clean.toLowerCase()] || clean;
}

function resolve123avSort(sort) {
  const clean = (sort || '').trim();
  return NJAV_SORT_TO_123AV[clean] || clean;
}

function parse123avGenres(html) {
  const map = new Map();
  const re = /<a\b[^>]*href=["']([^"']*\/genres\/([^"'/?#]+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const slug = decodeURIComponent(m[2]);
    if (!slug || slug === 'genres' || slug === 'all') continue;
    const rawTxt = stripTags(m[3]);
    const txt = rawTxt.normalize ? rawTxt.normalize('NFKC') : rawTxt;
    if (!txt || txt.length > 80) continue;
    const trailing = txt.match(/^(.+?)\s+([\d,]+)$/);
    const name = trailing ? trailing[1].trim() : txt;
    const count = trailing ? trailing[2] : undefined;
    if (!map.has(slug)) {
      map.set(slug, { slug, name, count, url: `https://123av.com/ja/genres/${encodeURIComponent(slug)}` });
    }
  }
  return [...map.values()];
}

function parse123avList(html, currentPage = 1) {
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
    const rawTitle = (titleM ? stripTags(titleM[1]) : '') || alt || slug.toUpperCase();
    const title = rawTitle.normalize ? rawTitle.normalize('NFKC') : rawTitle;
    const durM = block.match(/class=["'][^"']*\bcard__dur\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const duration = durM ? stripTags(durM[1]) : '';
    const badge = slug.includes('-uncensored-leaked')
      ? '無修正リーク'
      : slug.includes('-uncensored')
        ? '無修正'
        : undefined;

    videos.push({
      slug,
      code: extractVideoCode(slug),
      title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration,
      url: `https://123av.com/ja/v/${encodeURIComponent(slug)}`,
      badge,
    });
  }

  let hasNext = /rel=["']next["']|aria-label=["']次へ["']/i.test(html);
  let maxPage = currentPage;
  const pageRe = /[?&]page=(\d+)|\bmax=["'](\d+)["']/g;
  while ((m = pageRe.exec(html)) !== null) {
    const p = parseInt(m[1] || m[2], 10);
    if (Number.isFinite(p) && p > maxPage) maxPage = p;
    if (m[1] && p > currentPage) hasNext = true;
  }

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

function parse123avEpisodes(html) {
  const m = html.match(/x-data=["']player\(JSON\.parse\((['"])([\s\S]*?)\1\)/i);
  if (!m) return [];
  try {
    const rawHtmlDecoded = m[2]
      .replace(/&quot;/g, '"')
      .replace(/&#0*39;/g, "'")
      .replace(/&amp;/g, '&');
    const jsUnescaped = rawHtmlDecoded.replace(/\\(u[0-9a-fA-F]{4}|\\|\/|'|")/g, (full, esc) => {
      if (esc === '\\') return '\\';
      if (esc === '/') return '/';
      if (esc === "'") return "'";
      if (esc === '"') return '"';
      if (esc.charAt(0) === 'u') return String.fromCharCode(parseInt(esc.slice(1), 16));
      return full;
    });
    const parsed = JSON.parse(jsUnescaped);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function parse123avDetail(html, sourceUrl) {
  const slugMatch = sourceUrl.match(/\/v\/([^/?#]+)/);
  const slug = slugMatch ? decodeURIComponent(slugMatch[1]) : 'stream';
  const code = extractVideoCode(slug);

  const h1 = html.match(/<h1[^>]*class=["'][^"']*watch__title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const rawTitle = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || code)
    .replace(/\s*[—-]\s*123AV.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  const title = rawTitle.normalize ? rawTitle.normalize('NFKC') : rawTitle;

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
        if (name && !actresses.includes(name)) actresses.push(name);
      }
    } else if (dt === 'メーカー') {
      const mTxt = stripTags(ddHtml);
      maker = mTxt.normalize ? mTxt.normalize('NFKC') : mTxt;
    } else if (dt === 'ジャンル') {
      const gRe = /<a\b[^>]*href=["']([^"']*\/genres\/([^"'/?#]+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let gm;
      while ((gm = gRe.exec(ddHtml)) !== null) {
        const gSlug = decodeURIComponent(gm[2]);
        const rawG = stripTags(gm[3]);
        const name = rawG.normalize ? rawG.normalize('NFKC') : rawG;
        if (gSlug && name && !genres.some((g) => g.slug === gSlug)) {
          genres.push({ slug: gSlug, name, url: `https://123av.com/ja/genres/${encodeURIComponent(gSlug)}` });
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
      const parsedEmbed = new URL(embedUrl);
      if (!poster) {
        const pParam = parsedEmbed.searchParams.get('poster');
        if (pParam && isSafeHttpUrl(pParam)) poster = pParam;
      }
      const hashMatch = parsedEmbed.pathname.match(/\/e\/([a-z0-9_]+)/i);
      if (!hashMatch) continue;
      const streamApi = new URL('/stream', parsedEmbed.origin);
      parsedEmbed.searchParams.forEach((v, k) => streamApi.searchParams.set(k, v));
      streamApi.searchParams.set('id', hashMatch[1]);

      const streamRes = await fetch(streamApi.toString(), {
        headers: { 'User-Agent': DEFAULT_UA, Accept: 'application/json', Referer: embedUrl },
      });
      if (!streamRes.ok) continue;
      const payload = await streamRes.json();
      const mediaUrl = payload?.media?.stream ? String(payload.media.stream).trim() : '';
      if (mediaUrl && isSafeHttpUrl(mediaUrl) && !streams.some((s) => s.url === mediaUrl)) {
        streams.push({
          label: episodes.length > 1 ? `Part ${ep.name || i + 1} (自動 HD HLS)` : '自動 (HD Multi-Bitrate HLS)',
          quality: 'auto',
          url: mediaUrl,
          type: /\.mp4(\?|$)/i.test(mediaUrl) ? 'mp4' : 'hls',
          sourceType: 'master',
          referer: `${parsedEmbed.origin}/`,
        });
      }
    } catch {}
  }

  return { slug, code, title: title || code, poster, duration, releaseDate, actresses, genres, maker, description, sourceUrl, streams };
}

async function resolveStreamsVia123av(slugOrUrl) {
  const cleanCode = extractVideoCode(slugOrUrl);
  const candidates = [];
  if (slugOrUrl.startsWith('https://123av.com/') || slugOrUrl.startsWith('https://www.123av.com/')) {
    candidates.push(slugOrUrl);
  } else {
    const slugPart = (slugOrUrl || '')
      .replace(/^https?:\/\/[^/]+/, '')
      .replace(/^\/(?:dm\d+\/)?(?:ja|en|cn)\//, '')
      .replace(/^v\//, '')
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    if (slugPart && !slugPart.includes('/')) {
      const normalized = slugPart.replace(/-uncensored-leak(?:-aaa\d+)?$/i, '-uncensored-leaked');
      candidates.push(`https://123av.com/ja/v/${encodeURIComponent(normalized)}`);
      const codeSlug = cleanCode.toLowerCase();
      if (codeSlug && codeSlug !== normalized) {
        candidates.push(`https://123av.com/ja/v/${encodeURIComponent(codeSlug)}`);
      }
    }
  }

  const tryCandidate = async (pageUrl) => {
    try {
      const pr = await fetch(pageUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://123av.com/', 'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8' } });
      if (!pr.ok) return null;
      const html = await pr.text();
      if (!html.includes('player(')) return null;
      const detail = await parse123avDetail(html, pr.url || pageUrl);
      return detail.streams.length > 0 ? detail : null;
    } catch {
      return null;
    }
  };

  for (const c of candidates) {
    const detail = await tryCandidate(c);
    if (detail) return { streams: detail.streams, detailFrom123av: detail };
  }

  try {
    const sr = await fetch(`https://123av.com/ja/search?keyword=${encodeURIComponent(cleanCode)}`, {
      headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://123av.com/', 'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8' },
    });
    if (sr.ok) {
      const parsed = parse123avList(await sr.text(), 1);
      const codeLower = cleanCode.toLowerCase();
      parsed.videos.sort((a, b) => (a.slug.toLowerCase() === codeLower ? 0 : a.code.toLowerCase() === codeLower ? 1 : 2) - (b.slug.toLowerCase() === codeLower ? 0 : b.code.toLowerCase() === codeLower ? 1 : 2));
      for (const v of parsed.videos.slice(0, 2)) {
        if (candidates.includes(v.url)) continue;
        const detail = await tryCandidate(v.url);
        if (detail) return { streams: detail.streams, detailFrom123av: detail };
      }
    }
  } catch {}

  return { streams: [], detailFrom123av: {} };
}

// --- Dean Edwards Unpacker & Standard Parsers ---
function unpackDeanEdwards(packedCode) {
  const results = [];
  const re =
    /eval\(function\(p,a,c,k,e,d\)\{[\s\S]*?\}\((['"])((?:\\.|(?!\1)[\s\S])*?)\1\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(['"])((?:\\.|(?!\5)[\s\S])*?)\5\.split\((['"])\|\7\)/g;
  const unescapeStr = (raw, q) =>
    raw.replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c === 'r' ? '\r' : c === 't' ? '\t' : c === q || c === '\\' || c === '/' ? c : c));

  let m;
  while ((m = re.exec(packedCode)) !== null) {
    try {
      const payload = unescapeStr(m[2], m[1]);
      const radix = parseInt(m[3], 10);
      const count = parseInt(m[4], 10);
      const dict = unescapeStr(m[6], m[5]).split('|');
      if (radix < 2 || radix > 62) continue;
      const enc = (n) => (n < radix ? '' : enc(Math.floor(n / radix))) + (n % radix > 35 ? String.fromCharCode((n % radix) + 29) : (n % radix).toString(36));
      const map = new Map();
      for (let i = count - 1; i >= 0; i--) if (dict[i]) map.set(enc(i), dict[i]);
      results.push(payload.replace(/\b[0-9a-zA-Z]+\b/g, (t) => map.get(t) ?? t));
    } catch {}
  }
  return results;
}

function parseNjavGenres(html, base = 'https://njavtv.com') {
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
      map.set(slug, { slug, name, count, url: toAbs(m[1], base) });
    }
  }
  return [...map.values()];
}

function parseNjavVideos(html, currentPage = 1, base = 'https://njavtv.com') {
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
      thumb = toAbs(getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'data-original') || getAttr(imgM[0], 'src'), base);
      alt = getAttr(imgM[0], 'alt');
    }
    const titleLinkM = block.match(/<a\b[^>]*class=["'][^"']*text-secondary[^"']*["'][^>]*>([\s\S]*?)<\/a>/i);
    const title = (titleLinkM ? stripTags(titleLinkM[1]) : '') || alt || slug.toUpperCase();
    const durM = stripTags(block).match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);

    seen.add(slug);
    videos.push({
      slug,
      code: extractVideoCode(slug),
      title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: durM ? durM[1] : '',
      url: toAbs(href, base),
    });
  }

  let hasNext = /rel=["']next["']/i.test(html);
  let maxPage = currentPage;
  const pageRe = /[?&]page=(\d+)/g;
  while ((m = pageRe.exec(html)) !== null) {
    const p = parseInt(m[1], 10);
    if (p > maxPage) maxPage = p;
    if (p > currentPage) hasNext = true;
  }

  return { videos, pagination: { currentPage, hasNext, hasPrev: currentPage > 1, totalPages: maxPage > currentPage ? maxPage : undefined } };
}

function extractStreamsFromHtml(html, sourceUrl = 'https://njavtv.com/') {
  const corpus = [html, ...unpackDeanEdwards(html)].join('\n');
  const streamMap = new Map();

  const rawM3u8 = /(https?:\/\/[^\s"'`<>\\]+\.m3u8(?:\?[^\s"'`<>\\]*)?)/gi;
  let m;
  while ((m = rawM3u8.exec(corpus)) !== null) {
    const u = m[1].replace(/\\\//g, '/');
    if (isSafeHttpUrl(u) && !streamMap.has(u)) {
      streamMap.set(u, {
        label: u.includes('playlist.m3u8') || u.includes('master') ? '自動 (Master Playlist)' : 'HLS Stream',
        quality: u.includes('1080') ? '1080p' : u.includes('720') ? '720p' : 'auto',
        url: u,
        type: 'hls',
        sourceType: u.includes('playlist.m3u8') ? 'master' : 'direct',
      });
    }
  }

  const surritRe = /(?:surrit\.com|nineyu\.com)[\/\\'"]+([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;
  while ((m = surritRe.exec(corpus)) !== null) {
    const u = `https://surrit.com/${m[1]}/playlist.m3u8`;
    if (!streamMap.has(u)) {
      streamMap.set(u, { label: '自動 (Master Playlist)', quality: 'auto', url: u, type: 'hls', sourceType: 'master' });
    }
  }

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || 'Video').replace(/\s*-\s*njavtv.*$/i, '').trim();
  const poster = getMeta(html, 'og:image');
  const slugM = sourceUrl.match(/\/(?:dm\d+\/)?(?:ja|en|cn)\/([^/?#]+)/);
  const slug = slugM ? slugM[1] : 'stream';

  return {
    slug,
    code: extractVideoCode(slug),
    title,
    poster: isSafeHttpUrl(poster) ? poster : '',
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: parseNjavGenres(html),
    maker: '',
    description: getMeta(html, 'description'),
    sourceUrl,
    streams: [...streamMap.values()],
  };
}

function parseTwrankList(html, currentPage = 1) {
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
    const title = (alt || txt || `Twitter 動画 #${id}`).slice(0, 140);
    const durM = txt.match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);
    seen.add(id);
    videos.push({
      slug: id,
      code: `TW-${id}`,
      title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: durM ? durM[1] : '',
      url: toAbs(m[1], 'https://twrank.net'),
      badge: `#${videos.length + 1}`,
    });
  }
  return { videos, pagination: { currentPage, hasNext: videos.length >= 16, hasPrev: currentPage > 1 } };
}

function parseTwrankDetail(html, sourceUrl) {
  const streams = [];
  const seen = new Set();
  const add = (u, label, q) => {
    const clean = (u || '').replace(/&amp;/g, '&').trim();
    if (!isSafeHttpUrl(clean) || seen.has(clean)) return;
    seen.add(clean);
    streams.push({ label, quality: q, url: clean, type: clean.includes('.m3u8') ? 'hls' : 'mp4', sourceType: 'direct' });
  };

  let m;
  const proxyRe = /https?:\/\/twrank\.net\/media\/video\?[^"'\s<>]+/gi;
  while ((m = proxyRe.exec(html)) !== null) {
    try {
      const inner = new URL(m[0].replace(/&amp;/g, '&')).searchParams.get('url');
      if (inner) add(inner, 'Twitter MP4', 'auto');
    } catch {}
  }
  const directRe = /(https?:\/\/video\.twimg\.com\/[^\s"'<>\\]+)/gi;
  while ((m = directRe.exec(html)) !== null) {
    add(m[1].replace(/\\\//g, '/'), 'Twitter MP4', 'auto');
  }

  const idM = sourceUrl.match(/\/videos\/(\d+)/);
  const id = idM ? idM[1] : 'twrank';
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || `Twitter 動画 #${id}`).replace(/\s*\|\s*twrank.*$/i, '').trim();
  return {
    slug: id,
    code: `TW-${id}`,
    title,
    poster: getMeta(html, 'og:image'),
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: [],
    maker: 'twrank.net',
    description: getMeta(html, 'description'),
    sourceUrl,
    streams,
  };
}

function parsePornhubList(html, currentPage = 1) {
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
    const thumb = imgM ? toAbs(getAttr(imgM[0], 'data-mediumthumb') || getAttr(imgM[0], 'data-thumb_url') || getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src'), 'https://jp.pornhub.com') : '';
    const titleM = block.match(/class=["']title["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
    const title = (titleM ? stripTags(titleM[1]) : getAttr(lm[0], 'title')) || vk;
    const durM = block.match(/class=["'][^"']*duration[^"']*["'][^>]*>([^<]+)</i);
    seen.add(vk);
    videos.push({
      slug: vk,
      code: `PH-${vk.slice(0, 8).toUpperCase()}`,
      title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      duration: durM ? durM[1].trim() : '',
      url: toAbs(lm[1], 'https://jp.pornhub.com'),
    });
  }
  return { videos, pagination: { currentPage, hasNext: videos.length >= 20, hasPrev: currentPage > 1 } };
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
      for (const def of data.mediaDefinitions || []) {
        const u = (def.videoUrl || '').trim();
        if (!u || u.includes('/video/get_media') || !isSafeHttpUrl(u)) continue;
        const fmt = (def.format || '').toLowerCase();
        if (fmt !== 'hls' && fmt !== 'mp4' && !u.includes('.m3u8')) continue;
        const q = Array.isArray(def.quality) ? String(def.quality[0] || 'auto') : String(def.quality || 'auto');
        const qLabel = /^\d+$/.test(q) ? `${q}p` : q;
        streamMap.set(u, { label: `${qLabel} (${fmt === 'mp4' ? 'MP4' : 'HLS'})`, quality: qLabel, url: u, type: fmt === 'mp4' ? 'mp4' : 'hls', sourceType: 'variant' });
      }
    } catch {}
  }
  const streams = [...streamMap.values()].sort((a, b) => {
    const score = (s) => (s.url.includes('ev-h.phncdn.com') ? 10000 : 0) + (parseInt(s.quality.replace(/\D/g, ''), 10) || 0);
    return score(b) - score(a);
  });
  const vk = (sourceUrl.match(/viewkey=([a-zA-Z0-9]+)/) || [])[1] || 'pornhub';
  return {
    slug: vk,
    code: `PH-${vk.slice(0, 8).toUpperCase()}`,
    title: flashTitle || getMeta(html, 'og:title') || 'Pornhub Video',
    poster: flashPoster || getMeta(html, 'og:image'),
    duration: '',
    releaseDate: '',
    actresses: [],
    genres: [],
    maker: 'Pornhub',
    description: getMeta(html, 'description'),
    sourceUrl,
    streams,
  };
}

function parseMomongaList(html, currentPage = 1) {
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
    items.push({ id, title, thumbnail: isSafeHttpUrl(thumb) ? thumb : '', url: toAbs(m[1], 'https://momon-ga.com') });
  }
  return { items, pagination: { currentPage, hasNext: /rel=["']next["']|next page-numbers/i.test(html), hasPrev: currentPage > 1 } };
}

function parseMomongaDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const re = /<img\b[^>]+>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'data-original') || getAttr(m[0], 'src');
    if (!raw || (!raw.includes('galleries/') && !raw.includes('momon-ga.me'))) continue;
    const abs = toAbs(raw, 'https://momon-ga.com');
    if (abs && isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || '漫画').replace(/\s*\|\s*モモンガッ!!.*$/i, '').trim();
  return { title, url: sourceUrl, tags: [], pageUrls, referer: 'https://momon-ga.com/' };
}

function parsePashalismList(html, currentPage = 1) {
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
    const thumb = rawThumb.startsWith('data:') ? '' : toAbs(rawThumb, 'https://pashalism.com');
    const title = (tLinkM ? decodeHtml(tLinkM[2]) : imgM ? getAttr(imgM[0], 'alt') : '') || '記事';
    seen.add(absUrl);
    items.push({ id: absUrl.split('/').filter(Boolean).pop() || `ps-${items.length + 1}`, title, thumbnail: isSafeHttpUrl(thumb) ? thumb : '', url: absUrl });
  }
  return { items, pagination: { currentPage, hasNext: /next|page\/\d+/i.test(html), hasPrev: currentPage > 1 } };
}

function parsePashalismDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const re = /<img\b[^>]+>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'data-lazy-src') || getAttr(m[0], 'data-original') || getAttr(m[0], 'src');
    if (!raw || raw.startsWith('data:')) continue;
    const abs = toAbs(raw, 'https://pashalism.com');
    const lower = abs.toLowerCase();
    if (!lower.includes('/wp-content/uploads/')) continue;
    if (lower.includes('logopashari') || lower.includes('freefont_logo') || lower.includes('pasyaa-') || /\/\d+-\d+\.png$/i.test(lower)) continue;
    if (isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (h1 ? stripTags(h1[1]) : getMeta(html, 'og:title') || 'ぱしゃりずむ').replace(/\s*[-|]\s*エロ画像ぱしゃりずむ.*$/i, '').trim();
  return { title, url: sourceUrl, tags: [], pageUrls, referer: 'https://pashalism.com/' };
}

function parseEropuruPage(html, currentPage = 1) {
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
      title: tM ? stripTags(tM[1]) : `作品 #${pkgId}`,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      url: `https://www.eropuru.com/package/${encodeURIComponent(pkgId)}`,
      label: '作品ギャラリー',
    });
  }

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const pageTitle = (h1 ? stripTags(h1[1]) : 'エロプル').replace(/\s*[-|]\s*エロ画像専門データベース.*$/i, '').trim();
  return {
    pageTitle,
    collections,
    items,
    pagination: { currentPage, hasNext: html.includes('次へ') || /[?&]p=\d+/.test(html), hasPrev: currentPage > 1 },
  };
}

function parseEropuruDetail(html, sourceUrl) {
  const pageUrls = [];
  const seen = new Set();
  const re = /<img\b[^>]+>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = getAttr(m[0], 'data-src') || getAttr(m[0], 'src');
    if (!raw || raw.startsWith('data:')) continue;
    const abs = toAbs(raw, 'https://www.eropuru.com');
    if (!/eropuru\.com\//i.test(abs) || abs.includes('-0ps.jpg')) continue;
    if (isSafeHttpUrl(abs) && !seen.has(abs)) {
      seen.add(abs);
      pageUrls.push(abs);
    }
  }
  const tM = html.match(/class=["'][^"']*dmm-box__title[^"']*["'][^>]*>([\s\S]*?)<\//i) || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  return { title: tM ? stripTags(tM[1]) : 'エロプル ギャラリー', url: sourceUrl, tags: [], pageUrls, referer: 'https://www.eropuru.com/' };
}

function parseNukibooksList(html, currentPage = 1) {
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
    const id = idM ? idM[1] : `nuki-${items.length + 1}`;
    if (seen.has(id)) continue;

    const inner = m[2];
    const imgM = inner.match(/<img\b[^>]+>/i);
    const rawThumb = imgM ? getAttr(imgM[0], 'data-src') || getAttr(imgM[0], 'src') : '';
    const thumb = toAbs(rawThumb, 'https://nukibooks.com');
    const ttlM = inner.match(/class=["'][^"']*gallery-item-ttl[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    const title = ((ttlM ? stripTags(ttlM[1]) : imgM ? getAttr(imgM[0], 'alt') : '') || `作品 #${id}`).replace(/\s+/g, ' ').trim();

    seen.add(id);
    items.push({
      id,
      title,
      thumbnail: isSafeHttpUrl(thumb) ? thumb : '',
      url: absUrl,
      label: `#${id}`,
    });
  }

  let hasNext = /<a\b[^>]*class=["'][^"']*\bnext\b/i.test(html);
  let maxPage = currentPage;
  const pagRe = /[?&]page=(\d+)/gi;
  let pm;
  while ((pm = pagRe.exec(html)) !== null) {
    const p = parseInt(pm[1], 10);
    if (p > maxPage) maxPage = p;
    if (p > currentPage) hasNext = true;
  }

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
    if (!raw || raw.startsWith('data:')) continue;
    const abs = toAbs(raw, 'https://nukibooks.com');
    if (!abs || !isSafeHttpUrl(abs)) continue;
    const lower = abs.toLowerCase();
    if (lower.includes('nukibooks.png') || lower.includes('/thumbnails/')) continue;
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
    if (name && name !== 'N/A' && !artists.includes(name)) artists.push(name);
  }

  const tags = [];
  const tagRe = /<a\b[^>]*class=["'][^"']*\btag\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = tagRe.exec(html)) !== null) {
    const nameM = m[1].match(/<span\b[^>]*class=["'][^"']*\bname\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const t = stripTags(nameM ? nameM[1] : m[1]).trim();
    if (t && t !== 'N/A' && !tags.includes(t) && tags.length < 24) tags.push(t);
  }

  return {
    title,
    url: sourceUrl,
    artist: artists.length > 0 ? artists.slice(0, 4).join(', ') : undefined,
    tags,
    pageUrls,
    referer: 'https://nukibooks.com/',
  };
}

function rewriteM3u8Manifest(manifestText, baseUrl, workerOrigin, explicitReferer = '') {
  const refSuffix = explicitReferer ? `&ref=${encodeURIComponent(explicitReferer)}` : '';
  const toProxy = (rawRef, isAttr = false) => {
    try {
      const abs = new URL(rawRef.trim(), baseUrl).toString();
      const extHint = isAttr ? '' : abs.toLowerCase().includes('.m3u8') ? '&ext=.m3u8' : '&ext=.ts';
      return `${workerOrigin}/api/hls-proxy?url=${encodeURIComponent(abs)}${extHint}${refSuffix}`;
    } catch {
      return rawRef;
    }
  };
  return manifestText
    .split(/\r?\n/)
    .map((line) => {
      const t = line.trim();
      if (!t) return line;
      if (t.startsWith('#')) {
        return line.replace(/URI="([^"]+)"/gi, (_, u) => `URI="${toProxy(u, true)}"`);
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
    if (!l.startsWith('#EXT-X-STREAM-INF:')) continue;
    const bw = parseInt((l.match(/BANDWIDTH=(\d+)/i) || [])[1] || '0', 10);
    const res = (l.match(/RESOLUTION=(\d+x\d+)/i) || [])[1] || '';
    let nextUri = '';
    for (let j = i + 1; j < lines.length; j++) {
      const c = lines[j].trim();
      if (c && !c.startsWith('#')) {
        nextUri = c;
        break;
      }
    }
    if (nextUri) {
      const height = res.includes('x') ? `${res.split('x')[1]}p` : '';
      variants.push({
        label: height ? `${height} (${res})` : bw > 0 ? `${Math.round(bw / 1000)} kbps` : 'Stream',
        resolution: res,
        bandwidth: bw,
        url: toAbs(nextUri, baseUrl),
      });
    }
  }
  return variants.sort((a, b) => b.bandwidth - a.bandwidth);
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const workerOrigin = url.origin;

    try {
      if (path === '/api/health') {
        return jsonRes({ ok: true, runtime: 'cloudflare-worker-js', hasServerFlareSolverr: false });
      }

      // --- njavtv (with seamless 123av.com + javgg.net + Recombee fallback when Worker gets 403) ---
      if (path === '/api/genres') {
        const res = await fetchTargetPage('https://njavtv.com/ja/genres', request);
        if (res.ok) {
          return jsonRes({ ok: true, genres: parseNjavGenres(res.html) });
        }
        const avRes = await fetchTargetPage('https://123av.com/ja/genres', request);
        if (avRes.ok) {
          const genres = parse123avGenres(avRes.html);
          if (genres.length > 0) return jsonRes({ ok: true, viaFallback: '123av', genres });
        }
        const jRes = await fetchTargetPage('https://javgg.net/jav/', request);
        if (jRes.ok) {
          return jsonRes({ ok: true, viaFallback: 'javgg', genres: parseJavggGenres(jRes.html) });
        }
        return jsonRes({ ok: true, viaFallback: 'curated', genres: MISSAV_CURATED_GENRES });
      }

      if (path.startsWith('/api/genres/')) {
        const slug = sanitizeSlug(decodeURIComponent(path.slice('/api/genres/'.length)));
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const sort = url.searchParams.get('sort') || '';
        const target = new URL(`https://njavtv.com/ja/genres/${encodeURIComponent(slug)}`);
        if (page > 1) target.searchParams.set('page', String(page));
        if (sort) target.searchParams.set('sort', sort);

        const res = await fetchTargetPage(target.toString(), request);
        if (res.ok) {
          const parsed = parseNjavVideos(res.html, page);
          return jsonRes({ ok: true, slug, videos: await attachBase64Thumbnails(parsed.videos, 'https://njavtv.com/', 8), pagination: parsed.pagination });
        }
        const avSlug = resolve123avGenreSlug(slug);
        const avUrl = new URL(`https://123av.com/ja/genres/${encodeURIComponent(avSlug)}`);
        if (page > 1) avUrl.searchParams.set('page', String(page));
        const avSort = resolve123avSort(sort);
        if (avSort) avUrl.searchParams.set('sort', avSort);
        const avRes = await fetchTargetPage(avUrl.toString(), request);
        if (avRes.ok) {
          const parsedAv = parse123avList(avRes.html, page);
          if (parsedAv.videos.length > 0) {
            return jsonRes({ ok: true, slug, viaFallback: '123av', videos: await attachBase64Thumbnails(parsedAv.videos, 'https://123av.com/', 8), pagination: parsedAv.pagination });
          }
        }
        const jUrl = page > 1 ? `https://javgg.net/genre/${encodeURIComponent(slug)}/page/${page}/` : `https://javgg.net/genre/${encodeURIComponent(slug)}/`;
        const jRes = await fetchTargetPage(jUrl, request);
        if (jRes.ok) {
          const parsed = parseJavggList(jRes.html, page);
          return jsonRes({ ok: true, slug, viaFallback: 'javgg', videos: await attachBase64Thumbnails(parsed.videos, 'https://javgg.net/', 8), pagination: parsed.pagination });
        }
        const rec = await browseMissavViaRecombee({ mode: 'genre', slug, page, sort });
        if (rec.videos.length > 0) {
          return jsonRes({ ok: true, slug, viaFallback: 'recombee', videos: await attachBase64Thumbnails(rec.videos, 'https://missav.ws/', 8), pagination: rec.pagination });
        }
        return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: target.toString() });
      }

      if (path === '/api/search') {
        const q = (url.searchParams.get('q') || '').trim();
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const sort = url.searchParams.get('sort') || '';
        if (!q) return jsonRes({ ok: false, error: '検索キーワードを入力してください' }, 400);

        const target = new URL(`https://njavtv.com/ja/search/${encodeURIComponent(q)}`);
        if (page > 1) target.searchParams.set('page', String(page));
        const res = await fetchTargetPage(target.toString(), request);
        if (res.ok) {
          const parsed = parseNjavVideos(res.html, page);
          return jsonRes({ ok: true, query: q, videos: await attachBase64Thumbnails(parsed.videos, 'https://njavtv.com/', 8), pagination: parsed.pagination });
        }
        const avSearch = new URL('https://123av.com/ja/search');
        avSearch.searchParams.set('keyword', q);
        if (page > 1) avSearch.searchParams.set('page', String(page));
        const avRes = await fetchTargetPage(avSearch.toString(), request);
        if (avRes.ok) {
          const parsedAv = parse123avList(avRes.html, page);
          if (parsedAv.videos.length > 0) {
            return jsonRes({ ok: true, query: q, viaFallback: '123av', videos: await attachBase64Thumbnails(parsedAv.videos, 'https://123av.com/', 8), pagination: parsedAv.pagination });
          }
        }
        const jUrl = page > 1 ? `https://javgg.net/page/${page}/?s=${encodeURIComponent(q)}` : `https://javgg.net/?s=${encodeURIComponent(q)}`;
        const jRes = await fetchTargetPage(jUrl, request);
        if (jRes.ok) {
          const parsed = parseJavggList(jRes.html, page);
          if (parsed.videos.length > 0) {
            return jsonRes({ ok: true, query: q, viaFallback: 'javgg', videos: await attachBase64Thumbnails(parsed.videos, 'https://javgg.net/', 8), pagination: parsed.pagination });
          }
        }
        const rec = await browseMissavViaRecombee({ mode: 'search', q, page, sort });
        if (rec.videos.length > 0) {
          return jsonRes({ ok: true, query: q, viaFallback: 'recombee', videos: await attachBase64Thumbnails(rec.videos, 'https://missav.ws/', 8), pagination: rec.pagination });
        }
        return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: target.toString() });
      }

      // --- MissAV (Recombee API + FlareSolverr override) ---
      if (path === '/api/sites/missav/browse') {
        const mode = url.searchParams.get('mode') || 'genres';
        const slug = url.searchParams.get('slug') || '';
        const q = (url.searchParams.get('q') || '').trim();
        const sort = url.searchParams.get('sort') || '';
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);

        if (request.headers.get('x-flaresolverr-url')?.trim()) {
          let t = `https://missav.ws/ja/genres?page=${page}`;
          if (mode === 'search' && q) t = `https://missav.ws/ja/search/${encodeURIComponent(q)}${page > 1 ? `?page=${page}` : ''}`;
          else if (mode === 'genre' && slug) t = `https://missav.ws/ja/genres/${encodeURIComponent(sanitizeSlug(slug))}${page > 1 ? `?page=${page}` : ''}`;
          const res = await fetchTargetPage(t, request);
          if (res.ok) {
            const parsed = parseNjavVideos(res.html, page, 'https://missav.ws');
            return jsonRes({
              ok: true,
              viaFlareSolverr: true,
              genres: parseNjavGenres(res.html, 'https://missav.ws'),
              videos: await attachBase64Thumbnails(parsed.videos, 'https://missav.ws/', 8),
              pagination: parsed.pagination,
            });
          }
        }

        const rec = await browseMissavViaRecombee({ mode, slug, q, page, sort });
        return jsonRes({
          ok: true,
          viaRecombee: true,
          genres: rec.genres,
          videos: await attachBase64Thumbnails(rec.videos, 'https://missav.ws/', 8),
          pagination: rec.pagination,
        });
      }

      // --- Twrank ---
      if (path === '/api/sites/twrank/list') {
        const period = url.searchParams.get('period') || 'daily';
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const t = new URL(period === 'new' ? 'https://twrank.net/new' : 'https://twrank.net/');
        if (period !== 'new' && ['daily', 'weekly', 'monthly'].includes(period)) t.searchParams.set('period', period);
        if (page > 1) t.searchParams.set('page', String(page));
        const res = await fetchTargetPage(t.toString(), request, ['twrank.net', 'www.twrank.net']);
        if (!res.ok) return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: t.toString() });
        const parsed = parseTwrankList(res.html, page);
        return jsonRes({ ok: true, videos: await attachBase64Thumbnails(parsed.videos, 'https://twrank.net/', 8), pagination: parsed.pagination });
      }

      // --- Pornhub ---
      if (path === '/api/sites/pornhub/list') {
        const q = (url.searchParams.get('q') || '').trim();
        const sort = url.searchParams.get('sort') || '';
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const t = new URL(q ? 'https://jp.pornhub.com/video/search' : page > 1 || sort ? 'https://jp.pornhub.com/video' : 'https://jp.pornhub.com/');
        if (q) t.searchParams.set('search', q);
        if (sort) t.searchParams.set('o', sort);
        if (page > 1) t.searchParams.set('page', String(page));
        const res = await fetchTargetPage(t.toString(), request, ['jp.pornhub.com', 'www.pornhub.com', 'pornhub.com']);
        if (!res.ok) return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: t.toString() });
        const parsed = parsePornhubList(res.html, page);
        return jsonRes({ ok: true, videos: await attachBase64Thumbnails(parsed.videos, 'https://jp.pornhub.com/', 8), pagination: parsed.pagination });
      }

      // --- momon-ga ---
      if (path === '/api/sites/momon-ga/list') {
        const cat = url.searchParams.get('category') || 'chin';
        const q = (url.searchParams.get('q') || '').trim();
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const baseMap = { fanzine: '/fanzine/', magazine: '/magazine/', trend: '/trend/', popularity: '/popularity/', rated: '/rated/' };
        const basePath = baseMap[cat] || '/cartoonist/chin/';
        const target = q
          ? `https://momon-ga.com/?s=${encodeURIComponent(q)}${page > 1 ? `&paged=${page}` : ''}`
          : page > 1
            ? `https://momon-ga.com${basePath}page/${page}/`
            : `https://momon-ga.com${basePath}`;
        const res = await fetchTargetPage(target, request, ['momon-ga.com', 'www.momon-ga.com']);
        if (!res.ok) return jsonRes({ ok: false, error: res.error, targetUrl: target });
        const parsed = parseMomongaList(res.html, page);
        return jsonRes({ ok: true, items: await attachBase64Thumbnails(parsed.items, 'https://momon-ga.com/', 8), pagination: parsed.pagination });
      }

      if (path === '/api/sites/momon-ga/detail') {
        const rawUrl = url.searchParams.get('url') || '';
        const v = validateExternalUrl(rawUrl, ['momon-ga.com', 'www.momon-ga.com']);
        const res = await fetchTargetPage(v.toString(), request);
        if (!res.ok) return jsonRes({ ok: false, error: res.error, targetUrl: v.toString() });
        const detail = parseMomongaDetail(res.html, res.finalUrl);
        const initialImages = await fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://momon-ga.com/');
        return jsonRes({ ok: true, manga: { ...detail, initialImages } });
      }

      // --- Hitomi.la ---
      if (path === '/api/sites/hitomi/list') {
        const category = (url.searchParams.get('category') || 'index').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        const parsed = await browseHitomi(category, q, page);
        return jsonRes({
          ok: true,
          items: await attachBase64Thumbnails(parsed.items, HITOMI_REFERER, 10, 4),
          pagination: parsed.pagination,
        });
      }
      if (path === '/api/sites/hitomi/detail') {
        const rawUrl = (url.searchParams.get('url') || url.searchParams.get('id') || '').trim();
        const id = extractHitomiId(rawUrl);
        if (!id) return jsonRes({ ok: false, error: '作品ID または URL を指定してください' }, 400);
        const [gg, info] = await Promise.all([fetchHitomiGg(), fetchHitomiGalleryInfo(id)]);
        if (!info) return jsonRes({ ok: false, error: `Hitomi.la 作品 #${id} の取得に失敗しました` }, 400);
        const pageUrls = (info.files || []).map((f) => buildHitomiPageUrl(f, gg)).filter(Boolean);
        const initialImages = await fetchImagesAsBase64Batch(pageUrls.slice(0, 8), HITOMI_REFERER);
        const tags = (info.tags || []).map((t) => (t.female ? `♀ ${t.tag}` : t.male ? `♂ ${t.tag}` : t.tag));
        const artist = (info.artists || []).map((a) => a.artist).filter(Boolean).join(', ') || (info.groups || []).map((g) => g.group).filter(Boolean).join(', ') || undefined;
        return jsonRes({
          ok: true,
          manga: {
            title: (info.japanese_title || info.title || `Gallery #${id}`).trim(),
            url: `https://hitomi.la/reader/${id}.html`,
            artist,
            tags,
            pageUrls,
            initialImages,
            referer: HITOMI_REFERER,
          },
        });
      }

      // --- NukiBooks ---
      if (path === '/api/sites/nukibooks/list') {
        const category = (url.searchParams.get('category') || '').trim();
        const sortType = (url.searchParams.get('type') || '').trim();
        const q = (url.searchParams.get('q') || '').trim();
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);

        let target = 'https://nukibooks.com/';
        if (q) {
          const u = new URL('https://nukibooks.com/articles/search');
          u.searchParams.set('keyword', q);
          if (page > 1) u.searchParams.set('page', String(page));
          target = u.toString();
        } else if (category === 'trend') {
          target = 'https://nukibooks.com/articles/trend';
        } else if (category === 'rank') {
          target = 'https://nukibooks.com/articles/rank';
        } else if (/^[124]$/.test(category)) {
          const u = new URL(`https://nukibooks.com/categories/${category}`);
          if (sortType === 'popular') u.searchParams.set('type', 'popular');
          if (page > 1) u.searchParams.set('page', String(page));
          target = u.toString();
        }

        const res = await fetchTargetPage(target, request, ['nukibooks.com', 'www.nukibooks.com']);
        if (!res.ok) return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: target });
        const parsed = parseNukibooksList(res.html, page);
        return jsonRes({ ok: true, items: await attachBase64Thumbnails(parsed.items, 'https://nukibooks.com/', 8), pagination: parsed.pagination });
      }

      if (path === '/api/sites/nukibooks/detail') {
        const rawUrl = (url.searchParams.get('url') || '').trim();
        const rawId = (url.searchParams.get('id') || '').trim();
        const target = rawUrl || (/^\d+$/.test(rawId) ? `https://nukibooks.com/articles/${rawId}` : '');
        if (!target) return jsonRes({ ok: false, error: '作品ページ URL または ID を指定してください' }, 400);
        const v = validateExternalUrl(target, ['nukibooks.com', 'www.nukibooks.com']);
        const res = await fetchTargetPage(v.toString(), request, ['nukibooks.com', 'www.nukibooks.com']);
        if (!res.ok) return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: v.toString() });
        const detail = parseNukibooksDetail(res.html, res.finalUrl);
        const initialImages = await fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://nukibooks.com/');
        return jsonRes({ ok: true, manga: { ...detail, initialImages } });
      }

      // --- Pashalism ---
      if (path === '/api/sites/pashalism/list') {
        const cat = (url.searchParams.get('category') || '').replace(/^\/+|\/+$/g, '');
        const q = (url.searchParams.get('q') || '').trim();
        const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
        let target = page > 1 ? `https://pashalism.com/page/${page}/` : 'https://pashalism.com/';
        if (q) target = `${target}?s=${encodeURIComponent(q)}`;
        else if (cat) target = page > 1 ? `https://pashalism.com/category/${cat}/page/${page}/` : `https://pashalism.com/category/${cat}/`;
        const res = await fetchTargetPage(target, request, ['pashalism.com', 'www.pashalism.com']);
        if (!res.ok) return jsonRes({ ok: false, error: res.error, targetUrl: target });
        const parsed = parsePashalismList(res.html, page);
        return jsonRes({ ok: true, items: await attachBase64Thumbnails(parsed.items, 'https://pashalism.com/', 8), pagination: parsed.pagination });
      }

      if (path === '/api/sites/pashalism/detail') {
        const rawUrl = url.searchParams.get('url') || '';
        const v = validateExternalUrl(rawUrl, ['pashalism.com', 'www.pashalism.com']);
        const res = await fetchTargetPage(v.toString(), request);
        if (!res.ok) return jsonRes({ ok: false, error: res.error, targetUrl: v.toString() });
        const detail = parsePashalismDetail(res.html, res.finalUrl);
        const initialImages = await fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://pashalism.com/');
        return jsonRes({ ok: true, manga: { ...detail, initialImages } });
      }

      // --- Eropuru ---
      if (path === '/api/sites/eropuru/list') {
        const rawPath = (url.searchParams.get('path') || '/').trim();
        const page = Math.max(1, parseInt(url.searchParams.get('p') || '1', 10) || 1);
        const sort = (url.searchParams.get('s') || '').trim();
        const full = rawPath.startsWith('https://') ? rawPath : `https://www.eropuru.com${rawPath.startsWith('/') ? rawPath : '/' + rawPath}`;
        const v = validateExternalUrl(full, ['www.eropuru.com', 'eropuru.com']);
        if (page > 1) v.searchParams.set('p', String(page));
        if (/^[1-4]$/.test(sort)) v.searchParams.set('s', sort);
        const res = await fetchTargetPage(v.toString(), request);
        if (!res.ok) return jsonRes({ ok: false, error: res.error, targetUrl: v.toString() });
        const parsed = parseEropuruPage(res.html, page);
        return jsonRes({
          ok: true,
          pageTitle: parsed.pageTitle,
          currentPath: new URL(res.finalUrl).pathname,
          collections: await attachBase64Thumbnails(parsed.collections.slice(0, 8), 'https://www.eropuru.com/', 8),
          items: await attachBase64Thumbnails(parsed.items, 'https://www.eropuru.com/', 8),
          pagination: parsed.pagination,
        });
      }

      if (path === '/api/sites/eropuru/detail') {
        const rawUrl = url.searchParams.get('url') || '';
        const v = validateExternalUrl(rawUrl, ['www.eropuru.com', 'eropuru.com']);
        const res = await fetchTargetPage(v.toString(), request);
        if (!res.ok) return jsonRes({ ok: false, error: res.error, targetUrl: v.toString() });
        const detail = parseEropuruDetail(res.html, res.finalUrl);
        const initialImages = await fetchImagesAsBase64Batch(detail.pageUrls.slice(0, 8), 'https://www.eropuru.com/');
        return jsonRes({ ok: true, manga: { ...detail, initialImages } });
      }

      // --- Batch Base64 Pages ---
      if (path === '/api/manga/pages' && request.method === 'POST') {
        const body = await request.json();
        const urls = Array.isArray(body?.urls) ? body.urls.slice(0, 12).filter((u) => isSafeHttpUrl(u)) : [];
        const referer = typeof body?.referer === 'string' && body.referer.startsWith('https://') ? body.referer : 'https://momon-ga.com/';
        const images = await fetchImagesAsBase64Batch(urls, referer);
        return jsonRes({ ok: true, images });
      }

      // --- Video Detail & Stream Extraction ---
      if (path === '/api/video') {
        const site = (url.searchParams.get('site') || '').toLowerCase();
        const slug = url.searchParams.get('slug') || '';
        const rawUrl = url.searchParams.get('url') || '';
        let targetUrl = rawUrl;
        if (!targetUrl && slug) {
          const s = sanitizeSlug(slug);
          if (site === 'missav') targetUrl = `https://missav.ws/ja/${encodeURIComponent(s)}`;
          else if (site === 'twrank') targetUrl = `https://twrank.net/videos/${encodeURIComponent(s)}`;
          else if (site === 'pornhub') targetUrl = `https://jp.pornhub.com/view_video.php?viewkey=${encodeURIComponent(s)}`;
          else targetUrl = `https://njavtv.com/ja/${encodeURIComponent(s)}`;
        }
        if (!targetUrl) return jsonRes({ ok: false, error: 'slug または url を指定してください' }, 400);

        const hasSolver = Boolean(request.headers.get('x-flaresolverr-url')?.trim());
        const isMissav = site === 'missav' || targetUrl.includes('missav.');
        const isNjav = site === 'njavtv' || targetUrl.includes('njavtv.');

        const res =
          isMissav && !hasSolver
            ? { ok: false, status: 403, cloudflareBlocked: true, error: 'missav.ws blocked' }
            : await fetchTargetPage(targetUrl, request);

        if (!res.ok) {
          if (isMissav || isNjav) {
            const slugCandidate = slug || targetUrl.split('/').pop() || '';
            const code = extractVideoCode(slugCandidate);
            const [meta, avRes] = await Promise.all([
              lookupMissavMetaViaRecombee(slugCandidate),
              resolveStreamsVia123av(slugCandidate),
            ]);
            let streams = avRes.streams;
            let javggRes = { streams: [], detailFromJavgg: {} };
            if (streams.length === 0) {
              javggRes = await resolveStreamsViaJavgg(slugCandidate);
              streams = javggRes.streams;
            }
            if (streams.length > 0) {
              const avDetail = avRes.detailFrom123av || {};
              let poster = meta?.poster || avDetail.poster || javggRes.detailFromJavgg.poster || '';
              if (poster) {
                const posterRef = poster.includes('123av.') ? 'https://123av.com/' : 'https://missav.ws/';
                const b64 = await fetchImageAsBase64(poster, posterRef);
                if (b64) poster = b64;
              }
              return jsonRes({
                ok: true,
                viaFallback: true,
                video: {
                  slug: slugCandidate || code.toLowerCase(),
                  code,
                  title: meta?.title || avDetail.title || javggRes.detailFromJavgg.title || code,
                  poster,
                  duration: meta?.duration || avDetail.duration || '',
                  releaseDate: meta?.releaseDate || avDetail.releaseDate || '',
                  actresses: (meta?.actresses?.length ? meta.actresses : avDetail.actresses) || [],
                  genres: (meta?.genres?.length ? meta.genres : avDetail.genres?.length ? avDetail.genres : javggRes.detailFromJavgg.genres) || [],
                  maker: meta?.maker || avDetail.maker || '',
                  description: avDetail.description || '',
                  sourceUrl: targetUrl,
                  streams,
                },
              });
            }
          }
          return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl });
        }

        const host = new URL(res.finalUrl).hostname.toLowerCase();
        let detail;
        let imgRef = 'https://njavtv.com/';
        if (host.includes('123av.')) {
          detail = await parse123avDetail(res.html, res.finalUrl);
          imgRef = 'https://123av.com/';
        } else if (host.includes('twrank.net')) {
          detail = parseTwrankDetail(res.html, res.finalUrl);
          imgRef = 'https://twrank.net/';
        } else if (host.includes('pornhub.com')) {
          detail = parsePornhubDetail(res.html, res.finalUrl);
          imgRef = 'https://jp.pornhub.com/';
          for (let attempt = 0; attempt < 4; attempt++) {
            const p0 = detail.streams[0];
            if (!p0 || !p0.url.includes('hv-h.phncdn.com')) break;
            const probe = await fetch(p0.url, { headers: { 'User-Agent': DEFAULT_UA } });
            if (probe.ok) break;
            const retry = await fetchTargetPage(targetUrl, request);
            if (!retry.ok) break;
            detail = parsePornhubDetail(retry.html, retry.finalUrl);
          }
        } else {
          detail = extractStreamsFromHtml(res.html, res.finalUrl);
          if (host.includes('missav')) imgRef = 'https://missav.ws/';
        }
        if (detail.poster) {
          const b64 = await fetchImageAsBase64(detail.poster, imgRef);
          if (b64) detail.poster = b64;
        }
        return jsonRes({ ok: true, video: detail });
      }

      // --- Extract URL / HTML ---
      if (path === '/api/extract' && request.method === 'POST') {
        const body = await request.json();
        const rawUrl = (body?.url || '').trim();
        const rawHtml = body?.html || '';
        if (rawHtml.trim()) {
          const detail = extractStreamsFromHtml(rawHtml, rawUrl || 'https://njavtv.com/');
          return jsonRes({ ok: true, mode: 'html', video: detail, genres: parseNjavGenres(rawHtml), videos: [] });
        }
        const v = validateExternalUrl(rawUrl);
        if (v.pathname.toLowerCase().includes('.m3u8')) {
          return jsonRes({
            ok: true,
            mode: 'direct_m3u8',
            video: { slug: 'direct-hls', code: 'HLS', title: v.hostname, poster: '', duration: '', releaseDate: '', actresses: [], genres: [], maker: '', description: '', sourceUrl: v.toString(), streams: [{ label: 'Direct HLS', quality: 'auto', url: v.toString(), type: 'hls', sourceType: 'direct' }] },
            genres: [],
            videos: [],
          });
        }
        const res = await fetchTargetPage(v.toString(), request);
        if (!res.ok) {
          const h = v.hostname.toLowerCase();
          if (h.includes('missav.') || h.includes('njavtv.')) {
            const slugCandidate = v.pathname.split('/').filter(Boolean).pop() || '';
            const code = extractVideoCode(slugCandidate);
            const [meta, avRes] = await Promise.all([lookupMissavMetaViaRecombee(slugCandidate), resolveStreamsVia123av(slugCandidate)]);
            let streams = avRes.streams;
            let javggRes = { streams: [], detailFromJavgg: {} };
            if (streams.length === 0) {
              javggRes = await resolveStreamsViaJavgg(slugCandidate);
              streams = javggRes.streams;
            }
            if (streams.length > 0) {
              const avDetail = avRes.detailFrom123av || {};
              return jsonRes({
                ok: true,
                mode: 'url',
                video: {
                  slug: slugCandidate || code.toLowerCase(),
                  code,
                  title: meta?.title || avDetail.title || javggRes.detailFromJavgg.title || code,
                  poster: meta?.poster || avDetail.poster || javggRes.detailFromJavgg.poster || '',
                  duration: meta?.duration || avDetail.duration || '',
                  releaseDate: meta?.releaseDate || avDetail.releaseDate || '',
                  actresses: (meta?.actresses?.length ? meta.actresses : avDetail.actresses) || [],
                  genres: (meta?.genres?.length ? meta.genres : avDetail.genres?.length ? avDetail.genres : javggRes.detailFromJavgg.genres) || [],
                  maker: meta?.maker || avDetail.maker || '',
                  description: avDetail.description || '',
                  sourceUrl: v.toString(),
                  streams,
                },
                genres: [],
                videos: [],
              });
            }
          }
          return jsonRes({ ok: false, cloudflareBlocked: res.cloudflareBlocked, error: res.error, targetUrl: v.toString() });
        }
        const host = new URL(res.finalUrl).hostname.toLowerCase();
        const detail = host.includes('123av.')
          ? await parse123avDetail(res.html, res.finalUrl)
          : host.includes('twrank.net')
            ? parseTwrankDetail(res.html, res.finalUrl)
            : host.includes('pornhub.com')
              ? parsePornhubDetail(res.html, res.finalUrl)
              : extractStreamsFromHtml(res.html, res.finalUrl);
        return jsonRes({ ok: true, mode: 'url', video: detail, genres: [], videos: [] });
      }

      // --- Image Proxy ---
      if (path === '/api/image-proxy') {
        const target = validateExternalUrl(url.searchParams.get('url') || '');
        const hostL = target.hostname.toLowerCase();
        const ref = url.searchParams.get('referer') || (hostL.includes('gold-usergeneratedcontent.net') || hostL.includes('hitomi.la') ? HITOMI_REFERER : '');
        const hdrs = { 'User-Agent': DEFAULT_UA, Accept: 'image/*,*/*;q=0.8' };
        if (ref) hdrs.Referer = ref;
        const r = await fetch(target.toString(), { headers: hdrs, redirect: 'follow' });
        if (!r.ok) return new Response('Image error', { status: r.status, headers: CORS_HEADERS });
        return new Response(r.body, {
          status: 200,
          headers: { 'Content-Type': r.headers.get('content-type') || 'image/jpeg', 'Cache-Control': 'public, max-age=86400', ...CORS_HEADERS },
        });
      }

      // --- HLS Proxy (with Referer/Origin + PNG-header strip) ---
      if (path === '/api/hls-proxy') {
        const target = validateExternalUrl(url.searchParams.get('url') || '');
        const refRaw = (url.searchParams.get('ref') || '').trim();
        const hdrs = { 'User-Agent': request.headers.get('x-custom-ua') || DEFAULT_UA, Accept: '*/*' };
        applyStreamHostHeaders(hdrs, target.toString(), refRaw);
        const range = request.headers.get('range');
        if (range) hdrs.Range = range;

        const r = await fetch(target.toString(), { headers: hdrs, redirect: 'follow' });
        const ct = (r.headers.get('content-type') || '').toLowerCase();
        const finalUrl = r.url || target.toString();
        const buf = await r.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const prefix = new TextDecoder().decode(bytes.subarray(0, 16));
        const isM3u8 = ct.includes('mpegurl') || ct.includes('m3u') || finalUrl.toLowerCase().includes('.m3u8') || prefix.startsWith('#EXTM3U');

        if (isM3u8) {
          const text = new TextDecoder().decode(bytes);
          return new Response(rewriteM3u8Manifest(text, finalUrl, workerOrigin, refRaw), {
            status: r.status,
            headers: { 'Content-Type': 'application/vnd.apple.mpegurl; charset=utf-8', 'Cache-Control': 'no-cache', ...CORS_HEADERS },
          });
        }

        const stripped = stripDisguisedPngHeader(bytes);
        const outBytes = stripped.bytes;
        const outCt =
          stripped.stripped || (ct.startsWith('image/') && outBytes[0] === 0x47)
            ? 'video/mp2t'
            : ct || 'application/octet-stream';

        const respHdrs = { 'Content-Type': outCt, 'Cache-Control': 'public, max-age=3600', ...CORS_HEADERS };
        if (r.headers.get('content-range')) respHdrs['Content-Range'] = r.headers.get('content-range');
        if (r.headers.get('accept-ranges')) respHdrs['Accept-Ranges'] = r.headers.get('accept-ranges');
        return new Response(outBytes, { status: r.status === 206 ? 206 : r.status, headers: respHdrs });
      }

      // --- HLS Variants ---
      if (path === '/api/hls-variants') {
        const target = validateExternalUrl(url.searchParams.get('url') || '');
        const refRaw = (url.searchParams.get('ref') || '').trim();
        const hdrs = { 'User-Agent': request.headers.get('x-custom-ua') || DEFAULT_UA };
        applyStreamHostHeaders(hdrs, target.toString(), refRaw);
        const r = await fetch(target.toString(), { headers: hdrs, redirect: 'follow' });
        if (!r.ok) return jsonRes({ ok: false, variants: [] });
        const text = await r.text();
        return jsonRes({ ok: true, variants: parseHlsMasterVariants(text, r.url || target.toString()) });
      }

      return jsonRes({ ok: false, error: 'Not Found' }, 404);
    } catch (err) {
      return jsonRes({ ok: false, error: err?.message || 'Worker Error' }, 400);
    }
  },
};
