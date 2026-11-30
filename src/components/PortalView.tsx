import type { ActiveTab, SiteId } from '../types';

interface PortalSiteCard {
  id: string;
  category: 'VIDEO' | 'MANGA' | 'IMAGE' | 'TOOL';
  name: string;
  description: string;
  siteId?: SiteId;
  tabTarget?: ActiveTab;
}

const PORTAL_CARDS: PortalSiteCard[] = [
  {
    id: 'missav',
    category: 'VIDEO',
    name: 'MissAV',
    description:
      'missav.ws のジャンル・検索からHLS/HTML5ストリームを抽出して視聴・MP4保存できます。',
    siteId: 'missav',
  },
  {
    id: 'twrank',
    category: 'VIDEO',
    name: 'Twrank',
    description:
      'twrank.net のTwitter動画保存ランキング（日間・週間・月間・新着）をそのまま再生・保存できます。',
    siteId: 'twrank',
  },
  {
    id: 'momonga',
    category: 'MANGA',
    name: 'momon-ga',
    description:
      'momon-ga.com の漫画・同人誌（作家別・人気・検索）をサーバー経由のBase64画像で安全に閲覧できます。',
    siteId: 'momonga',
  },
  {
    id: 'hitomi',
    category: 'MANGA',
    name: 'Hitomi.la',
    description:
      'hitomi.la の日本語同人誌・商業漫画・CGを新着・人気・キーワード検索から選び、すべてBase64画像で閲覧できます。',
    siteId: 'hitomi',
  },
  {
    id: 'pashalism',
    category: 'IMAGE',
    name: 'ぱしゃりずむ',
    description:
      'pashalism.com のエロ画像まとめ記事をカテゴリー・検索から選び、すべてBase64画像として安全に閲覧できます。',
    siteId: 'pashalism',
  },
  {
    id: 'eropuru',
    category: 'IMAGE',
    name: 'エロプル',
    description:
      'eropuru.com の特集・ジャンル・作品ギャラリーから全サンプル画像をBase64変換して高画質表示します。',
    siteId: 'eropuru',
  },
  {
    id: 'pornhub',
    category: 'VIDEO',
    name: 'Pornhub',
    description:
      'jp.pornhub.com の動画一覧・検索からHLSストリームを取得し、高画質プレイヤーで再生・保存します。',
    siteId: 'pornhub',
  },
  {
    id: 'njavtv',
    category: 'VIDEO',
    name: 'njavtv',
    description:
      'njavtv.com のジャンル一覧・作品検索・HLS抽出およびMP4バックグラウンドキューを利用できます。',
    siteId: 'njavtv',
  },
];

interface PortalViewProps {
  onSelectSite: (site: SiteId) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export function PortalView({ onSelectSite, onNavigateTab }: PortalViewProps) {
  return (
    <section className="mx-auto max-w-6xl py-4 md:py-8 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-mono tracking-wider text-zinc-400">
          ADULT MEDIA PROXY &amp; STREAM PLAYER
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          MIST
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          動画サイトは HLS / HTML5 ストリーム抽出でブラウザ再生・MP4保存に対応し、漫画・画像サイトはサーバー経由で画像を Base64 変換して安全に表示します。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PORTAL_CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              if (card.siteId) {
                onSelectSite(card.siteId);
              } else if (card.tabTarget) {
                onNavigateTab(card.tabTarget);
              }
            }}
            className="group text-left rounded-xl border border-zinc-800/80 bg-[#111520] p-6 space-y-3 transition-colors hover:border-zinc-600 hover:bg-[#151A28] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono tracking-wider text-zinc-400">
                {card.category}
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-white group-hover:text-rose-400 transition-colors">
              {card.name}
            </h2>

            <p className="text-sm text-zinc-400 leading-relaxed">
              {card.description}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
