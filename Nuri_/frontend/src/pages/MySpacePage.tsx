import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User, Bookmark, Film, Zap, Trash2,
  ShoppingBag, ArrowRight, MapPin, Clock, ExternalLink, UtensilsCrossed
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiGet, getGoUrl, API_BASE } from '../lib/api';
import { formatConvertedPrice } from '../lib/currency';

interface Product {
  id: string;
  nameEn: string;
  nameKo: string;
  category: string;
  imageUrl: string | null;
  priceUsd: number;
  offers: { id: string; retailer: string; countryCodes: string[]; priceDisplay: string | null }[];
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
}

interface SkinReport {
  id: string;
  skinType: string;
  concerns: string[];
  summary: string;
  routineSteps: string[];
  date?: string;
  createdAt?: string;
}

type Tab = 'products' | 'reels' | 'reports';

export const MySpacePage: React.FC = () => {
  const {
    t, user, isAuthenticated, savedReels, toggleSaveReel, savedProducts,
    toggleSaveProduct, country
  } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [savedCategory, setSavedCategory] = useState('all');
  const [skinHistory, setSkinHistory] = useState<SkinReport[]>([]);

  // Load Saved Skin Reports From DB + Merge With LocalStorage
  useEffect(() => {
    const historyKey = `nuri_skin_history_${user?.id || 'guest'}`;
    const localRaw: SkinReport[] = (() => {
      try {
        return JSON.parse(localStorage.getItem(historyKey) || '[]');
      } catch {
        return [];
      }
    })();
    setSkinHistory(localRaw);

    if (user?.id) {
      apiGet<{ skinReports?: SkinReport[] }>(`/api/saved/${user.id}`, true)
        .then((res) => {
          if (Array.isArray(res.skinReports) && res.skinReports.length > 0) {
            const seen = new Set(res.skinReports.map((r) => `${r.skinType}:${r.summary.slice(0, 60)}`));
            const merged = [
              ...res.skinReports,
              ...localRaw.filter((r) => !seen.has(`${r.skinType}:${(r.summary || '').slice(0, 60)}`)),
            ];
            setSkinHistory(merged);
            localStorage.setItem(historyKey, JSON.stringify(merged.slice(0, 20)));
          }
        })
        .catch(() => {
          // Keep LocalStorage Fallback
        });
    }
  }, [user?.id]);

  // Load Saved Products
  useEffect(() => {
    if (savedProducts.length === 0) {
      setProducts([]);
      return;
    }
    apiGet<Product[]>('/api/products')
      .then((all) => setProducts(all.filter((p) => savedProducts.includes(p.id))))
      .catch(console.error);
  }, [savedProducts]);

  // Load Saved Reels
  useEffect(() => {
    if (savedReels.length === 0) {
      setReels([]);
      return;
    }
    apiGet<Reel[]>('/api/reels')
      .then((all) => setReels(all.filter((r) => savedReels.includes(r.id))))
      .catch(console.error);
  }, [savedReels]);

  const deleteReport = async (report: SkinReport) => {
    const historyKey = `nuri_skin_history_${user?.id || 'guest'}`;
    setSkinHistory((prev) => {
      const next = prev.filter((r) => r.id !== report.id);
      localStorage.setItem(historyKey, JSON.stringify(next));
      return next;
    });
    if (user?.id && report.id && !/^\d+$/.test(report.id)) {
      fetch(`${API_BASE}/api/saved/skin-reports/${report.id}`, { method: 'DELETE' }).catch(console.error);
    }
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest Explorer';

  const getCountryOffer = (offers: Product['offers']) =>
    offers.find((o) => o.countryCodes.includes(country)) ||
    offers.find((o) => o.countryCodes.includes('GLOBAL')) ||
    offers[0];

  const categories = ['all', ...Array.from(new Set(products.map((p) => p.category)))];
  const filteredProducts =
    savedCategory === 'all' ? products : products.filter((p) => p.category === savedCategory);

  return (
    <div className="w-full">

      {/* ===== Profile Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex items-center gap-5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] text-white flex items-center justify-center font-display text-3xl shadow-[0_12px_28px_-12px_rgba(143,95,74,0.5)]">
                  {isAuthenticated ? (
                    displayName.slice(0, 2).toUpperCase()
                  ) : (
                    <User className="w-9 h-9" />
                  )}
                </div>
                {isAuthenticated && (
                  <span
                    className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#4b6b5b] border-2 border-[#f0ede6]"
                    title="Synced"
                  />
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a] bg-[#8f5f4a]/8 px-3 py-1 rounded-full">
                  <User className="w-3 h-3" /> {t('NURI Profile', 'NURI 프로필')}
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#151412] truncate">
                  {displayName}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#6f6a62]">
                  {user?.email && <span className="truncate">{user.email}</span>}
                  <span className="inline-flex items-center gap-1 font-mono-label text-[10px] uppercase tracking-wider">
                    <MapPin className="w-3 h-3 text-[#8f5f4a]" /> {country}
                  </span>
                  <span>|</span>
                  <span>
                    {isAuthenticated
                      ? t('Synced across devices', '계정 동기화됨')
                      : t('Guest mode (local)', '게스트 모드')}
                  </span>
                </div>
              </div>
            </div>

            {!isAuthenticated && (
              <Link
                to="/auth"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-medium transition shrink-0"
              >
                {t('Sign In to Sync', '로그인하여 동기화')} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ===== 3-Section Full-Width Tab Bar (TravelPage Pattern) ===== */}
      <section className="w-full border-b border-[#151412]/10 bg-[#faf9f6]/95 sticky top-0 z-30 backdrop-blur-md">
        <div className="w-full px-2 sm:px-6 lg:px-8 grid grid-cols-3">
          <button
            onClick={() => setActiveTab('products')}
            className={`relative w-full flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'products' ? 'text-[#151412]' : 'text-[#6f6a62] hover:text-[#151412]'
            }`}
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            <span className="truncate">{t('Saved Products', '저장된 상품')}</span>
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                activeTab === 'products' ? 'bg-[#151412] text-white' : 'bg-[#e0dbd2] text-[#4b473f]'
              }`}
            >
              {savedProducts.length}
            </span>
            {activeTab === 'products' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8f5f4a] rounded-t-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('reels')}
            className={`relative w-full flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'reels' ? 'text-[#151412]' : 'text-[#6f6a62] hover:text-[#151412]'
            }`}
          >
            <Film className="w-4 h-4 shrink-0" />
            <span className="truncate">{t('Saved Reels', '저장된 릴스')}</span>
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                activeTab === 'reels' ? 'bg-[#151412] text-white' : 'bg-[#e0dbd2] text-[#4b473f]'
              }`}
            >
              {savedReels.length}
            </span>
            {activeTab === 'reels' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8f5f4a] rounded-t-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`relative w-full flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'reports' ? 'text-[#151412]' : 'text-[#6f6a62] hover:text-[#151412]'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span className="truncate">{t('Skin Reports', '피부 리포트')}</span>
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                activeTab === 'reports' ? 'bg-[#151412] text-white' : 'bg-[#e0dbd2] text-[#4b473f]'
              }`}
            >
              {skinHistory.length}
            </span>
            {activeTab === 'reports' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8f5f4a] rounded-t-full" />
            )}
          </button>
        </div>
      </section>

      {/* ===== Tab Content ===== */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 lg:py-10">

        {/* ===== Tab 1: Saved Products ===== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {products.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#151412]/10">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#6f6a62] shrink-0 pr-3 border-r border-[#151412]/15">
                    {t('Category', '카테고리')}
                  </span>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSavedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap capitalize transition ${
                        savedCategory === cat
                          ? 'bg-[#151412] text-white'
                          : 'bg-[#f0ede6] text-[#4b473f] border border-[#151412]/10 hover:border-[#151412]/40'
                      }`}
                    >
                      {cat === 'all' ? t('All', '전체') : cat}
                    </button>
                  ))}
                </div>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {filteredProducts.length} {t('items', '개 상품')}
                </span>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="max-w-lg mx-auto bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl p-10 sm:p-14 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-[#8f5f4a]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-normal text-[#151412]">
                    {t('No saved products yet', '저장된 상품이 없습니다')}
                  </h2>
                  <p className="text-sm text-[#6f6a62] leading-relaxed">
                    {t('Bookmark items in the Store to track prices and buy later.', '스토어에서 마음에 드는 상품을 저장해 두세요.')}
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#151412] text-white text-xs font-medium hover:bg-[#8f5f4a] transition"
                >
                  {t('Browse Store', '스토어 둘러보기')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredProducts.map((p) => {
                  const offer = getCountryOffer(p.offers);
                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-[#151412]/10 overflow-hidden flex flex-col justify-between hover:border-[#8f5f4a] transition"
                    >
                      <div className="p-4 flex gap-3.5">
                        <img
                          src={p.imageUrl || 'https://placehold.co/96x96'}
                          alt={t(p.nameEn, p.nameKo)}
                          className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#f6f4ef]"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="font-mono-label text-[9px] uppercase tracking-wider text-[#8f5f4a]">
                            {p.category}
                          </span>
                          <h3 className="text-sm font-semibold text-[#151412] line-clamp-2">
                            {t(p.nameEn, p.nameKo)}
                          </h3>
                          <p className="text-xs font-medium text-[#6f6a62]">
                            {formatConvertedPrice(offer?.priceDisplay, p.priceUsd, country)}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 py-3 bg-[#f6f4ef] border-t border-[#151412]/8 flex items-center justify-between gap-2">
                        <button
                          onClick={() => toggleSaveProduct(p.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#6f6a62] hover:text-[#151412]"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> {t('Remove', '삭제')}
                        </button>
                        {offer && (
                          <a
                            href={getGoUrl(offer.id, { src: 'shop', country })}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-medium transition"
                          >
                            {t('Buy', '구매')} <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ===== Tab 2: Saved Reels ===== */}
        {activeTab === 'reels' && (
          <div className="space-y-6">
            {reels.length === 0 ? (
              <div className="max-w-lg mx-auto bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl p-10 sm:p-14 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center">
                  <Film className="w-6 h-6 text-[#8f5f4a]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-normal text-[#151412]">
                    {t('No saved reels yet', '저장된 릴스가 없습니다')}
                  </h2>
                  <p className="text-sm text-[#6f6a62] leading-relaxed">
                    {t('Bookmark LOVE SOO food Shorts on Reels to revisit and cook them anytime.', '릴스에서 마음에 드는 숏폼을 저장해 언제든 레시피를 확인하세요.')}
                  </p>
                </div>
                <Link
                  to="/reels"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#151412] text-white text-xs font-medium hover:bg-[#8f5f4a] transition"
                >
                  {t('Watch Reels', '릴스 보러가기')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {reels.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white rounded-3xl border border-[#151412]/10 overflow-hidden flex flex-col justify-between hover:border-[#8f5f4a] transition"
                  >
                    <div>
                      <div className="relative h-52 bg-[#151412] overflow-hidden">
                        <img
                          src={r.posterUrl || 'https://images.unsplash.com/photo-1635363638580-c2809d049eee?w=600&h=800&fit=crop'}
                          alt={t(r.titleEn, r.titleKo)}
                          className="w-full h-full object-cover opacity-90"
                        />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#151412]/80 text-white text-[10px] font-mono-label uppercase tracking-wider">
                          {r.category.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="p-5 space-y-2">
                        <p className="text-[10px] font-mono-label uppercase tracking-wider text-[#8f5f4a]">
                          {r.creator?.name || 'LOVE SOO'} | @{r.creator?.handle?.replace('@', '') || 'lovesooofficial'}
                        </p>
                        <h3 className="font-display text-xl font-normal text-[#151412] line-clamp-2">
                          {t(r.titleEn, r.titleKo)}
                        </h3>
                        <p className="text-xs text-[#6f6a62] line-clamp-2 leading-relaxed">
                          {t(r.captionEn, r.captionKo)}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-3.5 bg-[#f6f4ef] border-t border-[#151412]/8 flex items-center justify-between gap-2">
                      <button
                        onClick={() => toggleSaveReel(r.id)}
                        className="inline-flex items-center gap-1 text-xs text-[#6f6a62] hover:text-[#151412]"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> {t('Remove', '삭제')}
                      </button>
                      <Link
                        to={`/recipes/${r.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-medium transition"
                      >
                        <UtensilsCrossed className="w-3.5 h-3.5" />
                        {t('Cook It', '레시피 보기')}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== Tab 3: Skin Reports ===== */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            {skinHistory.length === 0 ? (
              <div className="max-w-lg mx-auto bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl p-10 sm:p-14 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center">
                  <Zap className="w-6 h-6 text-[#8f5f4a]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-normal text-[#151412]">
                    {t('No skin reports yet', '저장된 피부 리포트가 없습니다')}
                  </h2>
                  <p className="text-sm text-[#6f6a62] leading-relaxed">
                    {t('Run an AI Skin Analysis in the K-Beauty section of the Store to save your routine here.', '스토어의 K-뷰티 AI 피부 진단을 실행하면 맞춤 루틴이 이곳에 저장됩니다.')}
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#151412] text-white text-xs font-medium hover:bg-[#8f5f4a] transition"
                >
                  {t('Open K-Beauty Advisor', 'K-뷰티 진단하기')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {skinHistory.map((rep) => {
                  const dateVal = rep.createdAt || rep.date;
                  return (
                    <div
                      key={rep.id}
                      className="bg-white rounded-3xl border border-[#151412]/10 p-6 flex flex-col justify-between gap-4 hover:border-[#8f5f4a] transition"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-[#151412] text-white text-[10px] font-mono-label uppercase">
                              {rep.skinType}
                            </span>
                            {dateVal && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#6f6a62]">
                                <Clock className="w-3 h-3" />
                                {new Date(dateVal).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => deleteReport(rep)}
                            className="p-1.5 rounded-full text-[#6f6a62] hover:text-[#151412] hover:bg-[#f0ede6]"
                            title={t('Delete report', '리포트 삭제')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {rep.concerns?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {rep.concerns.map((c) => (
                              <span
                                key={c}
                                className="px-2.5 py-0.5 rounded-full bg-[#f0ede6] text-[10px] font-medium text-[#4b473f]"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="text-sm text-[#151412] leading-relaxed">{rep.summary}</p>

                        {Array.isArray(rep.routineSteps) && rep.routineSteps.length > 0 && (
                          <ol className="space-y-1.5 pt-2 border-t border-[#151412]/10 text-xs text-[#4b473f]">
                            {rep.routineSteps.map((step, idx) => (
                              <li key={idx} className="flex gap-2">
                                <span className="font-mono-label font-semibold text-[#8f5f4a]">{idx + 1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
