import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Columns2,
  ImageOff,
  Loader2,
  RefreshCw,
  Rows3,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { MangaDetail } from '../types';
import { buildApiUrl } from '../utils/apiBase';

interface MangaReaderProps {
  manga: MangaDetail | null;
  loading: boolean;
  onBackToList: () => void;
  buildHeaders: () => Record<string, string>;
  apiBaseUrl: string;
}

const SAFE_BASE64_IMAGE_RE =
  /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;

export function MangaReader({
  manga,
  loading,
  onBackToList,
  buildHeaders,
  apiBaseUrl,
}: MangaReaderProps) {
  const [pageImages, setPageImages] = useState<Record<string, string>>({});
  const [loadingRemaining, setLoadingRemaining] = useState(false);
  const [viewMode, setViewMode] = useState<'scroll' | 'single'>('scroll');
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [widthMode, setWidthMode] = useState<'fit' | 'wide'>('fit');

  useEffect(() => {
    if (!manga) {
      setPageImages({});
      setCurrentPageIndex(0);
      return;
    }

    const initialMap: Record<string, string> = {};
    for (const item of manga.initialImages) {
      if (item.base64 && SAFE_BASE64_IMAGE_RE.test(item.base64)) {
        initialMap[item.url] = item.base64;
      }
    }
    setPageImages(initialMap);
    setCurrentPageIndex(0);

    const remainingUrls = manga.pageUrls.filter((u) => !initialMap[u]);
    if (remainingUrls.length === 0) return;

    let cancelled = false;
    setLoadingRemaining(true);

    const loadBatches = async () => {
      const BATCH_SIZE = 14;
      for (let i = 0; i < remainingUrls.length; i += BATCH_SIZE) {
        if (cancelled) return;
        const batch = remainingUrls.slice(i, i + BATCH_SIZE);
        try {
          const res = await fetch(buildApiUrl('/api/manga/pages', apiBaseUrl), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...buildHeaders(),
            },
            body: JSON.stringify({
              urls: batch,
              referer: manga.referer || 'https://momon-ga.com/',
            }),
          });
          if (!res.ok) continue;
          const data = (await res.json()) as {
            ok?: boolean;
            images?: Array<{ url: string; base64: string }>;
          };
          if (!cancelled && data.ok && Array.isArray(data.images)) {
            setPageImages((prev) => {
              const next = { ...prev };
              for (const img of data.images!) {
                if (img.base64 && SAFE_BASE64_IMAGE_RE.test(img.base64)) {
                  next[img.url] = img.base64;
                }
              }
              return next;
            });
          }
        } catch {
          // Individual failed pages can be retried manually
        }
      }
      if (!cancelled) {
        setLoadingRemaining(false);
      }
    };

    void loadBatches();

    return () => {
      cancelled = true;
    };
  }, [manga, buildHeaders, apiBaseUrl]);

  const retrySinglePage = useCallback(
    async (pageUrl: string) => {
      try {
        const res = await fetch(buildApiUrl('/api/manga/pages', apiBaseUrl), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...buildHeaders(),
          },
          body: JSON.stringify({
            urls: [pageUrl],
            referer: manga?.referer || 'https://momon-ga.com/',
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          images?: Array<{ url: string; base64: string }>;
        };
        const found = data.images?.[0];
        if (found?.base64 && SAFE_BASE64_IMAGE_RE.test(found.base64)) {
          setPageImages((prev) => ({ ...prev, [found.url]: found.base64 }));
        }
      } catch {
        // ignore retry error
      }
    },
    [buildHeaders, manga, apiBaseUrl],
  );

  useEffect(() => {
    if (viewMode !== 'single' || !manga) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setCurrentPageIndex((p) => Math.min(manga.pageUrls.length - 1, p + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentPageIndex((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, manga]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-7 h-7 animate-spin text-rose-500" />
        <span className="text-sm">画像ページを取得し Base64 へ変換中...</span>
      </div>
    );
  }

  if (!manga) {
    return (
      <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center space-y-4">
        <p className="text-sm text-zinc-300">表示する作品・ギャラリーが選択されていません。</p>
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          一覧に戻る
        </button>
      </div>
    );
  }

  const totalPages = manga.pageUrls.length;
  const loadedCount = manga.pageUrls.filter((u) => Boolean(pageImages[u])).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div className="space-y-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackToList}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            作品一覧へ戻る
          </button>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
            {manga.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono tabular-nums">
            {manga.artist && <span>{manga.artist}</span>}
            {manga.artist && <span aria-hidden="true">·</span>}
            <span>
              Base64読込: {loadedCount} / {totalPages} ページ
            </span>
            {loadingRemaining && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-rose-400">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  残りのページを変換中...
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-[#111520] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('scroll')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'scroll'
                  ? 'bg-rose-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              縦スクロール
            </button>
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'single'
                  ? 'bg-rose-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              1ページ表示
            </button>
          </div>

          <button
            type="button"
            onClick={() => setWidthMode((w) => (w === 'fit' ? 'wide' : 'fit'))}
            className="rounded-lg border border-zinc-800 bg-[#111520] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            {widthMode === 'fit' ? '幅: 標準' : '幅: ワイド'}
          </button>
        </div>
      </div>

      {totalPages === 0 ? (
        <div className="rounded-xl border border-zinc-800/80 bg-[#111520] p-10 text-center text-sm text-zinc-400">
          このページから画像を検出できませんでした。
        </div>
      ) : viewMode === 'scroll' ? (
        <div
          className={`mx-auto space-y-2 ${
            widthMode === 'fit' ? 'max-w-3xl' : 'max-w-5xl'
          }`}
        >
          {manga.pageUrls.map((pageUrl, idx) => {
            const b64 = pageImages[pageUrl];
            return (
              <div
                key={pageUrl}
                className="overflow-hidden rounded-lg border border-zinc-800/70 bg-[#111520]"
              >
                {b64 ? (
                  <img
                    src={b64}
                    alt={`${manga.title} ${idx + 1}ページ`}
                    className="w-full h-auto block select-none"
                  />
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center gap-2 text-zinc-400">
                    {loadingRemaining ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-rose-500" />
                        <span className="text-xs font-mono">
                          Page {idx + 1} Base64変換中...
                        </span>
                      </>
                    ) : (
                      <>
                        <ImageOff className="w-5 h-5 text-zinc-500" />
                        <span className="text-xs font-mono">
                          Page {idx + 1} 読込失敗
                        </span>
                        <button
                          type="button"
                          onClick={() => void retrySinglePage(pageUrl)}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                        >
                          <RefreshCw className="w-3 h-3" />
                          再読込
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={currentPageIndex <= 0}
              onClick={() => setCurrentPageIndex((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              前のページ
            </button>
            <span className="text-xs font-mono tabular-nums text-zinc-300">
              {currentPageIndex + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPageIndex >= totalPages - 1}
              onClick={() =>
                setCurrentPageIndex((p) => Math.min(totalPages - 1, p + 1))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#111520] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap"
            >
              次のページ
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            className={`mx-auto rounded-lg border border-zinc-800/80 bg-[#111520] overflow-hidden ${
              widthMode === 'fit' ? 'max-w-3xl' : 'max-w-5xl'
            }`}
          >
            {pageImages[manga.pageUrls[currentPageIndex]] ? (
              <img
                src={pageImages[manga.pageUrls[currentPageIndex]]}
                alt={`${manga.title} ${currentPageIndex + 1}ページ`}
                className="w-full h-auto block mx-auto select-none"
              />
            ) : (
              <div className="py-24 flex flex-col items-center justify-center gap-2 text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
                <span className="text-xs font-mono">
                  Page {currentPageIndex + 1} Base64変換中...
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
