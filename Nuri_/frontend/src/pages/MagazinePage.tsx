import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Newspaper, Zap, ArrowRight, Clock, ExternalLink,
  BookOpen, TrendingUp, Mail, Check
} from 'lucide-react';
import { apiGet } from '../lib/api';
import { useApp } from '../context/AppContext';

interface MagazinePost {
  id: string;
  slug: string;
  titleEn: string;
  titleKo: string;
  summaryEn: string;
  summaryKo: string;
  contentEn: string;
  contentKo: string;
  category: string;
  publisher?: string | null;
  sourceUrl?: string | null;
  imageUrl: string | null;
  publishedAt: string;
}

const CATEGORY_META: Record<string, { en: string; ko: string; color: string }> = {
  beauty: { en: 'Beauty', ko: '뷰티', color: '#9c5a74' },
  fashion: { en: 'Fashion', ko: '패션', color: '#5b527a' },
  food: { en: 'Food', ko: '푸드', color: '#a17b3f' },
  travel: { en: 'Travel', ko: '여행', color: '#3b6e8c' },
  culture: { en: 'Culture', ko: '문화', color: '#4b6b5b' },
  kpop: { en: 'K-Pop', ko: 'K-팝', color: '#8f5f4a' },
  lifestyle: { en: 'Lifestyle', ko: '라이프스타일', color: '#6f6a62' },
  all: { en: 'All', ko: '전체', color: '#151412' },
};

export const MagazinePage: React.FC = () => {
  const { t } = useApp();
  const [posts, setPosts] = useState<MagazinePost[]>([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiGet<MagazinePost[]>(`/api/magazine?category=${category}`)
      .then(setPosts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category]);

  const categories = [
    { id: 'all', en: 'All Stories', ko: '전체' },
    { id: 'beauty', en: 'Beauty', ko: '뷰티' },
    { id: 'fashion', en: 'Fashion', ko: '패션' },
    { id: 'food', en: 'Food', ko: '푸드' },
    { id: 'travel', en: 'Travel', ko: '여행' },
    { id: 'culture', en: 'Culture', ko: '문화' },
    { id: 'kpop', en: 'K-Pop', ko: 'K-팝' },
    { id: 'lifestyle', en: 'Lifestyle', ko: '라이프스타일' },
  ];

  const [featured, ...rest] = posts;

  return (
    <div className="w-full">

      {/* ===== Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3 max-w-4xl">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a] bg-[#8f5f4a]/8 px-3 py-1 rounded-full">
                  <Newspaper className="w-3 h-3" /> NURI Daily Korea
                </span>
                <span className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#6f6a62]">
                  {t('Updated Every 24 Hours', '24시간마다 자동 업데이트')} | {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <h1 className="font-display text-5xl sm:text-6xl font-normal tracking-tight leading-[0.88] capitalize">
                {t('Your daily window', '매일 만나는')}
                <em className="text-[#6f6a62]">{t(' into Korea...', ' 한국의 오늘.')}</em>
              </h1>
              <p className="text-sm sm:text-base text-[#6f6a62] leading-relaxed max-w-4xl capitalize">
                {t(
                  'Live Korean culture, K-beauty, fashion, food, & travel dispatches from trusted Korean publishers with AI summaries & links.',
                  '신뢰할 수 있는 한국 매체의 최신 한국 문화, K-뷰티, 패션, 음식, 여행 소식을 AI 요약 및 원문 링크와 함께 만나보세요.'
                )}
              </p>
            </div>

            {/* Issue Meta */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right space-y-1">
                <p className="font-mono-label text-[9px] uppercase tracking-[0.18em] text-[#6f6a62]">
                  {t('This Issue', '이번 호')}
                </p>
                <p className="font-display text-2xl font-normal">
                  {posts.length} <span className="text-[#6f6a62] text-base">{t('stories', '개 스토리')}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Section Filter Bar ===== */}
      <section className="w-full border-b border-[#151412]/10 bg-[#faf9f6] sticky top-0 z-30 backdrop-blur-md bg-[#faf9f6]/95">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#6f6a62] shrink-0 pr-3 border-r border-[#151412]/15">
            {t('Sections', '섹션')}
          </span>
          {categories.map((c) => {
            const isActive = category === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`group relative px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#151412] text-[#faf9f6]'
                    : 'bg-[#f0ede6] text-[#4b473f] border border-[#151412]/10 hover:border-[#151412]/40'
                }`}
              >
                {t(c.en, c.ko)}
              </button>
            );
          })}
        </div>
      </section>

      {/* ===== Content ===== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {loading ? (
          <div className="space-y-12">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 aspect-[16/10] bg-[#f0ede6] rounded-3xl animate-pulse" />
              <div className="lg:col-span-5 space-y-4">
                <div className="h-3 w-32 bg-[#f0ede6] rounded animate-pulse" />
                <div className="h-12 w-full bg-[#f0ede6] rounded animate-pulse" />
                <div className="h-4 w-full bg-[#f0ede6] rounded animate-pulse" />
                <div className="h-4 w-3/4 bg-[#f0ede6] rounded animate-pulse" />
              </div>
            </div>
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl py-24 px-6 text-center space-y-3">
            <BookOpen className="w-8 h-8 mx-auto text-[#8f5f4a]/50" />
            <p className="text-sm text-[#6f6a62] capitalize">
              {t('No stories in this section yet.', '이 섹션에 아직 스토리가 없습니다.')}
            </p>
            <button
              onClick={() => setCategory('all')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8f5f4a] hover:underline capitalize"
            >
              {t('View all stories', '전체 스토리 보기')} <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="space-y-14">

            {/* ===== Featured Story ===== */}
            {featured && (
              <article className="group grid lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-14 border-b border-[#151412]/10">
                <a
                  href={featured.sourceUrl || '#'}
                  target={featured.sourceUrl ? '_blank' : undefined}
                  rel="noreferrer"
                  className="lg:col-span-7 aspect-[16/10] rounded-3xl overflow-hidden bg-[#f0ede6] border border-[#151412]/10 relative"
                >
                  {featured.imageUrl ? (
                    <img
                      src={featured.imageUrl}
                      alt={t(featured.titleEn, featured.titleKo)}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full p-8 sm:p-12 flex flex-col justify-between bg-gradient-to-br from-[#f0ede6] to-[#e0dbd2]">
                      <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a]">
                        {featured.publisher || 'NURI Daily Korea'}
                      </span>
                      <p className="font-display text-3xl sm:text-4xl text-[#151412] leading-tight line-clamp-3">
                        {t(featured.titleEn, featured.titleKo)}
                      </p>
                      <span className="text-xs text-[#6f6a62]">{t('Source-attributed dispatch', '원문 출처 표기 기사')}</span>
                    </div>
                  )}
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#151412]/10 font-mono-label text-[10px] uppercase tracking-[0.14em] font-semibold">
                    <Zap className="w-3 h-3 text-[#8f5f4a]" />
                    {t('Featured Dispatch', '주요 소식')}
                  </div>
                </a>

                <div className="lg:col-span-5 space-y-5">
                  <div className="flex flex-wrap items-center gap-3 font-mono-label text-[10px] uppercase tracking-[0.16em]">
                    <span
                      className="inline-flex items-center gap-1.5 font-semibold px-2.5 py-1 rounded-full"
                      style={{
                        color: CATEGORY_META[featured.category]?.color || '#8f5f4a',
                        backgroundColor: `${CATEGORY_META[featured.category]?.color || '#8f5f4a'}15`,
                      }}
                    >
                      {CATEGORY_META[featured.category]?.en || featured.category}
                    </span>
                    {featured.publisher && (
                      <span className="text-[#151412] font-semibold">{featured.publisher}</span>
                    )}
                    <span className="text-[#6f6a62] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(featured.publishedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal leading-[1.02] tracking-tight">
                    {t(featured.titleEn, featured.titleKo)}
                  </h2>

                  <p className="text-sm text-[#6f6a62] leading-relaxed">
                    {t(featured.summaryEn, featured.summaryKo)}
                  </p>

                  <a
                    href={featured.sourceUrl || '#'}
                    target={featured.sourceUrl ? '_blank' : undefined}
                    rel="noreferrer"
                    className="group/btn inline-flex items-center gap-2 text-sm font-semibold text-[#151412] hover:text-[#8f5f4a] transition-all"
                  >
                    <span className="border-b-2 border-[#151412] group-hover/btn:border-[#8f5f4a] pb-0.5">
                      {t('Read Original Article', '원문 기사 읽기')}
                    </span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </article>
            )}

            {/* ===== More Stories Grid ===== */}
            {rest.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#151412]/10">
                  <h3 className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#151412] flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-[#8f5f4a]" />
                    {t('More from this issue', '이번 호의 다른 스토리')}
                  </h3>
                  <span className="font-mono-label text-[11px] uppercase tracking-wider text-[#6f6a62]">
                    {rest.length} {t('stories', '개 스토리')}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map((post) => {
                    const meta = CATEGORY_META[post.category];
                    return (
                      <article
                        key={post.id}
                        className="group bg-[#faf9f6] border border-[#151412]/10 rounded-2xl overflow-hidden flex flex-col hover:border-[#151412]/30 hover:shadow-[0_20px_40px_-20px_rgba(21,20,18,0.2)] hover:-translate-y-0.5 transition-all duration-300"
                      >
                        {post.imageUrl && (
                          <a
                            href={post.sourceUrl || '#'}
                            target={post.sourceUrl ? '_blank' : undefined}
                            rel="noreferrer"
                            className="aspect-[16/10] bg-[#f0ede6] overflow-hidden block relative"
                          >
                            <img
                              src={post.imageUrl}
                              alt={t(post.titleEn, post.titleKo)}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </a>
                        )}

                        <div className="p-5 space-y-3 flex-1 flex flex-col">
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-label text-[10px] uppercase tracking-[0.14em]">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold"
                              style={{
                                color: meta?.color || '#8f5f4a',
                                backgroundColor: `${meta?.color || '#8f5f4a'}15`,
                              }}
                            >
                              {meta?.en || post.category}
                            </span>
                            <span className="text-[#6f6a62] flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(post.publishedAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>

                          {post.publisher && (
                            <p className="font-mono-label text-[10px] uppercase tracking-wider text-[#8f5f4a]">
                              {post.publisher}
                            </p>
                          )}

                          <h3 className="font-display text-xl font-normal leading-snug group-hover:text-[#8f5f4a] transition-colors">
                            <a
                              href={post.sourceUrl || '#'}
                              target={post.sourceUrl ? '_blank' : undefined}
                              rel="noreferrer"
                            >
                              {t(post.titleEn, post.titleKo)}
                            </a>
                          </h3>

                          <p className="text-xs text-[#6f6a62] leading-relaxed line-clamp-3 flex-1">
                            {t(post.summaryEn, post.summaryKo)}
                          </p>

                          <a
                            href={post.sourceUrl || '#'}
                            target={post.sourceUrl ? '_blank' : undefined}
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium pt-3 border-t border-[#151412]/8 text-[#8f5f4a] hover:text-[#151412] transition-all"
                          >
                            {t('Read Original Article', '원문 기사 읽기')}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ===== Newsletter CTA ===== */}
      <section className="w-full bg-[#151412] text-[#faf9f6]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4 max-w-xl">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#faf9f6]/10 border border-[#faf9f6]/20">
                <Mail className="w-5 h-5 text-[#c9c4ba]" />
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal leading-[1.02] tracking-tight capitalize">
                {t('Get the weekly dispatch', '매주 디스패치 받기')}
              </h2>
              <p className="text-sm sm:text-base text-[#c9c4ba] leading-relaxed capitalize">
                {t(
                  'One email every Friday. Culture, food, & the products we actually use.',
                  '매주 금요일 한 통. 컬처, 음식, 그리고 우리가 실제로 쓰는 상품.'
                )}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubscribed(true);
              }}
              className="space-y-3"
            >
              {subscribed ? (
                <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-[#4b6b5b]/15 border border-[#4b6b5b]/30">
                  <div className="w-8 h-8 rounded-full bg-[#4b6b5b] flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#faf9f6]">
                      {t('You\'re subscribed!', '구독 완료!')}
                    </p>
                    <p className="text-[11px] text-[#c9c4ba]">
                      {t('Watch your inbox on Friday.', '금요일에 메일함을 확인하세요.')}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      required
                      placeholder={t('your@email.com', 'your@email.com')}
                      className="flex-1 px-5 py-3.5 rounded-full bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/50 focus:bg-white/12 transition-colors"
                    />
                    <button className="px-6 py-3.5 rounded-full bg-[#faf9f6] text-[#151412] text-sm font-semibold hover:bg-[#8f5f4a] hover:text-white transition-colors shrink-0 inline-flex items-center justify-center gap-1.5">
                      {t('Subscribe', '구독')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] text-[#8a857d] font-mono-label uppercase tracking-[0.14em]">
                    {t('No spam · Unsubscribe anytime', '스팸 없음 · 언제든 구독 취소')}
                  </p>
                </>
              )}
            </form>
          </div>
        </div>
      </section>

    </div>
  );
};