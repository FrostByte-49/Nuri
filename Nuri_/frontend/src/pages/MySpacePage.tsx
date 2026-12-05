import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User, Bookmark, Film, Zap, Trash2,
  ShoppingBag, ArrowRight, MapPin, Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiGet, getGoUrl } from '../lib/api';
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

export const MySpacePage: React.FC = () => {
  const {
    t, user, isAuthenticated, savedReels, savedProducts,
    toggleSaveProduct, country
  } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [savedCategory, setSavedCategory] = useState('all');
  const [skinHistory, setSkinHistory] = useState<any[]>([]);

  useEffect(() => {
    const historyKey = `nuri_skin_history_${user?.id || 'guest'}`;
    setSkinHistory(JSON.parse(localStorage.getItem(historyKey) || '[]'));
  }, [user?.id]);

  useEffect(() => {
    if (savedProducts.length === 0) {
      setProducts([]);
      return;
    }
    apiGet<Product[]>('/api/products')
      .then((all) => setProducts(all.filter((p) => savedProducts.includes(p.id))))
      .catch(console.error);
  }, [savedProducts]);

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest Explorer';

  const stats = [
    {
      label: t('Saved Products', '저장한 상품'),
      value: savedProducts.length,
      icon: Bookmark,
      to: '/shop',
      cta: t('Browse Store', '스토어 둘러보기'),
    },
    {
      label: t('Saved Reels', '저장한 릴스'),
      value: savedReels.length,
      icon: Film,
      to: '/reels',
      cta: t('Watch Reels', '릴스 보기'),
    },
    {
      label: t('AI Skin Reports', 'AI 피부 리포트'),
      value: skinHistory.length,
      icon: Zap,
      to: '/shop',
      cta: t('Run Analysis', '분석 시작'),
    },
  ];

  return (
    <div className="w-full">

      {/* ===== Profile Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">

            {/* Left: Identity */}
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
                  <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-[#4b6b5b] border-[3px] border-[#f0ede6]" />
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a]">
                  {isAuthenticated ? t('NURI Member', 'NURI 회원') : t('Guest Session', '게스트 세션')}
                </span>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-[0.95] truncate">
                  {displayName}
                </h1>
                <p className="text-xs text-[#6f6a62] flex items-center gap-1.5 flex-wrap">
                  <MapPin className="w-3 h-3" />
                  {country}
                  <span>|</span>
                  <span className="truncate">
                    {user?.email ||
                      t(
                        'Sign in to sync AI Skin Reports & Routine Chats',
                        '로그인하여 AI 리포트와 루틴 대화를 동기화하세요'
                      )}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Quick Stats ===== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.label}
                to={s.to}
                className="group bg-white border border-[#151412]/10 rounded-2xl p-5 hover:border-[#151412]/30 hover:shadow-[0_20px_40px_-20px_rgba(21,20,18,0.18)] transition-all flex flex-col justify-between min-h-[150px]"
              >
                <div className="flex items-start justify-between">
                  <Icon className="w-5 h-5 text-[#8f5f4a]" />
                  <ArrowRight className="w-4 h-4 text-[#6f6a62] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </div>
                <div>
                  <p className="font-display text-4xl font-normal tracking-tight tabular-nums">
                    {s.value}
                  </p>
                  <p className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#6f6a62] mt-1">
                    {s.label}
                  </p>
                  <p className="text-[11px] text-[#8f5f4a] mt-2 font-medium">
                    {s.cta} →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ===== Saved Products ===== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pb-10">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#151412]/10">
          <h2 className="font-display text-2xl font-normal flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#8f5f4a]" />
            {t('Saved Products', '저장한 상품')}
          </h2>
          <Link
            to="/shop"
            className="text-xs font-medium text-[#8f5f4a] hover:underline inline-flex items-center gap-1"
          >
            {t('Browse Store', '스토어 둘러보기')} <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-2xl py-16 px-6 text-center space-y-3">
            <Bookmark className="w-8 h-8 mx-auto text-[#8f5f4a]/50" />
            <p className="text-sm text-[#6f6a62] max-w-lg mx-auto capitalize">
              {t(
                'No saved products yet. Tap the bookmark icon on any product in the Store.',
                '아직 저장한 상품이 없습니다. 스토어에서 북마크 아이콘을 눌러 저장하세요.'
              )}
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#151412] text-[#f6f4ef] px-4 py-2 rounded-full hover:bg-[#2c2a26] transition"
            >
              {t('Explore Store', '스토어 둘러보기')} <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {['all', ...Array.from(new Set(products.map((p) => p.category)))].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSavedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize whitespace-nowrap transition ${
                    savedCategory === cat
                      ? 'bg-[#151412] text-[#f6f4ef]'
                      : 'bg-[#f0ede6] text-[#151412] border border-[#151412]/10 hover:border-[#151412]/30'
                  }`}
                >
                  {cat === 'all' ? t('All Saved', '전체') : cat}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
              {products
                .filter((p) => savedCategory === 'all' || p.category === savedCategory)
                .map((p) => {
              const offer =
                p.offers.find(
                  (o) =>
                    o.countryCodes.includes(country) || o.countryCodes.includes('GLOBAL')
                ) || p.offers[0];
              return (
                <div
                  key={p.id}
                  className="group bg-white border border-[#151412]/10 rounded-2xl overflow-hidden flex flex-col hover:border-[#151412]/30 hover:shadow-[0_8px_24px_-12px_rgba(21,20,18,0.18)] transition-all"
                >
                  <div className="aspect-square bg-[#f0ede6] relative overflow-hidden">
                    <img
                      src={p.imageUrl || 'https://placehold.co/400x400'}
                      alt={t(p.nameEn, p.nameKo)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-white/95 text-[#151412] font-mono-label text-[9px] uppercase tracking-wider px-2 py-1 rounded-full border border-[#151412]/10">
                      {p.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSaveProduct(p.id)}
                      aria-label="Remove from saved"
                      className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 text-[#8f5f4a] hover:bg-[#8f5f4a] hover:text-white backdrop-blur-md transition"
                      title={t('Remove', '삭제')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-1">
                      <h3 className="font-medium text-[13px] leading-snug line-clamp-2 min-h-[2.4em] group-hover:underline underline-offset-4">
                        {t(p.nameEn, p.nameKo)}
                      </h3>
                      <p className="font-mono-label text-sm font-medium text-[#151412] tabular-nums">
                        {formatConvertedPrice(offer?.priceDisplay, p.priceUsd, country)}
                      </p>
                    </div>

                    {offer && (
                      <a
                        href={getGoUrl(offer.id, { src: 'profile', country })}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-1.5 bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-[11px] font-medium py-2 rounded-full transition-colors"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        {t('Buy on', '구매:')} {offer.retailer}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}
      </section>

      {/* ===== AI Skin Report History ===== */}
      {skinHistory.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8 pb-14">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#151412]/10">
            <h2 className="font-display text-2xl font-normal flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#8f5f4a]" fill="currentColor" />
              {t('Recent AI Skin Reports', '최근 AI 피부 리포트')}
            </h2>
            <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
              {skinHistory.length} {t('reports', '개 리포트')}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {skinHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#151412]/10 rounded-2xl p-5 space-y-3 hover:border-[#8f5f4a]/40 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center shrink-0">
                      <Zap className="w-3.5 h-3.5 text-white" fill="currentColor" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{item.skinType}</p>
                      <p className="font-mono-label text-[9px] uppercase tracking-wider text-[#6f6a62]">
                        {(item.concerns || []).join(' · ') || t('General', '일반')}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-label text-[9px] uppercase tracking-wider text-[#6f6a62] shrink-0 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {new Date(item.date).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <p className="text-[11px] text-[#4b473f] leading-relaxed line-clamp-3 pl-10">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
};