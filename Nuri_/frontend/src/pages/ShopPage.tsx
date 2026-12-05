import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShoppingBag, ExternalLink, Check, Copy, Bookmark, BookmarkPlus,
  Search, X, Star, SlidersHorizontal, ChevronDown, Grid3x3, LayoutList,
  TrendingUp, ArrowRight
} from 'lucide-react';
import { apiGet, apiPost, getGoUrl } from '../lib/api';
import { formatConvertedPrice } from '../lib/currency';
import { useApp } from '../context/AppContext';
import { KBeautyAdvisorPanel } from '../components/KBeautyAdvisorPanel';
import { KFashionTryOnPanel } from '../components/KFashionTryOnPanel';
import { RoutineChatWidget } from '../components/RoutineChatWidget';

interface Offer {
  id: string;
  retailer: string;
  countryCodes: string[];
  priceDisplay: string | null;
}

interface Product {
  id: string;
  slug: string;
  nameEn: string;
  nameKo: string;
  descriptionEn: string;
  descriptionKo: string;
  category: string;
  imageUrl: string | null;
  status: string;
  priceUsd: number;
  offers: Offer[];
}

interface ShoppingListItem {
  key: string;
  nameEn: string;
  nameKo: string;
  amount: number;
  unit: string;
  substitutionEn: string | null;
  substitutionKo: string | null;
  offers: Offer[];
}

const SORT_OPTIONS = [
  { id: 'featured', en: 'Featured', ko: '추천순' },
  { id: 'price-asc', en: 'Price: Low to High', ko: '가격 낮은순' },
  { id: 'price-desc', en: 'Price: High to Low', ko: '가격 높은순' },
  { id: 'name', en: 'Name: A–Z', ko: '이름순' },
];

export const ShopPage: React.FC = () => {
  const { t, country, saveShoppingList, savedProducts, toggleSaveProduct, searchQuery, setSearchQuery } = useApp();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('all');
  const search = searchQuery;
  const setSearch = setSearchQuery;
  const [selected, setSelected] = useState<Product | null>(null);
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);
  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);
  const [listItems, setListItems] = useState<ShoppingListItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [sort, setSort] = useState('featured');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [priceMax] = useState(10000);

  const recipeId = searchParams.get('recipeId');
  const servings = Number(searchParams.get('servings') || 2);

  useEffect(() => {
    apiGet<Product[]>(`/api/products?category=${category}&search=${encodeURIComponent(search)}`)
      .then(setProducts)
      .catch(console.error);
  }, [category, search]);

  useEffect(() => {
    if (!recipeId) return;
    apiPost<{ items: ShoppingListItem[] }>('/api/shopping-list', {
      items: [{ recipeId, servings }],
      country,
    })
      .then((res) => setListItems(res.items))
      .catch(console.error);
  }, [recipeId, servings, country]);

  const copyListAsText = () => {
    const text = listItems.map((i) => `- ${t(i.nameEn, i.nameKo)}: ${i.amount} ${i.unit}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const categories = [
    { id: 'all', en: 'All Products', ko: '전체 상품' },
    { id: 'skincare', en: 'K-Beauty', ko: 'K-뷰티' },
    { id: 'fashion', en: 'K-Fashion', ko: 'K-패션' },
    { id: 'ingredients', en: 'Pantry', ko: '식재료' },
    { id: 'snacks', en: 'Snacks', ko: '간식' },
    { id: 'drinks', en: 'Drinks', ko: '음료' },
    { id: 'cookware', en: 'Cookware', ko: '조리도구' },
    { id: 'tableware', en: 'Tableware', ko: '식기' },
  ];

  const getCountryOffers = (p: Product) => {
    const matched = p.offers.filter(
      (o) => o.countryCodes.includes(country) || o.countryCodes.includes('GLOBAL')
    );
    return matched.length ? matched : p.offers;
  };

  const getNumericPrice = (p: Product) => {
    const offer = getCountryOffers(p)[0];
    if (offer?.priceDisplay) {
      const n = parseFloat(offer.priceDisplay.replace(/[^0-9.]/g, ''));
      if (!Number.isNaN(n) && n > 0) return n;
    }
    return p.priceUsd * 84.5;
  };

  const sortedProducts = useMemo(() => {
    const filtered = products.filter((p) => getNumericPrice(p) <= priceMax);
    const sorted = [...filtered];
    if (sort === 'price-asc') sorted.sort((a, b) => getNumericPrice(a) - getNumericPrice(b));
    else if (sort === 'price-desc') sorted.sort((a, b) => getNumericPrice(b) - getNumericPrice(a));
    else if (sort === 'name') sorted.sort((a, b) => a.nameEn.localeCompare(b.nameEn));
    if (recommendedIds.length > 0 && category === 'skincare') {
      sorted.sort((a, b) => {
        const aRec = recommendedIds.includes(a.id) ? 0 : 1;
        const bRec = recommendedIds.includes(b.id) ? 0 : 1;
        return aRec - bRec;
      });
    }
    return sorted;
  }, [products, sort, priceMax, recommendedIds, category]);

  return (
    <div className="w-full mt-[-1.25rem]">

      {/* ===== Shopping List Builder ===== */}
      {listItems.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="border-2 border-[#151412]/20 rounded-3xl p-6 bg-[#f6f4ef] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-normal">
                  {t('Your Shopping List', '나의 쇼핑 리스트')} <span className="text-[#6f6a62] text-base">({servings} {t('servings', '인분')})</span>
                </h2>
                <p className="text-xs text-[#6f6a62]">
                  {t(`Showing Retailers Shipping To ${country}`, `${country} 배송 가능 판매처 표시 중`)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyListAsText}
                  className="flex items-center gap-1.5 text-xs font-medium bg-white border border-[#151412]/15 px-3.5 py-2 rounded-full hover:border-[#151412] transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-700" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t('Copied', '복사됨') : t('Copy Text', '텍스트 복사')}
                </button>
                <button
                  onClick={() => {
                    if (recipeId) saveShoppingList(`Recipe List (${servings}x)`, [{ recipeId, servings, title: 'Saved Recipe' }]);
                  }}
                  className="flex items-center gap-1.5 text-xs font-medium bg-[#151412] text-[#f6f4ef] px-4 py-2 rounded-full hover:bg-[#2c2a26] transition"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  {t('Save List', '리스트 저장')}
                </button>
              </div>
            </div>
            <div className="divide-y divide-[#151412]/10">
              {listItems.map((item) => (
                <div key={item.key} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-medium">{t(item.nameEn, item.nameKo)}</span>
                    <span className="ml-2 text-xs font-mono-label text-[#6f6a62]">
                      {item.amount} {item.unit}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.offers.map((offer) => (
                      <a
                        key={offer.id}
                        href={getGoUrl(offer.id, { src: 'list', recipeId: recipeId || undefined, country })}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] px-3.5 py-1.5 rounded-full transition-colors"
                      >
                        {offer.retailer} {offer.priceDisplay && `· ${offer.priceDisplay}`}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== CATALOG: Sidebar Filters + Product Grid ===== */}
      <section id="catalog" className="w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* --- LEFT SIDEBAR FILTERS (Desktop) --- */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="sticky top-24 bg-[#f6f4ef] border border-[#151412]/12 rounded-3xl p-5 space-y-6 shadow-[0_16px_40px_-24px_rgba(21,20,18,0.18)]">
              <div className="flex items-center justify-between pb-3 border-b border-[#151412]/10">
                <span className="font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#151412]">
                  {t('Filter Edit', '필터')}
                </span>
                {(category !== 'all' || search) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setSearch('');
                    }}
                    className="text-[11px] text-[#6f6a62] hover:text-[#151412] underline underline-offset-4"
                  >
                    {t('Reset', '초기화')}
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="space-y-2">
                <h3 className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                  {t('Search', '검색')}
                </h3>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6f6a62]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t('Search catalog...', '카탈로그 검색...')}
                    className="w-full pl-9 pr-8 py-2.5 text-xs bg-[#ebe7e0]/60 border border-[#151412]/12 rounded-full focus:outline-none focus:border-[#151412] focus:bg-white transition"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6f6a62] hover:text-[#151412]"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <h3 className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                  {t('Categories', '카테고리')}
                </h3>
                <ul className="space-y-1">
                  {categories.map((c) => {
                    const active = category === c.id;
                    return (
                      <li key={c.id}>
                        <button
                          onClick={() => setCategory(c.id)}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition-all ${
                            active
                              ? 'bg-[#151412] text-[#f6f4ef] font-medium shadow-sm'
                              : 'text-[#4b473f] hover:bg-[#ebe7e0]/80 hover:text-[#151412]'
                          }`}
                        >
                          <span>{t(c.en, c.ko)}</span>
                          {active && <span className="text-[11px] opacity-75">→</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Shipping / Affiliate Note */}
              <div className="bg-[#ebe7e0]/70 border border-[#151412]/10 rounded-2xl p-3.5 space-y-1">
                <p className="font-mono-label text-[10px] uppercase tracking-wider text-[#151412]">
                  {t('Verified Routing', '검증된 직구 라우팅')}
                </p>
                <p className="text-[11px] text-[#6f6a62] leading-relaxed capitalize">
                  {t(`Showing live currency & retailers for ${country}.`, `${country} 기준 통화 및 판매처를 표시합니다.`)}
                </p>
              </div>
            </div>
          </aside>

          {/* --- RIGHT: Product Grid --- */}
          <div className="flex-1 min-w-0 space-y-5">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#151412]/10">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden flex items-center gap-1.5 text-xs font-medium bg-white border border-[#151412]/15 px-3.5 py-2 rounded-full"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {t('Filters', '필터')}
                </button>
                <p className="font-mono-label text-xs uppercase tracking-wider text-[#6f6a62]">
                  <span className="text-[#151412] font-medium">{sortedProducts.length}</span> {t('products', '개 상품')}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Sort */}
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="appearance-none text-xs bg-white border border-[#151412]/15 rounded-full pl-3 pr-8 py-2 font-medium focus:outline-none focus:border-[#151412] cursor-pointer"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>{t(o.en, o.ko)}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-3 h-3 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#6f6a62]" />
                </div>

                {/* View Toggle */}
                <div className="hidden sm:flex items-center border border-[#151412]/15 rounded-full overflow-hidden bg-white">
                  <button
                    onClick={() => setView('grid')}
                    className={`p-2 ${view === 'grid' ? 'bg-[#151412] text-[#f6f4ef]' : 'text-[#6f6a62]'}`}
                  >
                    <Grid3x3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setView('list')}
                    className={`p-2 ${view === 'list' ? 'bg-[#151412] text-[#f6f4ef]' : 'text-[#6f6a62]'}`}
                  >
                    <LayoutList className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Filter Strip */}
            {showFilters && (
              <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      category === c.id
                        ? 'bg-[#151412] text-[#f6f4ef]'
                        : 'bg-[#f6f4ef] text-[#151412] border border-[#151412]/15'
                    }`}
                  >
                    {t(c.en, c.ko)}
                  </button>
                ))}
              </div>
            )}

            {/* Product Grid */}
            <div
              className={
                view === 'grid'
                  ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5'
                  : 'space-y-3'
              }
            >
              {sortedProducts.map((p) => {
                const offers = getCountryOffers(p);
                const displayOffer = offers[0];
                const isSaved = savedProducts.includes(p.id);

                if (view === 'list') {
                  return (
                    <div
                      key={p.id}
                      className="group bg-white border border-[#151412]/10 rounded-2xl overflow-hidden flex gap-4 p-3 hover:border-[#151412]/30 transition"
                    >
                      <div className="w-28 h-28 sm:w-32 sm:h-32 bg-[#f0ede6] rounded-xl overflow-hidden shrink-0 cursor-pointer" onClick={() => setSelected(p)}>
                        <img src={p.imageUrl || 'https://placehold.co/300x300'} alt={t(p.nameEn, p.nameKo)} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-[11px] text-[#6f6a62]">
                            <Star className="w-3 h-3 fill-[#151412] text-[#151412]" />
                            <span className="font-medium text-[#151412]">4.8</span>
                            <span>· {offers.length || 1} {t('retailer(s)', '판매처')}</span>
                          </div>
                          <h3 className="font-medium text-sm leading-snug line-clamp-1">{t(p.nameEn, p.nameKo)}</h3>
                          <p className="text-xs text-[#6f6a62] line-clamp-2">{t(p.descriptionEn, p.descriptionKo)}</p>
                        </div>
                        <div className="flex items-center justify-between gap-3 pt-2">
                          <span className="font-mono-label text-sm font-medium">{displayOffer?.priceDisplay || `$${p.priceUsd}`}</span>
                          {displayOffer && (
                            <a
                              href={getGoUrl(displayOffer.id, { src: 'shop', country })}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-xs font-medium px-4 py-2 rounded-full transition"
                            >
                              {t('Buy', '구매')} <ExternalLink className="w-3 h-3 opacity-70" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                const isRecommended = category === 'skincare' && recommendedIds.includes(p.id);

                return (
                  <div
                    key={p.id}
                    className={`group bg-white rounded-2xl overflow-hidden flex flex-col transition-all ${
                      isRecommended
                        ? 'border-2 border-[#151412] shadow-[0_12px_28px_-12px_rgba(21,20,18,0.28)]'
                        : 'border border-[#151412]/10 hover:border-[#151412]/30 hover:shadow-[0_8px_24px_-12px_rgba(21,20,18,0.18)]'
                    }`}
                  >
                    <div
                      onClick={() => (category === 'fashion' ? setTryOnProduct(p) : setSelected(p))}
                      className="aspect-square bg-[#f0ede6] relative overflow-hidden cursor-pointer"
                    >
                      <img
                        src={p.imageUrl || 'https://placehold.co/400x400'}
                        alt={t(p.nameEn, p.nameKo)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span
                        className={`absolute top-2.5 left-2.5 font-mono-label text-[9px] uppercase tracking-wider px-2 py-1 rounded-full border ${
                          isRecommended
                            ? 'bg-[#151412] text-[#f6f4ef] border-[#151412]'
                            : 'bg-white/95 text-[#151412] border-[#151412]/10'
                        }`}
                      >
                        {isRecommended ? '✨ AI Recommended' : p.status === 'love_soo_pick' ? 'NURI Pick' : p.category}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleSaveProduct(p.id); }}
                        aria-label="Save product"
                        className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition ${
                          isSaved ? 'bg-[#151412] text-[#f6f4ef]' : 'bg-white/90 text-[#151412] hover:bg-white'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                      <div className="space-y-1 cursor-pointer" onClick={() => (category === 'fashion' ? setTryOnProduct(p) : setSelected(p))}>
                        <div className="flex items-center gap-1 text-[10px] text-[#6f6a62]">
                          <Star className="w-2.5 h-2.5 fill-[#151412] text-[#151412]" />
                          <span className="font-medium text-[#151412]">4.8</span>
                          <span>· {offers.length || 1} {t('sellers', '판매처')}</span>
                        </div>
                        <h3 className="font-medium text-[13px] leading-snug line-clamp-2 min-h-[2.4em] group-hover:underline underline-offset-4">
                          {t(p.nameEn, p.nameKo)}
                        </h3>
                        <p className="text-[11px] text-[#6f6a62] line-clamp-1">{t(p.descriptionEn, p.descriptionKo)}</p>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <span className="font-mono-label text-sm font-medium">
                              {formatConvertedPrice(displayOffer?.priceDisplay, p.priceUsd, country)}
                            </span>
                            <span className="block text-[10px] text-[#6f6a62]">
                              {t('Live discount on Amazon →', '아마존에서 할인가 확인 →')}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelected(p)}
                            className="text-[10px] text-[#6f6a62] hover:text-[#151412] underline underline-offset-4 shrink-0"
                          >
                            {t('Details', '상세')}
                          </button>
                        </div>
                        {displayOffer ? (
                          <a
                            href={getGoUrl(displayOffer.id, { src: 'shop', country })}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full flex items-center justify-center gap-1.5 bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-[11px] font-medium py-2 rounded-full transition-colors"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            {t('Buy on', '구매:')} {displayOffer.retailer}
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelected(p)}
                            className="w-full bg-[#f0ede6] text-[#151412] text-[11px] font-medium py-2 rounded-full"
                          >
                            {t('View Details', '상세 보기')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {sortedProducts.length === 0 && (
              <div className="text-center py-20 text-[#6f6a62]">
                <Search className="w-8 h-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">{t('No products match your filters.', '필터에 맞는 상품이 없습니다.')}</p>
              </div>
            )}
          </div>

          {/* --- RIGHT INTERACTIVE PANEL (K-Beauty AI / K-Fashion Try-On) --- */}
          {category === 'skincare' && (
            <div className="w-full lg:w-96 shrink-0">
              <KBeautyAdvisorPanel onRecommendations={setRecommendedIds} />
            </div>
          )}
          {category === 'fashion' && (
            <div className="w-full lg:w-96 shrink-0">
              <KFashionTryOnPanel selectedProduct={tryOnProduct} />
            </div>
          )}
        </div>
      </section>

      {/* ===== Editorial Banner (Full Width) ===== */}
      <section className="w-full bg-[#151412] text-[#f6f4ef]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <TrendingUp className="w-6 h-6 text-[#c9c4ba]" />
            <h2 className="font-display text-3xl sm:text-4xl font-normal leading-tight">
              {t('Trending this week in K-culture', '이번 주 K-컬처 트렌드')}
            </h2>
            <p className="text-sm text-[#c9c4ba] max-w-lg">
              {t('Our editorial team curates standout Korean products, reviewed, ranked, and shipped through trusted affiliate partners.', '에디토리얼 팀이 선별한 한국 상품을 검증된 제휴 파트너를 통해 리뷰, 순위, 배송까지 연결합니다.')}
            </p>
          </div>
          <a
            href="#catalog"
            className="inline-flex items-center gap-2 bg-[#f6f4ef] text-[#151412] text-sm font-medium px-6 py-3 rounded-full hover:bg-white transition shrink-0"
          >
            {t('Browse the Edit', '에디션 둘러보기')}
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* ===== Product Quick-View Modal ===== */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151412]/50 backdrop-blur-sm">
          <div className="bg-white border border-[#151412]/15 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl grid md:grid-cols-2 max-h-[90vh]">
            <div className="aspect-square bg-[#f0ede6] relative">
              <img
                src={selected.imageUrl || 'https://placehold.co/600x600'}
                alt={t(selected.nameEn, selected.nameKo)}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-4 relative overflow-y-auto">
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 p-2 rounded-full bg-[#f0ede6] hover:bg-[#e0dbd2] transition z-10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-3 pt-2">
                <span className="font-mono-label text-[10px] uppercase tracking-widest text-[#6f6a62]">
                  {selected.category} · {selected.status === 'love_soo_pick' ? 'NURI Pick' : 'Editorial'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-normal leading-tight pr-8">
                  {t(selected.nameEn, selected.nameKo)}
                </h2>
                <p className="text-xs text-[#6f6a62] leading-relaxed">
                  {t(selected.descriptionEn, selected.descriptionKo)}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#151412]/10">
                <p className="font-mono-label text-[11px] uppercase tracking-wider text-[#6f6a62]">
                  {t(`Available Retailers (${country})`, `구매 가능 판매처 (${country})`)}
                </p>
                {getCountryOffers(selected).map((offer) => (
                  <a
                    key={offer.id}
                    href={getGoUrl(offer.id, { src: 'shop', country })}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#151412] text-[#f6f4ef] hover:bg-[#2c2a26] text-xs font-medium transition"
                  >
                    <span>{offer.retailer}</span>
                    <span className="flex items-center gap-1.5 font-mono-label">
                      {formatConvertedPrice(offer.priceDisplay, selected.priceUsd, country)}
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                ))}
                {getCountryOffers(selected).length === 0 && (
                  <p className="text-xs text-[#6f6a62]">
                    {t('No direct affiliate offer linked yet.', '아직 연결된 판매처가 없습니다.')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Floating Routine Assistant Chat Bubble */}
      <RoutineChatWidget />
    </div>
  );
};