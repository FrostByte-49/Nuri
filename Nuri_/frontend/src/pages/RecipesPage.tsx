import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ChefHat, Clock, Flame, Zap, ShoppingBag,
  ExternalLink, Bookmark, Loader2, UtensilsCrossed, Film, X,
  BookOpen, Timer, Users, ArrowRight, Leaf
} from 'lucide-react';
import { apiGet, apiPost, getGoUrl } from '../lib/api';
import { formatConvertedPrice } from '../lib/currency';
import { useApp } from '../context/AppContext';

interface Offer {
  id: string;
  retailer: string;
  countryCodes: string[];
  priceDisplay: string | null;
}

interface StoreProduct {
  id: string;
  nameEn: string;
  nameKo: string;
  category: string;
  imageUrl: string | null;
  priceUsd: number;
  offers: Offer[];
}

interface GeneratedIngredient {
  nameEn: string;
  nameKo: string;
  amount: string;
  substitutionNoteEn?: string | null;
  productId?: string | null;
}

interface GeneratedRecipe {
  id?: string;
  videoId: string;
  spiceLevel: string;
  dietary: string[];
  servings: number;
  model: string;
  videoTitle: string;
  videoUrl?: string | null;
  posterUrl?: string | null;
  titleEn: string;
  titleKo: string;
  summaryEn: string;
  summaryKo: string;
  prepTimeMin: number;
  cookTimeMin: number;
  difficulty: string;
  ingredients: GeneratedIngredient[];
  stepsEn: string[];
  stepsKo: string[];
  matchedProducts: StoreProduct[];
  createdAt?: string;
}

interface ReelDetail {
  id: string;
  titleEn: string;
  titleKo: string;
  captionEn: string;
  captionKo: string;
  videoUrl: string;
  posterUrl?: string | null;
  originalUrl: string | null;
  category: string;
  creator: { name: string; handle: string };
}

const SPICE_LEVELS = [
  { id: 'Mild', en: 'Mild', ko: '순한맛' },
  { id: 'Medium', en: 'Medium', ko: '보통' },
  { id: 'Spicy', en: 'Spicy', ko: '매운맛' },
  { id: 'Korean Fire', en: 'Korean Fire', ko: '불닭급' },
];

const DIETARY_OPTIONS = [
  { id: 'Vegetarian', en: 'Vegetarian', ko: '채식' },
  { id: 'Vegan', en: 'Vegan', ko: '비건' },
  { id: 'Nut-Free', en: 'Nut-Free', ko: '견과류 제외' },
  { id: 'Gluten-Free', en: 'Gluten-Free', ko: '글루텐 프리' },
  { id: 'Dairy-Free', en: 'Dairy-Free', ko: '유제품 제외' },
];

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export const RecipesPage: React.FC = () => {
  const { id: routeVideoId } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { t, lang, user, country, savedProducts, toggleSaveProduct } = useApp();

  const storageKey = `nuri_generated_recipes_${user?.id || 'guest'}`;

  const [savedList, setSavedList] = useState<GeneratedRecipe[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  });
  const [loadingList, setLoadingList] = useState(true);

  const [activeReel, setActiveReel] = useState<ReelDetail | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<GeneratedRecipe | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [spiceLevel, setSpiceLevel] = useState('Medium');
  const [dietary, setDietary] = useState<string[]>([]);
  const [servings, setServings] = useState(2);

  const persistLocalRecipe = (rec: GeneratedRecipe) => {
    setSavedList((prev) => {
      const key = `${rec.videoId}:${rec.spiceLevel}:${[...(rec.dietary || [])].sort().join(',')}:${rec.servings}`;
      const filtered = prev.filter(
        (x) =>
          `${x.videoId}:${x.spiceLevel}:${[...(x.dietary || [])].sort().join(',')}:${x.servings}` !== key
      );
      const next = [rec, ...filtered].slice(0, 30);
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    setLoadingList(true);
    const localRaw: GeneratedRecipe[] = (() => {
      try {
        return JSON.parse(localStorage.getItem(storageKey) || '[]');
      } catch {
        return [];
      }
    })();
    setSavedList(localRaw);

    const qs = user?.id ? `?userId=${encodeURIComponent(user.id)}` : '';
    apiGet<GeneratedRecipe[]>(`/api/recipes/saved${qs}`, true)
      .then((dbRows) => {
        if (Array.isArray(dbRows) && dbRows.length > 0) {
          const seen = new Set(
            dbRows.map(
              (x) =>
                `${x.videoId}:${x.spiceLevel}:${[...(x.dietary || [])].sort().join(',')}:${x.servings}`
            )
          );
          const merged = [
            ...dbRows,
            ...localRaw.filter(
              (x) =>
                !seen.has(
                  `${x.videoId}:${x.spiceLevel}:${[...(x.dietary || [])].sort().join(',')}:${x.servings}`
                )
            ),
          ];
          setSavedList(merged);
          localStorage.setItem(storageKey, JSON.stringify(merged));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingList(false));
  }, [user?.id, storageKey]);

  const generateRecipe = async (
    reelData: ReelDetail,
    opts?: { spice?: string; diet?: string[]; srv?: number }
  ) => {
    const sp = opts?.spice ?? spiceLevel;
    const dt = opts?.diet ?? dietary;
    const sv = opts?.srv ?? servings;
    setGenerating(true);
    try {
      const data = await apiPost<GeneratedRecipe>('/api/recipes/generate', {
        videoId: reelData.id,
        userId: user?.id || 'guest',
        spiceLevel: sp,
        dietary: dt,
        servings: sv,
      });
      const enriched: GeneratedRecipe = {
        ...data,
        videoId: reelData.id,
        spiceLevel: sp,
        dietary: dt,
        servings: sv,
        videoUrl: reelData.videoUrl,
        posterUrl: reelData.posterUrl || null,
      };
      setActiveRecipe(enriched);
      persistLocalRecipe(enriched);
    } catch (err) {
      console.error('Failed to generate recipe:', err);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    if (!routeVideoId) {
      setModalOpen(false);
      return;
    }
    setModalOpen(true);
    setLoadingDetail(true);

    const existingLocal = savedList.find((x) => x.videoId === routeVideoId);
    if (existingLocal) {
      setSpiceLevel(existingLocal.spiceLevel || 'Medium');
      setDietary(existingLocal.dietary || []);
      setServings(existingLocal.servings || 2);
      setActiveRecipe(existingLocal);
      apiGet<ReelDetail>(`/api/reels/${routeVideoId}`)
        .then(setActiveReel)
        .catch(console.error)
        .finally(() => setLoadingDetail(false));
      return;
    }

    setActiveRecipe(null);
    const qs = user?.id ? `?userId=${encodeURIComponent(user.id)}` : '';
    Promise.all([
      apiGet<ReelDetail>(`/api/reels/${routeVideoId}`),
      apiGet<GeneratedRecipe[]>(`/api/recipes/saved${qs}`, true).catch(() => [] as GeneratedRecipe[]),
    ])
      .then(([r, dbSaved]) => {
        setActiveReel(r);
        const existingDb = Array.isArray(dbSaved) ? dbSaved.find((x) => x.videoId === routeVideoId) : undefined;
        if (existingDb) {
          setSpiceLevel(existingDb.spiceLevel || 'Medium');
          setDietary(existingDb.dietary || []);
          setServings(existingDb.servings || 2);
          setActiveRecipe(existingDb);
          persistLocalRecipe(existingDb);
          return;
        }
        return generateRecipe(r);
      })
      .catch(console.error)
      .finally(() => setLoadingDetail(false));
  }, [routeVideoId]);

  const openSavedCard = (rec: GeneratedRecipe) => {
    setSpiceLevel(rec.spiceLevel || 'Medium');
    setDietary(rec.dietary || []);
    setServings(rec.servings || 2);
    setActiveRecipe(rec);
    setModalOpen(true);
    if (rec.videoId) {
      setLoadingDetail(true);
      apiGet<ReelDetail>(`/api/reels/${rec.videoId}`)
        .then(setActiveReel)
        .catch(() => {
          setActiveReel({
            id: rec.videoId,
            titleEn: rec.videoTitle,
            titleKo: rec.titleKo,
            captionEn: rec.summaryEn,
            captionKo: rec.summaryKo,
            videoUrl: rec.videoUrl || '',
            posterUrl: rec.posterUrl,
            originalUrl: rec.videoUrl || null,
            category: 'korean_food',
            creator: { name: 'LOVE SOO', handle: '@lovesooofficial' },
          });
        })
        .finally(() => setLoadingDetail(false));
    }
  };

  const closeWindow = () => {
    setModalOpen(false);
    if (routeVideoId) navigate('/recipes');
  };

  const toggleDietary = (item: string) => {
    setDietary((prev) =>
      prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]
    );
  };

  const getCountryOffer = (offers: Offer[]) =>
    offers.find((o) => o.countryCodes.includes(country)) ||
    offers.find((o) => o.countryCodes.includes('GLOBAL')) ||
    offers[0];

  const activeVideoUrl = activeReel?.videoUrl || activeRecipe?.videoUrl || '';
  const ytId = activeVideoUrl ? getYouTubeId(activeVideoUrl) : null;

  return (
    <div className="w-full">

      {/* ===== Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a] bg-[#8f5f4a]/8 px-3 py-1 rounded-full">
                <UtensilsCrossed className="w-3 h-3" /> NURI AI Kitchen
              </span>
              <h1 className="font-display text-5xl sm:text-6xl font-normal tracking-tight leading-[0.9]">
                {t('Saved', '저장된')}
                <em className="text-[#6f6a62]">{t(' Recipes...', ' 레시피.')}</em>
              </h1>
              <p className="text-sm text-[#6f6a62] leading-relaxed max-w-3xl capitalize">
                {t(
                  'Your personalized Korean recipes, tap any card to reopen the reel, full step-by-step guide, & matching store products.',
                  '나만의 맞춤 한식 레시피 — 카드를 눌러 릴스 영상, 단계별 가이드, 추천 상품을 바로 확인하세요.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-label uppercase tracking-wider bg-white/70 border border-[#151412]/10 rounded-full px-3.5 py-2">
                <BookOpen className="w-3.5 h-3.5 text-[#6f6a62]" />
                {savedList.length} {t('Recipes', '개 레시피')}
              </span>
              <Link
                to="/reels"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-medium transition"
              >
                <Film className="w-3.5 h-3.5" />
                {t('Browse Reels', '릴스 둘러보기')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Recipe Cards Grid ===== */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
        {loadingList && savedList.length === 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-3xl bg-[#f0ede6] animate-pulse" />
            ))}
          </div>
        ) : savedList.length === 0 ? (
          <div className="max-w-lg mx-auto bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl p-10 sm:p-14 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-[#8f5f4a]" />
            </div>
            <div className="space-y-1.5 capitalize">
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#151412]">
                {t('No curated recipes yet', '아직 생성된 레시피가 없습니다')}
              </h2>
              <p className="text-sm text-[#6f6a62] leading-relaxed">
                {t(
                  'Open any food reel & tap the Recipe icon to generate a step-by-step Korean recipe tailored to your taste.',
                  '릴스에서 레시피 아이콘을 눌러 나만의 맞춤형 한식 레시피를 생성해보세요.'
                )}
              </p>
            </div>
            <Link
              to="/reels"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#151412] text-white text-xs font-medium hover:bg-[#8f5f4a] transition"
            >
              {t('Explore Reels', '릴스 보러가기')}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {savedList.map((r, idx) => (
              <button
                key={r.id || `${r.videoId}-${idx}`}
                type="button"
                onClick={() => openSavedCard(r)}
                className="group text-left bg-white rounded-2xl border border-[#151412]/10 overflow-hidden flex flex-col hover:border-[#8f5f4a]/60 hover:shadow-[0_24px_48px_-20px_rgba(21,20,18,0.2)] hover:-translate-y-0.5 transition-all duration-300"
              >
                {/* Poster Image */}
                {r.posterUrl ? (
                  <div className="aspect-[16/10] bg-[#f0ede6] overflow-hidden relative">
                    <img
                      src={r.posterUrl}
                      alt={t(r.titleEn, r.titleKo)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#151412]/10 font-mono-label text-[9px] uppercase tracking-wider font-semibold text-[#8f5f4a]">
                      <Flame className="w-2.5 h-2.5" fill="currentColor" /> {r.spiceLevel}
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gradient-to-br from-[#f0ede6] to-[#e8e3d8] relative flex items-center justify-center">
                    <UtensilsCrossed className="w-8 h-8 text-[#8f5f4a]/50" />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#151412]/10 font-mono-label text-[9px] uppercase tracking-wider font-semibold text-[#8f5f4a]">
                      <Flame className="w-2.5 h-2.5" fill="currentColor" /> {r.spiceLevel}
                    </div>
                  </div>
                )}

                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  {/* Meta Row */}
                  <div className="flex items-center gap-2 text-[10px] font-mono-label uppercase tracking-[0.14em] text-[#6f6a62]">
                    <span className="inline-flex items-center gap-1">
                      <Timer className="w-3 h-3" />
                      {r.prepTimeMin + r.cookTimeMin} {t('min', '분')}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {r.servings} {t('srv', '인분')}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="font-display text-lg font-normal text-[#151412] group-hover:text-[#8f5f4a] transition leading-snug line-clamp-2">
                    {t(r.titleEn, r.titleKo)}
                  </h2>

                  {/* Summary */}
                  <p className="text-[11px] text-[#6f6a62] line-clamp-2 leading-relaxed flex-1">
                    {t(r.summaryEn, r.summaryKo)}
                  </p>

                  {/* Dietary Tags */}
                  {r.dietary?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {r.dietary.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#4b6b5b]/10 text-[9px] font-medium text-[#4b6b5b] uppercase tracking-wider"
                        >
                          <Leaf className="w-2 h-2" /> {d}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="pt-2.5 border-t border-[#151412]/8 flex items-center justify-between text-[10px] font-mono-label uppercase tracking-wider">
                    <span className="text-[#6f6a62]">
                      {r.stepsEn?.length || 0} {t('steps', '단계')} · {r.matchedProducts?.length || 0} {t('items', '상품')}
                    </span>
                    <span className="font-semibold text-[#8f5f4a] inline-flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
                      {t('Open', '열기')} <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===== Recipe Modal ===== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 lg:p-6">
          <div className="bg-[#faf9f6] w-full max-w-7xl h-[95vh] lg:h-[92vh] rounded-3xl overflow-hidden border border-[#151412]/15 shadow-2xl flex flex-col">

            {/* ===== Modal Header ===== */}
            <div className="px-4 sm:px-5 py-3 bg-white/80 backdrop-blur-md border-b border-[#151412]/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={closeWindow}
                  className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-mono-label uppercase tracking-wider text-[#6f6a62] hover:text-[#151412] transition shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('All Recipes', '전체 레시피')}</span>
                </button>
                <span className="text-[#151412]/20 hidden sm:inline">|</span>
                <span className="text-xs font-medium text-[#151412] truncate">
                  {activeRecipe?.videoTitle || activeReel?.titleEn || t('Curated Recipe', '맞춤 레시피')}
                </span>
              </div>
              <button
                onClick={closeWindow}
                className="p-2 rounded-full hover:bg-[#151412]/5 text-[#151412] transition shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ===== Modal Body ===== */}
            <div className="flex-1 overflow-y-auto">
              {loadingDetail && !activeRecipe ? (
                <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#6f6a62]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#8f5f4a]" />
                  {t('Loading reel & curating recipe...', '릴스 및 맞춤 레시피를 불러오는 중...')}
                </div>
              ) : (
                <div className="p-4 sm:p-6">
                  <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-start">

                    {/* ===== Left: Reel Embed ===== */}
                    <div className="lg:col-span-4 space-y-3 lg:sticky lg:top-0">
                      <div className="relative aspect-[9/16] w-full rounded-2xl overflow-hidden bg-[#151412] border border-[#151412]/10 shadow-lg">
                        {ytId ? (
                          <iframe
                            src={`https://www.youtube.com/embed/${ytId}?playsinline=1&rel=0&modestbranding=1`}
                            title={activeRecipe?.videoTitle || activeReel?.titleEn || 'Recipe Reel'}
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                            className="absolute inset-0 w-full h-full border-0"
                          />
                        ) : activeVideoUrl ? (
                          <video
                            src={activeVideoUrl}
                            controls
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        ) : null}
                      </div>

                      {activeReel?.originalUrl && (
                        <a
                          href={activeReel.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#6f6a62] hover:text-[#151412] transition"
                        >
                          {t('Watch on YouTube', 'YouTube에서 보기')}{' '}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {/* ===== Right: Preferences + Recipe + Store ===== */}
                    <div className="lg:col-span-8 space-y-4">

                      {/* Preference Controls */}
                      <div className="bg-[#f0ede6] rounded-2xl border border-[#151412]/10 overflow-hidden">
                                          
                        {/* Header Row */}
                        <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-3 flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#151412]">
                              {t('Customize Your Recipe', '맞춤 레시피 설정')}
                            </h2>
                            <p className="text-[11px] sm:text-xs text-[#6f6a62]">
                              {t(
                                'Adjust spice, dietary needs, & servings.',
                                '맵기, 식단 제한, 인분을 선택해 레시피를 업데이트하세요.'
                              )}
                            </p>
                          </div>
                          {activeReel && (
                            <button
                              onClick={() => generateRecipe(activeReel)}
                              disabled={generating}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-medium transition disabled:opacity-60 shrink-0"
                            >
                              {generating ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Zap className="w-3.5 h-3.5" fill="currentColor" />
                              )}
                              {generating
                                ? t('Curating...', '생성 중...')
                                : t('Update Recipe', '레시피 업데이트')}
                            </button>
                          )}
                        </div>
                        
                        {/* 3-Column Preference Grid with Dividers */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#151412]/10 border-t border-[#151412]/10">
                        
                          {/* Column 1: Servings */}
                          <div className="px-4 sm:px-5 py-4 space-y-2.5">
                            <label className="flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                              <Users className="w-3 h-3 text-[#8f5f4a]" />
                              {t('Servings', '인분')}
                            </label>
                            <div className="grid grid-cols-4 gap-1.5">
                              {[1, 2, 3, 4, 6, 8].map((n) => (
                                <button
                                  key={n}
                                  onClick={() => setServings(n)}
                                  className={`py-2 rounded-lg text-xs font-medium border transition ${
                                    servings === n
                                      ? 'bg-[#151412] text-white border-[#151412]'
                                      : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#151412]/40'
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>
                            
                          {/* Column 2: Spice Level */}
                          <div className="px-4 sm:px-5 py-4 space-y-2.5">
                            <label className="flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                              <Flame className="w-3 h-3 text-[#8f5f4a]" />
                              {t('Spice Level', '맵기 조절')}
                            </label>
                            <div className="grid grid-cols-2 gap-1.5">
                              {SPICE_LEVELS.map((s) => (
                                <button
                                  key={s.id}
                                  onClick={() => setSpiceLevel(s.id)}
                                  className={`py-2 px-1.5 rounded-lg text-[11px] font-medium border transition ${
                                    spiceLevel === s.id
                                      ? 'bg-[#8f5f4a] text-white border-[#8f5f4a]'
                                      : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#8f5f4a]/40'
                                  }`}
                                >
                                  {t(s.en, s.ko)}
                                </button>
                              ))}
                            </div>
                          </div>
                            
                          {/* Column 3: Dietary */}
                          <div className="px-4 sm:px-5 py-4 space-y-2.5">
                            <label className="flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                              <Leaf className="w-3 h-3 text-[#8f5f4a]" />
                              {t('Dietary', '식단 옵션')}
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              {DIETARY_OPTIONS.map((d) => {
                                const active = dietary.includes(d.id);
                                return (
                                  <button
                                    key={d.id}
                                    onClick={() => toggleDietary(d.id)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition ${
                                      active
                                        ? 'bg-[#151412] text-white border-[#151412]'
                                        : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#151412]/40'
                                    }`}
                                  >
                                    {t(d.en, d.ko)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                            
                        </div>
                      </div>

                      {/* Recipe Content */}
                      {generating && !activeRecipe ? (
                        <div className="bg-white rounded-2xl p-8 border border-[#151412]/10 flex items-center justify-center gap-3 text-sm text-[#6f6a62] capitalize">
                          <Loader2 className="w-4 h-4 animate-spin text-[#8f5f4a]" />
                          {t('Curating your personalized Korean recipe...', '맞춤형 한식 레시피를 생성하고 있습니다...')}
                        </div>
                      ) : (
                        activeRecipe && (
                          <>
                            {/* Recipe Header */}
                            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#151412]/10 space-y-4">
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] font-mono-label uppercase tracking-wider text-[#8f5f4a]">
                                  <span className="inline-flex items-center gap-1">
                                    <ChefHat className="w-3.5 h-3.5" /> {activeRecipe.difficulty}
                                  </span>
                                  <span className="text-[#151412]/30">|</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />{' '}
                                    {activeRecipe.prepTimeMin + activeRecipe.cookTimeMin} {t('min', '분')}
                                  </span>
                                  <span className="text-[#151412]/30">|</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Users className="w-3.5 h-3.5" /> {activeRecipe.servings} {t('servings', '인분')}
                                  </span>
                                </div>
                                <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#151412] leading-tight">
                                  {t(activeRecipe.titleEn, activeRecipe.titleKo)}
                                </h3>
                                <p className="text-sm text-[#4b473f] leading-relaxed">
                                  {t(activeRecipe.summaryEn, activeRecipe.summaryKo)}
                                </p>
                              </div>
                            </div>

                            {/* Ingredients */}
                            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#151412]/10 space-y-3">
                              <h4 className="font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#6f6a62] flex items-center gap-2">
                                <UtensilsCrossed className="w-3.5 h-3.5 text-[#8f5f4a]" />
                                {t('Ingredients', '재료')}
                              </h4>
                              <div className="grid sm:grid-cols-2 gap-2">
                                {activeRecipe.ingredients.map((ing, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#f6f4ef] border border-[#151412]/8"
                                  >
                                    <div className="space-y-0.5 min-w-0">
                                      <p className="text-xs font-medium text-[#151412]">
                                        {t(ing.nameEn, ing.nameKo)}
                                      </p>
                                      {ing.substitutionNoteEn && (
                                        <p className="text-[10px] text-[#8f5f4a] leading-relaxed">
                                          {ing.substitutionNoteEn}
                                        </p>
                                      )}
                                    </div>
                                    <span className="text-[11px] font-mono-label text-[#6f6a62] shrink-0 tabular-nums">
                                      {ing.amount}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Steps */}
                            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#151412]/10 space-y-3">
                              <h4 className="font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#6f6a62] flex items-center gap-2">
                                <BookOpen className="w-3.5 h-3.5 text-[#8f5f4a]" />
                                {t('Step-by-Step Guide', '조리 순서')}
                              </h4>
                              <ol className="space-y-3">
                                {(lang === 'ko' && activeRecipe.stepsKo.length
                                  ? activeRecipe.stepsKo
                                  : activeRecipe.stepsEn
                                ).map((step, idx) => (
                                  <li
                                    key={idx}
                                    className="flex gap-3 text-sm text-[#151412] leading-relaxed"
                                  >
                                    <span className="w-6 h-6 rounded-full bg-[#8f5f4a] text-white text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                      {idx + 1}
                                    </span>
                                    <span className="pt-0.5">{step}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>

                            {/* Matched Products */}
                            {activeRecipe.matchedProducts?.length > 0 && (
                              <div className="bg-[#f0ede6] rounded-2xl p-5 border border-[#151412]/10 space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                  <h4 className="font-display text-lg font-normal text-[#151412] flex items-center gap-2">
                                    <ShoppingBag className="w-4 h-4 text-[#8f5f4a]" />
                                    {t('Cart It, Cook It', '장바구니 담고, 요리하기')}
                                  </h4>
                                  <Link
                                    to="/shop"
                                    className="text-xs font-medium text-[#8f5f4a] hover:underline inline-flex items-center gap-1"
                                  >
                                    {t('Full Store', '전체 스토어')} <ArrowRight className="w-3 h-3" />
                                  </Link>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-2.5">
                                  {activeRecipe.matchedProducts.map((p) => {
                                    const offer = getCountryOffer(p.offers || []);
                                    const isSaved = savedProducts.includes(p.id);
                                    return (
                                      <div
                                        key={p.id}
                                        className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-[#151412]/10 hover:border-[#8f5f4a]/40 transition"
                                      >
                                        <img
                                          src={p.imageUrl || 'https://placehold.co/64x64'}
                                          alt={t(p.nameEn, p.nameKo)}
                                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                                        />
                                        <div className="min-w-0 flex-1">
                                          <p className="text-xs font-semibold text-[#151412] truncate">
                                            {t(p.nameEn, p.nameKo)}
                                          </p>
                                          <p className="text-[11px] font-mono-label text-[#8f5f4a] tabular-nums">
                                            {formatConvertedPrice(offer?.priceDisplay, p.priceUsd, country)}
                                          </p>
                                        </div>
                                        <button
                                          onClick={() => toggleSaveProduct(p.id)}
                                          className={`p-1.5 rounded-full border transition shrink-0 ${
                                            isSaved
                                              ? 'bg-[#c9a888]/25 border-[#8f5f4a] text-[#8f5f4a]'
                                              : 'border-[#151412]/15 text-[#6f6a62] hover:border-[#8f5f4a]'
                                          }`}
                                          title={t('Save', '저장')}
                                        >
                                          <Bookmark
                                            className="w-3.5 h-3.5"
                                            fill={isSaved ? 'currentColor' : 'none'}
                                          />
                                        </button>
                                        {offer && (
                                          <a
                                            href={getGoUrl(offer.id, {
                                              src: 'recipe',
                                              videoId: activeRecipe.videoId,
                                              country,
                                            })}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-[11px] font-medium transition shrink-0"
                                          >
                                            {t('Buy', '구매')}{' '}
                                            <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                                          </a>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};