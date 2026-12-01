import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Film,
  FolderSearch,
  ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  DownloadQueueItem,
  GenreItem,
  MangaCardItem,
  NovelCardItem,
  PaginationInfo,
  SiteId,
  VideoCardItem,
} from '../types';
import { buildApiUrl } from '../utils/apiBase';

const SAFE_BASE64_IMAGE_RE =
  /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;

function resolveThumbnailSrc(src: string, apiBaseUrl: string): string {
  if (!src) return '';
  if (SAFE_BASE64_IMAGE_RE.test(src)) return src;
  if (src.startsWith('https://') || src.startsWith('http://')) {
    return buildApiUrl(`/api/image-proxy?url=${encodeURIComponent(src)}`, apiBaseUrl);
  }
  return '';
}

function MediaThumbnail({
  src,
  alt,
  code,
  portrait = false,
  apiBaseUrl,
}: {
  src: string;
  alt: string;
  code: string;
  portrait?: boolean;
  apiBaseUrl: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveThumbnailSrc(src, apiBaseUrl);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`${
          portrait ? 'aspect-[3/4]' : 'aspect-video'
        } w-full rounded-lg bg-[#16161C] border border-zinc-800/80 flex flex-col items-center justify-center p-4 text-center`}
      >
        {portrait ? (
          <BookOpen className="w-7 h-7 text-zinc-600 mb-2" />
        ) : (
          <Film className="w-7 h-7 text-zinc-600 mb-2" />
        )}
        <span className="text-xs font-mono text-zinc-400">{code}</span>
      </div>
    );
  }

  return (
    <div
      className={`${
        portrait ? 'aspect-[3/4]' : 'aspect-video'
      } w-full overflow-hidden rounded-lg bg-[#121216] border border-zinc-800/80`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
      />
    </div>
  );
}

const NJAV_SORT_OPTIONS = [
  { value: '', label: '標準 / 新着' },
  { value: 'released_at', label: '配信日順' },
  { value: 'today_views', label: '今日の人気' },
  { value: 'weekly_views', label: '週間人気' },
  { value: 'monthly_views', label: '月間人気' },
  { value: 'saved', label: 'お気に入り数' },
];

const PORNHUB_SORT_OPTIONS = [
  { value: '', label: 'おすすめ / トップ' },
  { value: 'ht', label: '人気上昇' },
  { value: 'mv', label: '再生数順' },
  { value: 'tr', label: '高評価' },
  { value: 'cm', label: '最新' },
];

const TWRANK_PERIODS = [
  { value: 'daily', label: '日間ランキング' },
  { value: 'weekly', label: '週間ランキング' },
  { value: 'monthly', label: '月間ランキング' },
  { value: 'new', label: '新着動画' },
];

const MOMONGA_CATEGORIES = [
  { value: 'chin', label: '作家: chin' },
  { value: 'fanzine', label: '同人誌' },
  { value: 'magazine', label: '商業誌' },
  { value: 'trend', label: '急上昇' },
  { value: 'popularity', label: '人気' },
  { value: 'rated', label: '高評価' },
];

const HITOMI_CATEGORIES = [
  { value: 'index', label: '新着 (日本語)' },
  { value: 'popular_today', label: '今日人気' },
  { value: 'popular_week', label: '週間人気' },
  { value: 'popular_month', label: '月間人気' },
  { value: 'doujinshi', label: '同人誌' },
  { value: 'manga', label: '商業漫画' },
  { value: 'artistcg', label: 'CG集' },
];

const NUKIBOOKS_CATEGORIES = [
  { value: '', label: 'ホーム' },
  { value: '4', label: 'エロ漫画' },
  { value: '2', label: '同人誌' },
  { value: '1', label: 'アーティストCG' },
  { value: 'trend', label: 'トレンドTOP100' },
  { value: 'rank', label: '人気TOP100' },
];

const NUKIBOOKS_SORTS = [
  { value: '', label: '新着順' },
  { value: 'popular', label: '人気順' },
];

const PASHALISM_CATEGORIES = [
  { value: '', label: '新着' },
  { value: 'oppai', label: 'おっぱい' },
  { value: 'manko', label: 'まんこ' },
  { value: 'sirigazou', label: 'お尻' },
  { value: 'hutomomo', label: '太もも' },
  { value: 'tousatsugazou/munechira', label: '胸チラ' },
  { value: 'tousatsugazou/panchira', label: 'パンチラ' },
  { value: 'cosplay', label: 'コスプレ' },
];

const EROPURU_GENRES = [
  { path: '/', label: 'オススメ特集' },
  { path: '/janru/mature.html', label: '熟女' },
  { path: '/janru/boobs.html', label: '巨乳' },
  { path: '/janru/creampie.html', label: '中出し' },
  { path: '/janru/housewife.html', label: '人妻' },
  { path: '/janru/amateur.html', label: '素人' },
  { path: '/janru/lolita.html', label: '美少女' },
  { path: '/janru/jk.html', label: 'JK' },
  { path: '/janru/fetish.html', label: 'フェチ' },
  { path: '/janru/slender.html', label: 'スレンダー' },
  { path: '/janru/fellatio.html', label: 'フェラ' },
  { path: '/janru/sm.html', label: 'SM' },
];

const EROPURU_SORTS = [
  { value: '', label: 'おすすめ新着' },
  { value: '2', label: '月間ランキング' },
  { value: '3', label: '年間ランキング' },
  { value: '4', label: '全期間ランキング' },
];

const HKEN_MODES = [
  { value: 'new', label: '新着・TOP' },
  { value: 'ranking', label: '人気ランキング' },
  { value: 'yesterday', label: '昨日ランキング' },
];

const MINH_CATEGORIES = [
  { value: '', label: 'すべて' },
  { value: 'hitoduma', label: '人妻・熟女' },
  { value: 'hurin', label: '不倫・浮気' },
  { value: 'chikan', label: '痴漢・露出' },
  { value: 'jk', label: '学生・JK' },
  { value: 'lewd', label: '淫乱・ハード' },
];

const SITE_TABS: Array<{ id: SiteId; label: string }> = [
  { id: 'missav', label: 'MissAV' },
  { id: 'xvideos', label: 'XVideos' },
  { id: 'jable', label: 'Jable.tv' },
  { id: 'xszav', label: 'XSZ-AV' },
  { id: 'twrank', label: 'Twrank' },
  { id: 'momonga', label: 'momon-ga' },
  { id: 'hitomi', label: 'Hitomi.la' },
  { id: 'nukibooks', label: 'NukiBooks' },
  { id: 'pashalism', label: 'ぱしゃりずむ' },
  { id: 'eropuru', label: 'エロプル' },
  { id: 'nijigazo', label: '虹画像' },
  { id: 'hken', label: 'エチケン' },
  { id: 'minh', label: 'min-h' },
  { id: 'pornhub', label: 'Pornhub' },
  { id: 'njavtv', label: 'njavtv' },
];

interface SiteBrowserViewProps {
  activeSite: SiteId;
  onSelectSite: (site: SiteId) => void;
  apiBaseUrl: string;
  // Shared
  queue: DownloadQueueItem[];
  onPlayVideo: (site: SiteId, video: VideoCardItem) => void;
  onEnqueueVideo: (site: SiteId, video: VideoCardItem) => void;
  // MissAV
  missavGenres: GenreItem[];
  missavSelectedGenre: GenreItem | null;
  missavVideos: VideoCardItem[];
  missavPagination: PaginationInfo;
  missavSort: string;
  missavQuery: string;
  loadingMissav: boolean;
  onLoadMissav: (opts: {
    mode?: 'genres' | 'genre' | 'search';
    genre?: GenreItem | null;
    q?: string;
    page?: number;
    sort?: string;
  }) => void;
  // njavtv
  njavGenres: GenreItem[];
  njavSelectedGenre: GenreItem | null;
  njavVideos: VideoCardItem[];
  njavPagination: PaginationInfo;
  njavSort: string;
  njavQuery: string;
  loadingNjavGenres: boolean;
  loadingNjavVideos: boolean;
  onRefreshNjavGenres: () => void;
  onLoadNjavGenreVideos: (genre: GenreItem, page?: number, sort?: string) => void;
  onSearchNjav: (q: string, page?: number, sort?: string) => void;
  // Twrank
  twrankPeriod: string;
  twrankVideos: VideoCardItem[];
  twrankPagination: PaginationInfo;
  loadingTwrank: boolean;
  onLoadTwrank: (period: string, page?: number) => void;
  // Pornhub
  pornhubSort: string;
  pornhubQuery: string;
  pornhubVideos: VideoCardItem[];
  pornhubPagination: PaginationInfo;
  loadingPornhub: boolean;
  onLoadPornhub: (opts: { q?: string; sort?: string; page?: number }) => void;
  // momon-ga
  momongaCategory: string;
  momongaQuery: string;
  momongaItems: MangaCardItem[];
  momongaPagination: PaginationInfo;
  loadingMomonga: boolean;
  onLoadMomonga: (opts: { category?: string; q?: string; page?: number }) => void;
  // hitomi
  hitomiCategory: string;
  hitomiQuery: string;
  hitomiItems: MangaCardItem[];
  hitomiPagination: PaginationInfo;
  loadingHitomi: boolean;
  onLoadHitomi: (opts: { category?: string; q?: string; page?: number }) => void;
  // nukibooks
  nukibooksCategory: string;
  nukibooksType: string;
  nukibooksQuery: string;
  nukibooksItems: MangaCardItem[];
  nukibooksPagination: PaginationInfo;
  loadingNukibooks: boolean;
  onLoadNukibooks: (opts: {
    category?: string;
    type?: string;
    q?: string;
    page?: number;
  }) => void;
  // pashalism
  pashalismCategory: string;
  pashalismQuery: string;
  pashalismItems: MangaCardItem[];
  pashalismPagination: PaginationInfo;
  loadingPashalism: boolean;
  onLoadPashalism: (opts: { category?: string; q?: string; page?: number }) => void;
  // eropuru
  eropuruPath: string;
  eropuruTitle: string;
  eropuruSort: string;
  eropuruCollections: MangaCardItem[];
  eropuruItems: MangaCardItem[];
  eropuruPagination: PaginationInfo;
  loadingEropuru: boolean;
  onLoadEropuru: (opts: { path?: string; p?: number; s?: string }) => void;
  // Shared Base64 gallery opener
  onOpenGallery: (
    site: 'momonga' | 'hitomi' | 'nukibooks' | 'pashalism' | 'eropuru',
    item: MangaCardItem,
  ) => void;
  // xvideos
  xvideosQuery: string;
  xvideosVideos: VideoCardItem[];
  xvideosPagination: PaginationInfo;
  loadingXvideos: boolean;
  onLoadXvideos: (opts: { q?: string; page?: number }) => void;
  // jable
  jableQuery: string;
  jableVideos: VideoCardItem[];
  jablePagination: PaginationInfo;
  loadingJable: boolean;
  onLoadJable: (opts: { q?: string; page?: number }) => void;
  // xszav
  xszavQuery: string;
  xszavVideos: VideoCardItem[];
  xszavPagination: PaginationInfo;
  loadingXszav: boolean;
  onLoadXszav: (opts: { q?: string; page?: number }) => void;
  // nijigazo
  nijigazoQuery: string;
  nijigazoItems: MangaCardItem[];
  nijigazoPagination: PaginationInfo;
  loadingNijigazo: boolean;
  onLoadNijigazo: (opts: { q?: string; page?: number }) => void;
  onOpenNijigazo: (item: MangaCardItem) => void;
  // hken
  hkenMode: string;
  hkenQuery: string;
  hkenItems: NovelCardItem[];
  hkenPagination: PaginationInfo;
  loadingHken: boolean;
  onLoadHken: (opts: { mode?: string; q?: string; page?: number }) => void;
  // minh
  minhCategory: string;
  minhQuery: string;
  minhItems: NovelCardItem[];
  minhPagination: PaginationInfo;
  loadingMinh: boolean;
  onLoadMinh: (opts: { category?: string; q?: string; page?: number }) => void;
  // Shared Novel opener
  onOpenNovel: (site: 'hken' | 'minh', item: NovelCardItem) => void;
}

export function SiteBrowserView({
  activeSite,
  onSelectSite,
  apiBaseUrl,
  queue,
  onPlayVideo,
  onEnqueueVideo,
  missavGenres,
  missavSelectedGenre,
  missavVideos,
  missavPagination,
  missavSort,
  missavQuery,
  loadingMissav,
  onLoadMissav,
  njavGenres,
  njavSelectedGenre,
  njavVideos,
  njavPagination,
  njavSort,
  njavQuery,
  loadingNjavGenres,
  loadingNjavVideos,
  onRefreshNjavGenres,
  onLoadNjavGenreVideos,
  onSearchNjav,
  twrankPeriod,
  twrankVideos,
  twrankPagination,
  loadingTwrank,
  onLoadTwrank,
  pornhubSort,
  pornhubQuery,
  pornhubVideos,
  pornhubPagination,
  loadingPornhub,
  onLoadPornhub,
  momongaCategory,
  momongaQuery,
  momongaItems,
  momongaPagination,
  loadingMomonga,
  onLoadMomonga,
  hitomiCategory,
  hitomiQuery,
  hitomiItems,
  hitomiPagination,
  loadingHitomi,
  onLoadHitomi,
  nukibooksCategory,
  nukibooksType,
  nukibooksQuery,
  nukibooksItems,
  nukibooksPagination,
  loadingNukibooks,
  onLoadNukibooks,
  pashalismCategory,
  pashalismQuery,
  pashalismItems,
  pashalismPagination,
  loadingPashalism,
  onLoadPashalism,
  eropuruPath,
  eropuruTitle,
  eropuruSort,
  eropuruCollections,
  eropuruItems,
  eropuruPagination,
  loadingEropuru,
  onLoadEropuru,
  onOpenGallery,
  xvideosQuery,
  xvideosVideos,
  xvideosPagination,
  loadingXvideos,
  onLoadXvideos,
  jableQuery,
  jableVideos,
  jablePagination,
  loadingJable,
  onLoadJable,
  xszavQuery,
  xszavVideos,
  xszavPagination,
  loadingXszav,
  onLoadXszav,
  nijigazoQuery,
  nijigazoItems,
  nijigazoPagination,
  loadingNijigazo,
  onLoadNijigazo,
  onOpenNijigazo,
  hkenMode,
  hkenQuery,
  hkenItems,
  hkenPagination,
  loadingHken,
  onLoadHken,
  minhCategory,
  minhQuery,
  minhItems,
  minhPagination,
  loadingMinh,
  onLoadMinh,
  onOpenNovel,
}: SiteBrowserViewProps) {
  const [genreFilter, setGenreFilter] = useState('');
  const [searchDraft, setSearchDraft] = useState('');

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchDraft.trim();
    if (activeSite === 'missav') {
      if (q) onLoadMissav({ mode: 'search', q, page: 1, sort: missavSort });
      else onLoadMissav({ mode: 'genres', page: 2, sort: missavSort });
    } else if (activeSite === 'njavtv') {
      if (q) onSearchNjav(q, 1, njavSort);
    } else if (activeSite === 'xvideos') {
      onLoadXvideos({ q, page: 1 });
    } else if (activeSite === 'jable') {
      onLoadJable({ q, page: 1 });
    } else if (activeSite === 'xszav') {
      onLoadXszav({ q, page: 1 });
    } else if (activeSite === 'pornhub') {
      onLoadPornhub({ q, sort: pornhubSort, page: 1 });
    } else if (activeSite === 'momonga') {
      onLoadMomonga({ category: momongaCategory, q, page: 1 });
    } else if (activeSite === 'hitomi') {
      onLoadHitomi({ category: hitomiCategory, q, page: 1 });
    } else if (activeSite === 'nukibooks') {
      onLoadNukibooks({ category: nukibooksCategory, type: nukibooksType, q, page: 1 });
    } else if (activeSite === 'pashalism') {
      onLoadPashalism({ category: pashalismCategory, q, page: 1 });
    } else if (activeSite === 'nijigazo') {
      onLoadNijigazo({ q, page: 1 });
    } else if (activeSite === 'hken') {
      onLoadHken({ mode: hkenMode, q, page: 1 });
    } else if (activeSite === 'minh') {
      onLoadMinh({ category: minhCategory, q, page: 1 });
    }
  };

  const renderVideoGrid = (
    site: SiteId,
    videos: VideoCardItem[],
    loading: boolean,
    pagination: PaginationInfo,
    onPageChange: (nextPage: number) => void,
    emptyText: string,
  ) => {
    if (loading) {
      return (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
          <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
          <span className="text-sm">動画リストを取得中...</span>
        </div>
      );
    }

    if (videos.length === 0) {
      return (
        <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
          <FolderSearch className="w-8 h-8 text-zinc-600 mx-auto" />
          <p className="text-sm text-zinc-300">{emptyText}</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {videos.map((video) => {
            const queuedItem = queue.find(
              (q) => q.slug === video.slug || q.code === video.code,
            );
            return (
              <div key={`${site}-${video.slug}`} className="group space-y-2">
                <button
                  type="button"
                  onClick={() => onPlayVideo(site, video)}
                  className="w-full text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                >
                  <MediaThumbnail
                    src={video.thumbnail}
                    alt={video.title}
                    code={video.code}
                    apiBaseUrl={apiBaseUrl}
                  />
                  <h3 className="px-0.5 text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                    {video.title}
                  </h3>
                </button>
                <div className="flex items-center justify-between gap-2 px-0.5 text-xs font-mono tabular-nums">
                  <div className="flex items-center gap-1.5 text-zinc-400 min-w-0 truncate">
                    <span className="text-rose-400 font-medium">{video.code}</span>
                    {video.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{video.duration}</span>
                      </>
                    )}
                    {video.badge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{video.badge}</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(queuedItem)}
                    onClick={() => onEnqueueVideo(site, video)}
                    className={`inline-flex items-center gap-1 font-sans text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      queuedItem
                        ? 'text-emerald-400 cursor-default'
                        : 'text-zinc-400 hover:text-rose-400'
                    }`}
                  >
                    {queuedItem ? (
                      <>
                        <Check className="w-3 h-3" />
                        {queuedItem.status === 'queued'
                          ? '待機中'
                          : `${queuedItem.totalSegments > 0 ? Math.round((queuedItem.completedSegments / queuedItem.totalSegments) * 100) : 0}%`}
                      </>
                    ) : (
                      <>
                        <Download className="w-3 h-3" />
                        MP4キュー
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {(pagination.hasPrev || pagination.hasNext) && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={!pagination.hasPrev}
              onClick={() => onPageChange(Math.max(1, pagination.currentPage - 1))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              前へ
            </button>
            <span className="text-xs font-mono tabular-nums text-zinc-400">
              {pagination.currentPage}
              {pagination.totalPages ? ` / ${pagination.totalPages}` : ''}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNext}
              onClick={() => onPageChange(pagination.currentPage + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              次へ
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-6">
      {/* Site Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-[#111520] p-1">
          {SITE_TABS.map((tab) => {
            const isActive = activeSite === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSearchDraft('');
                  onSelectSite(tab.id);
                }}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-rose-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeSite !== 'twrank' && activeSite !== 'eropuru' && (
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder={
                  activeSite === 'momonga'
                    ? '漫画・作家を検索...'
                    : activeSite === 'hitomi'
                      ? 'キーワード・タグ・ID検索 (例: 巨乳 / ntr)...'
                      : activeSite === 'nukibooks'
                        ? 'NukiBooks を検索 (例: 巨乳 / 純愛)...'
                        : activeSite === 'pashalism'
                          ? 'ぱしゃりずむを検索...'
                          : activeSite === 'nijigazo'
                            ? '虹画像を検索 (例: 動画 / 巨乳)...'
                            : activeSite === 'hken'
                              ? 'エチケン小説を検索...'
                              : activeSite === 'minh'
                                ? '体験談を検索...'
                                : '動画を検索（キーワード・品番）...'
                }
                className="w-56 sm:w-64 rounded-lg border border-zinc-800 bg-[#111520] pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition-colors whitespace-nowrap shrink-0"
            >
              検索
            </button>
          </form>
        )}
      </div>

      {/* MISSAV VIEW */}
      {activeSite === 'missav' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                MissAV
                {missavSelectedGenre ? ` · ${missavSelectedGenre.name}` : ''}
                {missavQuery ? ` · 検索: ${missavQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                missav.ws/ja/genres?page={missavPagination.currentPage} からジャンル・動画を取得してHLS/HTML5再生します。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
              <select
                value={missavSort}
                onChange={(e) => {
                  const nextSort = e.target.value;
                  onLoadMissav({
                    mode: missavQuery ? 'search' : missavSelectedGenre ? 'genre' : 'genres',
                    genre: missavSelectedGenre,
                    q: missavQuery,
                    page: 1,
                    sort: nextSort,
                  });
                }}
                className="rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                {NJAV_SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  onLoadMissav({
                    mode: missavQuery ? 'search' : missavSelectedGenre ? 'genre' : 'genres',
                    genre: missavSelectedGenre,
                    q: missavQuery,
                    page: missavPagination.currentPage || 2,
                    sort: missavSort,
                  })
                }
                disabled={loadingMissav}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingMissav ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {missavGenres.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {missavGenres.slice(0, 36).map((genre) => {
                const isSelected = missavSelectedGenre?.slug === genre.slug;
                return (
                  <button
                    key={genre.slug}
                    type="button"
                    onClick={() =>
                      onLoadMissav({
                        mode: 'genre',
                        genre,
                        page: 1,
                        sort: missavSort,
                      })
                    }
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-rose-500 bg-rose-600/15 text-white'
                        : 'border-zinc-800/90 bg-[#111520] text-zinc-300 hover:border-zinc-700 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-medium truncate">{genre.name}</span>
                    {genre.count && (
                      <span className="text-[11px] font-mono tabular-nums text-zinc-500 shrink-0">
                        {genre.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {renderVideoGrid(
            'missav',
            missavVideos,
            loadingMissav,
            missavPagination,
            (nextPage) =>
              onLoadMissav({
                mode: missavQuery ? 'search' : missavSelectedGenre ? 'genre' : 'genres',
                genre: missavSelectedGenre,
                q: missavQuery,
                page: nextPage,
                sort: missavSort,
              }),
            '表示できる動画がありません。Cloudflare ブロック時は「接続設定」の FlareSolverr をご利用ください。',
          )}
        </div>
      )}

      {/* XVIDEOS VIEW */}
      {activeSite === 'xvideos' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                XVideos
                {xvideosQuery ? ` · 検索: ${xvideosQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                xvideos.com から HLS / MP4 ストリームを抽出し、プロキシ再生・MP4保存ができます。
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onLoadXvideos({ q: xvideosQuery, page: xvideosPagination.currentPage })
              }
              disabled={loadingXvideos}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingXvideos ? 'animate-spin' : ''}`} />
              再取得
            </button>
          </div>

          {renderVideoGrid(
            'xvideos',
            xvideosVideos,
            loadingXvideos,
            xvideosPagination,
            (nextPage) => onLoadXvideos({ q: xvideosQuery, page: nextPage }),
            'XVideos の動画を取得できませんでした。',
          )}
        </div>
      )}

      {/* JABLE.TV VIEW */}
      {activeSite === 'jable' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                Jable.tv
                {jableQuery ? ` · 検索: ${jableQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                jable.tv から最新・検索動画を取得して HLS 再生・MP4保存できます。
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onLoadJable({ q: jableQuery, page: jablePagination.currentPage })
              }
              disabled={loadingJable}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingJable ? 'animate-spin' : ''}`} />
              再取得
            </button>
          </div>

          {renderVideoGrid(
            'jable',
            jableVideos,
            loadingJable,
            jablePagination,
            (nextPage) => onLoadJable({ q: jableQuery, page: nextPage }),
            'Jable.tv の動画を取得できませんでした。',
          )}
        </div>
      )}

      {/* XSZ-AV VIEW */}
      {activeSite === 'xszav' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                XSZ-AV
                {xszavQuery ? ` · 検索: ${xszavQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                jp.xsz-av.com から動画を取得してストリーム再生・MP4保存できます。
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onLoadXszav({ q: xszavQuery, page: xszavPagination.currentPage })
              }
              disabled={loadingXszav}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingXszav ? 'animate-spin' : ''}`} />
              再取得
            </button>
          </div>

          {renderVideoGrid(
            'xszav',
            xszavVideos,
            loadingXszav,
            xszavPagination,
            (nextPage) => onLoadXszav({ q: xszavQuery, page: nextPage }),
            'XSZ-AV の動画を取得できませんでした。',
          )}
        </div>
      )}

      {/* TWRANK VIEW */}
      {activeSite === 'twrank' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">Twrank · Twitter動画保存ランキング</h1>
              <p className="text-xs text-zinc-400">
                twrank.net の動画をクリックすると HTML5 / プロキシ再生および MP4 保存ができます。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {TWRANK_PERIODS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => onLoadTwrank(p.value, 1)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      twrankPeriod === p.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onLoadTwrank(twrankPeriod, twrankPagination.currentPage)}
                disabled={loadingTwrank}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingTwrank ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {renderVideoGrid(
            'twrank',
            twrankVideos,
            loadingTwrank,
            twrankPagination,
            (nextPage) => onLoadTwrank(twrankPeriod, nextPage),
            '動画ランキングを取得できませんでした。',
          )}
        </div>
      )}

      {/* PORNHUB VIEW */}
      {activeSite === 'pornhub' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                Pornhub
                {pornhubQuery ? ` · 検索: ${pornhubQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                jp.pornhub.com から HLS (.m3u8) ストリームを抽出し、ブラウザ上で高画質再生・MP4保存できます。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
              <select
                value={pornhubSort}
                onChange={(e) =>
                  onLoadPornhub({ q: pornhubQuery, sort: e.target.value, page: 1 })
                }
                className="rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                {PORNHUB_SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  onLoadPornhub({
                    q: pornhubQuery,
                    sort: pornhubSort,
                    page: pornhubPagination.currentPage,
                  })
                }
                disabled={loadingPornhub}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingPornhub ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {renderVideoGrid(
            'pornhub',
            pornhubVideos,
            loadingPornhub,
            pornhubPagination,
            (nextPage) =>
              onLoadPornhub({ q: pornhubQuery, sort: pornhubSort, page: nextPage }),
            '動画一覧を取得できませんでした。',
          )}
        </div>
      )}

      {/* MOMON-GA MANGA VIEW */}
      {activeSite === 'momonga' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                momon-ga · 漫画リーダー（Base64変換）
                {momongaQuery ? ` · 検索: ${momongaQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                momon-ga.com のサムネイルと漫画ページ画像をサーバー側で Base64 に変換して表示します。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {MOMONGA_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() =>
                      onLoadMomonga({ category: cat.value, q: '', page: 1 })
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !momongaQuery && momongaCategory === cat.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onLoadMomonga({
                    category: momongaCategory,
                    q: momongaQuery,
                    page: momongaPagination.currentPage,
                  })
                }
                disabled={loadingMomonga}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingMomonga ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {loadingMomonga ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">漫画一覧を取得しサムネイルを Base64 変換中...</span>
            </div>
          ) : momongaItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">漫画作品が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {momongaItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenGallery('momonga', item)}
                    className="group text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                  >
                    <MediaThumbnail
                      src={item.thumbnail}
                      alt={item.title}
                      code={item.id}
                      portrait
                      apiBaseUrl={apiBaseUrl}
                    />
                    <div className="space-y-1 px-0.5">
                      <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      {(item.date || item.likes) && (
                        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-zinc-500">
                          {item.date && <span>{item.date}</span>}
                          {item.date && item.likes && <span aria-hidden="true">·</span>}
                          {item.likes && <span>{item.likes}</span>}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {(momongaPagination.hasPrev || momongaPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!momongaPagination.hasPrev}
                    onClick={() =>
                      onLoadMomonga({
                        category: momongaCategory,
                        q: momongaQuery,
                        page: Math.max(1, momongaPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {momongaPagination.currentPage}
                    {momongaPagination.totalPages ? ` / ${momongaPagination.totalPages}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!momongaPagination.hasNext}
                    onClick={() =>
                      onLoadMomonga({
                        category: momongaCategory,
                        q: momongaQuery,
                        page: momongaPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* HITOMI.LA MANGA VIEW */}
      {activeSite === 'hitomi' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                Hitomi.la · 漫画リーダー（Base64変換）
                {hitomiQuery ? ` · 検索: ${hitomiQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                hitomi.la のサムネイルと漫画全ページをサーバー経由で Base64 に変換して安全に表示します。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {HITOMI_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() =>
                      onLoadHitomi({ category: cat.value, q: '', page: 1 })
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !hitomiQuery && hitomiCategory === cat.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onLoadHitomi({
                    category: hitomiCategory,
                    q: hitomiQuery,
                    page: hitomiPagination.currentPage,
                  })
                }
                disabled={loadingHitomi}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingHitomi ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {loadingHitomi ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">Hitomi.la 一覧を取得しサムネイルを Base64 変換中...</span>
            </div>
          ) : hitomiItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">作品が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {hitomiItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenGallery('hitomi', item)}
                    className="group text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                  >
                    <MediaThumbnail
                      src={item.thumbnail}
                      alt={item.title}
                      code={item.id}
                      portrait
                      apiBaseUrl={apiBaseUrl}
                    />
                    <div className="space-y-1 px-0.5">
                      <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      {(item.label || item.likes || item.date) && (
                        <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-zinc-500 truncate">
                          {item.label && (
                            <span className="text-rose-400 truncate">{item.label}</span>
                          )}
                          {item.label && item.likes && <span aria-hidden="true">·</span>}
                          {item.likes && <span className="shrink-0">{item.likes}</span>}
                          {!item.label && item.date && (
                            <span className="shrink-0">{item.date}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {(hitomiPagination.hasPrev || hitomiPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!hitomiPagination.hasPrev}
                    onClick={() =>
                      onLoadHitomi({
                        category: hitomiCategory,
                        q: hitomiQuery,
                        page: Math.max(1, hitomiPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {hitomiPagination.currentPage}
                    {hitomiPagination.totalPages ? ` / ${hitomiPagination.totalPages.toLocaleString()}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!hitomiPagination.hasNext}
                    onClick={() =>
                      onLoadHitomi({
                        category: hitomiCategory,
                        q: hitomiQuery,
                        page: hitomiPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* NUKIBOOKS MANGA VIEW */}
      {activeSite === 'nukibooks' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                NukiBooks · 漫画・同人誌（Base64変換）
                {nukibooksQuery ? ` · 検索: ${nukibooksQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                nukibooks.com のサムネイルと漫画全ページをサーバー経由で Base64 に変換して安全に表示します。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {NUKIBOOKS_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value || 'home'}
                    type="button"
                    onClick={() =>
                      onLoadNukibooks({
                        category: cat.value,
                        type: nukibooksType,
                        q: '',
                        page: 1,
                      })
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !nukibooksQuery && nukibooksCategory === cat.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {!nukibooksQuery &&
                (nukibooksCategory === '4' ||
                  nukibooksCategory === '2' ||
                  nukibooksCategory === '1') && (
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
                    <select
                      value={nukibooksType}
                      onChange={(e) =>
                        onLoadNukibooks({
                          category: nukibooksCategory,
                          type: e.target.value,
                          q: '',
                          page: 1,
                        })
                      }
                      className="rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      {NUKIBOOKS_SORTS.map((o) => (
                        <option key={o.value || 'new'} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              <button
                type="button"
                onClick={() =>
                  onLoadNukibooks({
                    category: nukibooksCategory,
                    type: nukibooksType,
                    q: nukibooksQuery,
                    page: nukibooksPagination.currentPage,
                  })
                }
                disabled={loadingNukibooks}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingNukibooks ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {loadingNukibooks ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">NukiBooks 一覧を取得しサムネイルを Base64 変換中...</span>
            </div>
          ) : nukibooksItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">作品が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {nukibooksItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenGallery('nukibooks', item)}
                    className="group text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                  >
                    <MediaThumbnail
                      src={item.thumbnail}
                      alt={item.title}
                      code={item.id}
                      portrait
                      apiBaseUrl={apiBaseUrl}
                    />
                    <div className="space-y-1 px-0.5">
                      <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      {item.label && (
                        <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-zinc-500 truncate">
                          <span className="text-rose-400 truncate">{item.label}</span>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {(nukibooksPagination.hasPrev || nukibooksPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!nukibooksPagination.hasPrev}
                    onClick={() =>
                      onLoadNukibooks({
                        category: nukibooksCategory,
                        type: nukibooksType,
                        q: nukibooksQuery,
                        page: Math.max(1, nukibooksPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {nukibooksPagination.currentPage}
                    {nukibooksPagination.totalPages
                      ? ` / ${nukibooksPagination.totalPages.toLocaleString()}`
                      : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!nukibooksPagination.hasNext}
                    onClick={() =>
                      onLoadNukibooks({
                        category: nukibooksCategory,
                        type: nukibooksType,
                        q: nukibooksQuery,
                        page: nukibooksPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* PASHALISM IMAGE VIEW */}
      {activeSite === 'pashalism' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                ぱしゃりずむ · 画像まとめ（Base64変換）
                {pashalismQuery ? ` · 検索: ${pashalismQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                pashalism.com のサムネイル・記事内画像をサーバー経由で Base64 変換して表示します。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {PASHALISM_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value || 'all'}
                    type="button"
                    onClick={() =>
                      onLoadPashalism({ category: cat.value, q: '', page: 1 })
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !pashalismQuery && pashalismCategory === cat.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onLoadPashalism({
                    category: pashalismCategory,
                    q: pashalismQuery,
                    page: pashalismPagination.currentPage,
                  })
                }
                disabled={loadingPashalism}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingPashalism ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {loadingPashalism ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">記事一覧を取得しサムネイルを Base64 変換中...</span>
            </div>
          ) : pashalismItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">記事が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {pashalismItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenGallery('pashalism', item)}
                    className="group text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                  >
                    <MediaThumbnail
                      src={item.thumbnail}
                      alt={item.title}
                      code={item.id}
                      apiBaseUrl={apiBaseUrl}
                    />
                    <div className="space-y-1 px-0.5">
                      <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      {(item.label || item.date) && (
                        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-zinc-500">
                          {item.label && <span className="text-rose-400">{item.label}</span>}
                          {item.label && item.date && <span aria-hidden="true">·</span>}
                          {item.date && <span>{item.date}</span>}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {(pashalismPagination.hasPrev || pashalismPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!pashalismPagination.hasPrev}
                    onClick={() =>
                      onLoadPashalism({
                        category: pashalismCategory,
                        q: pashalismQuery,
                        page: Math.max(1, pashalismPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {pashalismPagination.currentPage}
                    {pashalismPagination.totalPages ? ` / ${pashalismPagination.totalPages}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!pashalismPagination.hasNext}
                    onClick={() =>
                      onLoadPashalism({
                        category: pashalismCategory,
                        q: pashalismQuery,
                        page: pashalismPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* EROPURU IMAGE VIEW */}
      {activeSite === 'eropuru' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                {eropuruPath !== '/' && (
                  <button
                    type="button"
                    onClick={() => onLoadEropuru({ path: '/', p: 1, s: '' })}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-[#111520] px-2.5 py-1 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    トップへ
                  </button>
                )}
                <h1 className="text-xl font-bold text-white">
                  {eropuruTitle || 'エロプル · 画像ギャラリー（Base64変換）'}
                </h1>
              </div>
              <p className="text-xs text-zinc-400">
                eropuru.com の特集・ジャンルから作品ギャラリーを開き、すべての画像を Base64 変換して表示します。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {eropuruItems.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
                  <select
                    value={eropuruSort}
                    onChange={(e) =>
                      onLoadEropuru({ path: eropuruPath, p: 1, s: e.target.value })
                    }
                    className="rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    {EROPURU_SORTS.map((o) => (
                      <option key={o.value || 'default'} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  onLoadEropuru({
                    path: eropuruPath,
                    p: eropuruPagination.currentPage,
                    s: eropuruSort,
                  })
                }
                disabled={loadingEropuru}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingEropuru ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
            {EROPURU_GENRES.map((genre) => (
              <button
                key={genre.path}
                type="button"
                onClick={() => onLoadEropuru({ path: genre.path, p: 1, s: '' })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  eropuruPath === genre.path
                    ? 'bg-rose-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {genre.label}
              </button>
            ))}
          </div>

          {loadingEropuru ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">エロプルを取得し画像を Base64 変換中...</span>
            </div>
          ) : eropuruCollections.length === 0 && eropuruItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">特集や作品が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-8">
              {eropuruCollections.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-sm font-semibold text-zinc-300">
                    特集・タグ・女優コレクション
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {eropuruCollections.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          try {
                            const nextPath = new URL(col.url).pathname;
                            onLoadEropuru({ path: nextPath, p: 1, s: '' });
                          } catch {
                            // Ignore malformed URL
                          }
                        }}
                        className="group text-left space-y-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                      >
                        <MediaThumbnail
                          src={col.thumbnail}
                          alt={col.title}
                          code={col.label || '特集'}
                          apiBaseUrl={apiBaseUrl}
                        />
                        <div className="space-y-0.5 px-0.5">
                          <h3 className="text-xs font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                            {col.title}
                          </h3>
                          {(col.label || col.countText) && (
                            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-zinc-500">
                              {col.label && <span className="text-rose-400">{col.label}</span>}
                              {col.label && col.countText && <span aria-hidden="true">·</span>}
                              {col.countText && <span>{col.countText}</span>}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {eropuruItems.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-sm font-semibold text-zinc-300">
                    作品ギャラリー（クリックで全画像を Base64 表示）
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                    {eropuruItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onOpenGallery('eropuru', item)}
                        className="group text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                      >
                        <MediaThumbnail
                          src={item.thumbnail}
                          alt={item.title}
                          code={item.id}
                          portrait
                          apiBaseUrl={apiBaseUrl}
                        />
                        <div className="space-y-1 px-0.5">
                          <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                            {item.title}
                          </h3>
                          {(item.label || item.date) && (
                            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-zinc-500 truncate">
                              {item.label && <span className="truncate">{item.label}</span>}
                              {item.label && item.date && <span aria-hidden="true">·</span>}
                              {item.date && <span className="shrink-0">{item.date}</span>}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {(eropuruPagination.hasPrev || eropuruPagination.hasNext) && (
                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        disabled={!eropuruPagination.hasPrev}
                        onClick={() =>
                          onLoadEropuru({
                            path: eropuruPath,
                            p: Math.max(1, eropuruPagination.currentPage - 1),
                            s: eropuruSort,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        前へ
                      </button>
                      <span className="text-xs font-mono tabular-nums text-zinc-400">
                        {eropuruPagination.currentPage}
                        {eropuruPagination.totalPages ? ` / ${eropuruPagination.totalPages}` : ''}
                      </span>
                      <button
                        type="button"
                        disabled={!eropuruPagination.hasNext}
                        onClick={() =>
                          onLoadEropuru({
                            path: eropuruPath,
                            p: eropuruPagination.currentPage + 1,
                            s: eropuruSort,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                      >
                        次へ
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* NJAVTV VIEW */}
      {activeSite === 'njavtv' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                njavtv
                {njavSelectedGenre ? ` · ${njavSelectedGenre.name}` : ''}
                {njavQuery ? ` · 検索: ${njavQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                njavtv.com のジャンル一覧・作品検索から HLS ストリームを抽出して再生・MP4保存できます。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
                placeholder="ジャンル絞り込み..."
                className="w-44 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              />
              <select
                value={njavSort}
                onChange={(e) => {
                  const nextSort = e.target.value;
                  if (njavQuery) onSearchNjav(njavQuery, 1, nextSort);
                  else if (njavSelectedGenre)
                    onLoadNjavGenreVideos(njavSelectedGenre, 1, nextSort);
                }}
                className="rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                {NJAV_SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onRefreshNjavGenres}
                disabled={loadingNjavGenres}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingNjavGenres ? 'animate-spin' : ''}`} />
                ジャンル再取得
              </button>
            </div>
          </div>

          {loadingNjavGenres ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">ジャンル一覧を取得中...</span>
            </div>
          ) : njavGenres.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {njavGenres
                .filter((g) => {
                  const q = genreFilter.trim().toLowerCase();
                  return !q || g.name.toLowerCase().includes(q) || g.slug.toLowerCase().includes(q);
                })
                .map((genre) => {
                  const isSelected = njavSelectedGenre?.slug === genre.slug;
                  return (
                    <button
                      key={genre.slug}
                      type="button"
                      onClick={() => onLoadNjavGenreVideos(genre, 1, njavSort)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? 'border-rose-500 bg-rose-600/15 text-white'
                          : 'border-zinc-800/90 bg-[#111520] text-zinc-300 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-medium truncate">{genre.name}</span>
                      {genre.count && (
                        <span className="text-[11px] font-mono tabular-nums text-zinc-500 shrink-0">
                          {genre.count}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          ) : null}

          {(njavSelectedGenre || njavQuery || njavVideos.length > 0) &&
            renderVideoGrid(
              'njavtv',
              njavVideos,
              loadingNjavVideos,
              njavPagination,
              (nextPage) => {
                if (njavQuery) onSearchNjav(njavQuery, nextPage, njavSort);
                else if (njavSelectedGenre)
                  onLoadNjavGenreVideos(njavSelectedGenre, nextPage, njavSort);
              },
              '表示できる動画がありません。',
            )}
        </div>
      )}
      {/* NIJIGAZO HYBRID VIEW */}
      {activeSite === 'nijigazo' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                虹画像 · 動画ストリーム＆Base64ギャラリー
                {nijigazoQuery ? ` · 検索: ${nijigazoQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                niji-gazo.com の記事に動画があればストリーム再生、画像まとめなら Base64 リーダーで開きます。
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onLoadNijigazo({ q: nijigazoQuery, page: nijigazoPagination.currentPage })
              }
              disabled={loadingNijigazo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingNijigazo ? 'animate-spin' : ''}`} />
              再取得
            </button>
          </div>

          {loadingNijigazo ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">虹画像を取得中...</span>
            </div>
          ) : nijigazoItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">記事が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {nijigazoItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenNijigazo(item)}
                    className="group text-left space-y-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
                  >
                    <MediaThumbnail
                      src={item.thumbnail}
                      alt={item.title}
                      code={item.id}
                      apiBaseUrl={apiBaseUrl}
                    />
                    <div className="space-y-1 px-0.5">
                      <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      {(item.label || item.date) && (
                        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-zinc-500">
                          {item.label && <span className="text-rose-400">{item.label}</span>}
                          {item.label && item.date && <span aria-hidden="true">·</span>}
                          {item.date && <span>{item.date}</span>}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {(nijigazoPagination.hasPrev || nijigazoPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!nijigazoPagination.hasPrev}
                    onClick={() =>
                      onLoadNijigazo({
                        q: nijigazoQuery,
                        page: Math.max(1, nijigazoPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {nijigazoPagination.currentPage}
                    {nijigazoPagination.totalPages ? ` / ${nijigazoPagination.totalPages}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!nijigazoPagination.hasNext}
                    onClick={() =>
                      onLoadNijigazo({
                        q: nijigazoQuery,
                        page: nijigazoPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* HKEN NOVEL VIEW */}
      {activeSite === 'hken' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                エチケン · 官能小説リーダー＆ダウンロード
                {hkenQuery ? ` · 検索: ${hkenQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                h-ken.net/txt/ の小説を全文読み込み・Base64画像変換し、TXT/HTML/EPUB/Markdown で保存できます。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {HKEN_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => onLoadHken({ mode: m.value, q: '', page: 1 })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !hkenQuery && hkenMode === m.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onLoadHken({ mode: hkenMode, q: hkenQuery, page: hkenPagination.currentPage })
                }
                disabled={loadingHken}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingHken ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {loadingHken ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">小説一覧を取得中...</span>
            </div>
          ) : hkenItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">小説が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {hkenItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenNovel('hken', item)}
                    className="group rounded-xl border border-zinc-800/90 bg-[#111520] p-4 text-left space-y-2.5 hover:border-rose-500/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    {item.thumbnail && SAFE_BASE64_IMAGE_RE.test(item.thumbnail) && (
                      <div className="aspect-video w-full overflow-hidden rounded-lg bg-[#0A0D14] border border-zinc-800/80">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-zinc-500">
                      <span className="text-rose-400">{item.category || '小説'}</span>
                      <span>{item.date || `#${item.id}`}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-white line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.excerpt && (
                      <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                        {item.excerpt}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-xs text-zinc-500 pt-1">
                      <span>{item.author || 'エチケン'}</span>
                      <span className="text-rose-400 group-hover:translate-x-0.5 transition-transform">
                        読む・保存 →
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {(hkenPagination.hasPrev || hkenPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!hkenPagination.hasPrev}
                    onClick={() =>
                      onLoadHken({
                        mode: hkenMode,
                        q: hkenQuery,
                        page: Math.max(1, hkenPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {hkenPagination.currentPage}
                    {hkenPagination.totalPages ? ` / ${hkenPagination.totalPages}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!hkenPagination.hasNext}
                    onClick={() =>
                      onLoadHken({
                        mode: hkenMode,
                        q: hkenQuery,
                        page: hkenPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MIN-H NOVEL VIEW */}
      {activeSite === 'minh' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-white">
                みんなのエッチ体験 · 体験談リーダー＆ダウンロード
                {minhQuery ? ` · 検索: ${minhQuery}` : ''}
              </h1>
              <p className="text-xs text-zinc-400">
                min-h.com の体験談・挿絵(Base64変換)を取得して閲覧および各種形式で保存できます。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] p-1">
                {MINH_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value || 'all'}
                    type="button"
                    onClick={() => onLoadMinh({ category: cat.value, q: '', page: 1 })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !minhQuery && minhCategory === cat.value
                        ? 'bg-rose-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onLoadMinh({
                    category: minhCategory,
                    q: minhQuery,
                    page: minhPagination.currentPage,
                  })
                }
                disabled={loadingMinh}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingMinh ? 'animate-spin' : ''}`} />
                再取得
              </button>
            </div>
          </div>

          {loadingMinh ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span className="text-sm">体験談一覧を取得中...</span>
            </div>
          ) : minhItems.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-300">体験談が見つかりませんでした。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {minhItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenNovel('minh', item)}
                    className="group rounded-xl border border-zinc-800/90 bg-[#111520] p-4 text-left space-y-2.5 hover:border-rose-500/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    {item.thumbnail && SAFE_BASE64_IMAGE_RE.test(item.thumbnail) && (
                      <div className="aspect-video w-full overflow-hidden rounded-lg bg-[#0A0D14] border border-zinc-800/80">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-zinc-500">
                      <span className="text-rose-400">{item.category || '体験談'}</span>
                      <span>{item.date || item.id}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-white line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.excerpt && (
                      <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                        {item.excerpt}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-xs text-zinc-500 pt-1">
                      <span>{item.author || '投稿体験談'}</span>
                      <span className="text-rose-400 group-hover:translate-x-0.5 transition-transform">
                        読む・保存 →
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {(minhPagination.hasPrev || minhPagination.hasNext) && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!minhPagination.hasPrev}
                    onClick={() =>
                      onLoadMinh({
                        category: minhCategory,
                        q: minhQuery,
                        page: Math.max(1, minhPagination.currentPage - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    前へ
                  </button>
                  <span className="text-xs font-mono tabular-nums text-zinc-400">
                    {minhPagination.currentPage}
                    {minhPagination.totalPages ? ` / ${minhPagination.totalPages}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={!minhPagination.hasNext}
                    onClick={() =>
                      onLoadMinh({
                        category: minhCategory,
                        q: minhQuery,
                        page: minhPagination.currentPage + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
