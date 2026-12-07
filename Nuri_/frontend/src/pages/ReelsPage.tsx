import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Volume2, VolumeX, Bookmark, UtensilsCrossed, ExternalLink, ShoppingBag,
  Zap, Play, Film
} from 'lucide-react';
import { apiGet, getGoUrl } from '../lib/api';
import { useApp } from '../context/AppContext';

interface ProductTag {
  id: string;
  startSeconds: number;
  endSeconds: number;
  labelEn: string | null;
  labelKo: string | null;
  product: {
    id: string;
    nameEn: string;
    nameKo: string;
    imageUrl: string | null;
    status: string;
    priceUsd: number;
    offers: { id: string; retailer: string; countryCodes: string[]; priceDisplay: string | null }[];
  };
}

interface Reel {
  id: string;
  titleEn: string;
  titleKo: string;
  captionEn: string;
  captionKo: string;
  videoUrl: string;
  posterUrl: string | null;
  originalUrl: string | null;
  category: string;
  creator: { name: string; handle: string };
  dish: { id: string; nameEn: string; nameKo: string; recipes: { id: string }[] } | null;
  productTags: ProductTag[];
}

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

const ReelCard: React.FC<{
  reel: Reel;
  muted: boolean;
  onToggleMute: () => void;
  isActive: boolean;
}> = ({ reel, muted, onToggleMute, isActive }) => {
  const { t, country, savedReels, toggleSaveReel } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const ytId = getYouTubeId(reel.videoUrl);

  const isSaved = savedReels.includes(reel.id);

  const activeTag =
    reel.productTags.find(
      (tag) => currentTime >= tag.startSeconds && currentTime <= tag.endSeconds
    ) || reel.productTags[0];

  const getCountryOffer = (offers: ProductTag['product']['offers']) =>
    offers.find((o) => o.countryCodes.includes(country)) ||
    offers.find((o) => o.countryCodes.includes('GLOBAL')) ||
    offers[0];

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setPlaying(true);
    } else {
      videoRef.current.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-[#151412] overflow-hidden flex flex-col justify-between">

      {/* ===== Video Layer ===== */}
      {ytId ? (
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?autoplay=${
            isActive ? 1 : 0
          }&mute=${muted ? 1 : 0}&loop=1&playlist=${ytId}&playsinline=1&rel=0&modestbranding=1&controls=0`}
          title={t(reel.titleEn, reel.titleKo)}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.posterUrl || undefined}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          loop
          muted={muted}
          autoPlay={isActive}
          onTimeUpdate={(e) => setCurrentTime(Math.floor(e.currentTarget.currentTime))}
        />
      )}

      {/* ===== Cinematic Gradient Overlays ===== */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

      {/* ===== Play / Pause Overlay (Native Video Only) ===== */}
      {!ytId && (
        <button
          onClick={togglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className="absolute inset-0 z-[1] flex items-center justify-center group"
        >
          {!playing && (
            <div className="w-20 h-20 rounded-full bg-white/15 backdrop-blur-lg border border-white/25 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 text-white ml-1" fill="currentColor" />
            </div>
          )}
        </button>
      )}

      {/* ===== Top Bar ===== */}
      <div className="relative z-10 px-5 pt-5 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c9a888] to-[#8f5f4a] flex items-center justify-center text-sm font-semibold text-white border-2 border-white/40 shadow-lg">
              {reel.creator.name.charAt(0)}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#4b6b5b] border-2 border-[#151412]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight">
              {reel.creator.name}
            </span>
            <span className="text-[10px] text-white/70 font-mono-label tracking-wider uppercase">
              @{reel.creator.handle.replace('@', '')}
            </span>
          </div>
          {reel.originalUrl && (
            <a
              href={reel.originalUrl}
              target="_blank"
              rel="noreferrer"
              title={t('Open original post', '원본 게시물 열기')}
              aria-label={t('Open original post', '원본 게시물 열기')}
              className="ml-1 p-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <button
          onClick={onToggleMute}
          title={muted ? t('Unmute', '음소거 해제') : t('Mute', '음소거')}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 transition"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* ===== Bottom Info & Shop Tray (with Blurred Backdrop) ===== */}
      <div className="relative z-10">

        {/* Frosted Gradient Scrim — Sits Behind Bottom Content */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/75 via-black/45 to-transparent backdrop-blur-[2px]" />

        <div className="relative px-4 sm:px-6 pb-4 sm:pb-6 pt-6 space-y-3 text-white">

          {/* ===== Action Buttons (Above Title) ===== */}
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => toggleSaveReel(reel.id)}
              title={isSaved ? t('Remove from saved', '저장 취소') : t('Save reel', '릴스 저장')}
              aria-label={isSaved ? t('Remove from saved', '저장 취소') : t('Save reel', '릴스 저장')}
              className={`p-2.5 rounded-full backdrop-blur-md border transition-all hover:scale-110 active:scale-95 ${
                isSaved
                  ? 'bg-[#c9a888] text-[#151412] border-[#c9a888]'
                  : 'bg-white/15 text-white hover:bg-white/25 border-white/20'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>

            <Link
              to={`/recipes/${reel.id}`}
              title={t('View recipe', '레시피 보기')}
              aria-label={t('View recipe', '레시피 보기')}
              className="p-2.5 rounded-full bg-[#faf9f6] text-[#151412] hover:bg-[#e8e3d8] transition-all hover:scale-110 active:scale-95 flex items-center justify-center border border-white/20 shadow-lg"
            >
              <UtensilsCrossed className="w-4 h-4" />
            </Link>
          </div>

          {/* ===== Title & Caption (Justified) ===== */}
          <div className="space-y-1.5">
            <h2 className="font-display text-lg sm:text-xl font-normal leading-snug drop-shadow-lg line-clamp-2 text-left">
              {t(reel.titleEn, reel.titleKo)}
            </h2>
            <p className="text-[11px] sm:text-xs text-white/85 line-clamp-2 leading-relaxed drop-shadow-md text-justify">
              {t(reel.captionEn, reel.captionKo)}
            </p>
          </div>

          {/* Shop This Reel Tray */}
          {reel.productTags.length > 0 && (
            <div className="bg-[#faf9f6]/98 text-[#151412] rounded-2xl p-3 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6)] space-y-2.5 backdrop-blur-xl border border-white/20">

              {/* Tray Header */}
              <div className="flex items-center justify-between text-[10px] font-medium text-[#6f6a62] px-1">
                <span className="flex items-center gap-1.5 font-mono-label uppercase tracking-[0.14em]">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#8f5f4a]" />
                  {t('Shop this reel', '이 릴스 속 상품')}
                </span>
                {!ytId ? (
                  <span className="font-mono-label tabular-nums flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8f5f4a] animate-pulse" />
                    {String(Math.floor(currentTime / 60)).padStart(2, '0')}:
                    {String(currentTime % 60).padStart(2, '0')}
                  </span>
                ) : (
                  <span className="font-mono-label uppercase tracking-wider">
                    {reel.productTags.length} {t('items', '개')}
                  </span>
                )}
              </div>

              {/* Active Product */}
              {activeTag && (
                <div className="flex items-center gap-3 bg-[#f0ede6] rounded-xl p-2.5 border border-[#151412]/8">
                  <img
                    src={activeTag.product.imageUrl || 'https://placehold.co/80x80'}
                    alt={t(activeTag.product.nameEn, activeTag.product.nameKo)}
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#151412]/10"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {activeTag.labelEn && (
                        <span className="text-[9px] font-bold text-[#8f5f4a] uppercase tracking-[0.14em]">
                          {t(activeTag.labelEn, activeTag.labelKo || activeTag.labelEn)}
                        </span>
                      )}
                      {activeTag.product.status === 'love_soo_pick' && (
                        <span className="inline-flex items-center gap-0.5 text-[8px] bg-[#8f5f4a]/15 text-[#8f5f4a] px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                          <Zap className="w-2 h-2" fill="currentColor" /> NURI Pick
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold truncate mt-0.5 leading-tight">
                      {t(activeTag.product.nameEn, activeTag.product.nameKo)}
                    </p>
                  </div>
                  {(() => {
                    const offer = getCountryOffer(activeTag.product.offers);
                    if (!offer) return null;
                    return (
                      <a
                        href={getGoUrl(offer.id, { src: 'reel', videoId: reel.id, country })}
                        target="_blank"
                        rel="noreferrer"
                        title={t('Buy on', '구매:') + ' ' + offer.retailer}
                        className="shrink-0 bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-semibold px-3.5 py-2 rounded-full transition-colors inline-flex items-center gap-1"
                      >
                        {offer.priceDisplay || `$${activeTag.product.priceUsd}`}
                        <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                      </a>
                    );
                  })()}
                </div>
              )}

              {/* Timestamp Pills */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                {reel.productTags.map((tag) => {
                  const isCurrent = activeTag?.id === tag.id;
                  return (
                    <button
                      key={tag.id}
                      onClick={() => {
                        if (videoRef.current) {
                          videoRef.current.currentTime = tag.startSeconds;
                        }
                        setCurrentTime(tag.startSeconds);
                      }}
                      title={t('Jump to', '이동:') + ' ' + t(tag.product.nameEn, tag.product.nameKo)}
                      className={`text-[11px] px-2.5 py-1 rounded-full whitespace-nowrap transition-all font-medium ${
                        isCurrent
                          ? 'bg-[#8f5f4a] text-white shadow-sm'
                          : 'bg-[#f0ede6] text-[#4b473f] hover:bg-[#e0dbd2]'
                      }`}
                    >
                      {t(tag.product.nameEn, tag.product.nameKo).split('(')[0].trim()}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ReelsPage: React.FC = () => {
  const { t } = useApp();
  const [reels, setReels] = useState<Reel[]>([]);
  const [category, setCategory] = useState('all');
  const [muted, setMuted] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLoading(true);
    apiGet<Reel[]>(`/api/reels?category=${category}`)
      .then(setReels)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category]);

  const categories = [
    { id: 'all', en: 'All', ko: '전체' },
    { id: 'street_food', en: 'Street Food', ko: '길거리 음식' },
    { id: 'comfort_food', en: 'Comfort Food', ko: '집밥' },
    { id: 'snacks', en: 'Snacks', ko: '간식' },
  ];

  return (
    <div className="w-full">

      {/* ===== Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a] bg-[#8f5f4a]/8 px-3 py-1 rounded-full">
                <Play className="w-3 h-3" fill="currentColor" /> NURI Reels
              </span>
              <h1 className="font-display text-5xl sm:text-6xl font-normal tracking-tight leading-[0.9] capitalize">
                {t('Watch it,', '보고,')}
                <em className="text-[#6f6a62]">{t(' cart it, cook it...', ' 담고, 요리하고.')}</em>
              </h1>
              <p className="text-sm text-[#6f6a62] leading-relaxed max-w-4xl capitalize">
                {t(
                  "Watch LOVE SOO's Korean food Shorts, tap View Recipe for an AI-curated step-by-step guide tailored to your needs.",
                  '러브수의 한식 숏폼을 감상하고, 레시피 보기를 눌러 원하는 조건에 맞춘 AI 큐레이션 단계별 가이드를 확인하세요.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-label uppercase tracking-wider bg-white/70 border border-[#151412]/10 rounded-full px-3.5 py-2">
                <Film className="w-3.5 h-3.5 text-[#6f6a62]" />
                {reels.length} {t('Reels', '개 릴스')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Category Filter Bar ===== */}
      <section className="w-full border-b border-[#151412]/10 bg-[#faf9f6] sticky top-0 z-30 backdrop-blur-md bg-[#faf9f6]/95">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#6f6a62] shrink-0 pr-3 border-r border-[#151412]/15">
            {t('Categories', '카테고리')}
          </span>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                category === c.id
                  ? 'bg-[#151412] text-[#faf9f6]'
                  : 'bg-[#f0ede6] text-[#4b473f] border border-[#151412]/10 hover:border-[#151412]/40'
              }`}
            >
              {t(c.en, c.ko)}
            </button>
          ))}
        </div>
      </section>

      {/* ===== Content ===== */}
      {loading ? (
        <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[9/16] max-h-[720px] bg-[#f0ede6] rounded-3xl animate-pulse"
              />
            ))}
          </div>
        </div>
      ) : reels.length === 0 ? (
        <div className="w-full px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-md mx-auto bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl py-16 px-6 text-center space-y-3">
            <Film className="w-10 h-10 mx-auto text-[#8f5f4a]/50" />
            <p className="text-sm text-[#6f6a62]">
              {t(
                'No reels in this category yet.',
                '이 카테고리에 아직 릴스가 없습니다.'
              )}
            </p>
            <button
              onClick={() => setCategory('all')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8f5f4a] hover:underline"
            >
              {t('View all reels', '전체 릴스 보기')} →
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* ===== Desktop: Grid Layout ===== */}
          <div className="hidden md:block w-full px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {reels.map((reel, i) => (
                <div
                  key={reel.id}
                  className="relative aspect-[9/16] max-h-[720px] rounded-3xl overflow-hidden border border-[#151412]/10 shadow-[0_20px_50px_-20px_rgba(21,20,18,0.35)] hover:shadow-[0_28px_60px_-20px_rgba(21,20,18,0.45)] transition-shadow group"
                >
                  <ReelCard
                    reel={reel}
                    muted={muted}
                    onToggleMute={() => setMuted(!muted)}
                    isActive={i === activeIndex}
                  />
                  {/* Index Badge */}
                  <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white font-mono-label text-[9px] uppercase tracking-wider">
                    {String(i + 1).padStart(2, '0')} / {String(reels.length).padStart(2, '0')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ===== Mobile: Full-Bleed Snap Scroll ===== */}
          <div
            ref={scrollRef}
            className="md:hidden h-[calc(100vh-9rem)] overflow-y-scroll snap-y snap-mandatory no-scrollbar"
            onScroll={(e) => {
              const el = e.currentTarget;
              const idx = Math.round(el.scrollTop / el.clientHeight);
              if (idx !== activeIndex) setActiveIndex(idx);
            }}
          >
            {reels.map((reel) => (
              <div key={reel.id} className="h-full snap-start">
                <ReelCard
                  reel={reel}
                  muted={muted}
                  onToggleMute={() => setMuted(!muted)}
                  isActive
                />
              </div>
            ))}
          </div>
        </>
      )}

    </div>
  );
};