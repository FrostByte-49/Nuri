import React, { useEffect, useState } from 'react';
import {
  MapPin, Compass, Calendar, Users, Wallet, Luggage,
  ShoppingBag, CheckSquare, Square, Copy, Check, Info, Loader2, X, Train,
  Bookmark, Download, Globe2, Zap, ArrowRight, BookOpen
} from 'lucide-react';
import { apiGet, apiPost } from '../lib/api';
import { formatKrwText } from '../lib/currency';
import { useApp } from '../context/AppContext';

interface Destination {
  id: string;
  nameEn: string;
  nameKo: string;
  region: string;
  regionKo: string;
  descriptionEn: string;
  descriptionKo: string;
  mustDoEn: string[];
  mustDoKo: string[];
  interests: string[];
  imageUrl: string;
}

interface Souvenir {
  id: string;
  nameEn: string;
  nameKo: string;
  destinationIds: string[];
  whereToBuyEn: string;
  whereToBuyKo: string;
  priceRangeKrw: string;
  whyItsSpecialEn: string;
  whyItsSpecialKo: string;
  luggageTag: string;
  luggageTagKo: string;
  imageUrl: string;
}

interface TaxFreeTips {
  minSpendKrw: string;
  immediateLimitPerReceiptKrw: string;
  immediateLimitPerTripKrw: string;
  summaryEn: string;
  summaryKo: string;
}

interface PlanDay {
  day: number;
  region: string;
  headlineEn: string;
  headlineKo: string;
  transitNoteEn: string;
  transitNoteKo: string;
  activitiesEn: string[];
  activitiesKo: string[];
  destinations: Destination[];
  souvenirs: Souvenir[];
}

interface TravelPlan {
  id?: string;
  cacheKey?: string;
  isSaved?: boolean;
  model: string;
  titleEn: string;
  titleKo: string;
  summaryEn: string;
  summaryKo: string;
  daysCount: number;
  travelers: number;
  budgetTier: string;
  souvenirBudget: { en: string; ko: string };
  days: PlanDay[];
  souvenirChecklist: Souvenir[];
  taxFreeTips: TaxFreeTips;
}

const REGIONS = ['All', 'Seoul', 'Busan', 'Jeju', 'Gyeongju', 'Jeonju', 'Gangwon'];
const BUDGET_TIERS = [
  { id: 'budget', en: 'Budget', ko: '알뜰' },
  { id: 'mid', en: 'Mid-Range', ko: '스탠다드' },
  { id: 'premium', en: 'Premium', ko: '프리미엄' },
  { id: 'luxury', en: 'Luxury', ko: '럭셔리' },
] as const;
const INTEREST_OPTIONS = [
  { id: 'Food', en: 'Food', ko: '미식' },
  { id: 'K-Pop', en: 'K-Pop', ko: 'K-팝' },
  { id: 'Nature', en: 'Nature', ko: '자연' },
  { id: 'History', en: 'History', ko: '역사' },
  { id: 'Shopping', en: 'Shopping', ko: '쇼핑' },
  { id: 'K-Beauty', en: 'K-Beauty', ko: 'K-뷰티' },
  { id: 'Cafes & Bakeries', en: 'Cafes & Bakeries', ko: '카페 & 베이커리' },
  { id: 'Nightlife', en: 'Nightlife', ko: '나이트라이프' },
];

type Tab = 'explore' | 'saved';

export const TravelPage: React.FC = () => {
  const { t, lang, user, country } = useApp();
  const savedPlansKey = `nuri_saved_travel_plans_${user?.id || 'guest'}`;

  const [activeTab, setActiveTab] = useState<Tab>('explore');
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [taxFreeTips, setTaxFreeTips] = useState<TaxFreeTips | null>(null);
  const [regionFilter, setRegionFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [savedPlans, setSavedPlans] = useState<TravelPlan[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(savedPlansKey) || '[]');
    } catch {
      return [];
    }
  });

  const [plannerOpen, setPlannerOpen] = useState(false);
  const [focusDest, setFocusDest] = useState<Destination | null>(null);
  const [days, setDays] = useState(5);
  const [travelers, setTravelers] = useState(2);
  const [budgetTier, setBudgetTier] = useState<'budget' | 'mid' | 'premium' | 'luxury'>('mid');
  const [interests, setInterests] = useState<string[]>(['Food', 'Shopping']);
  const [planning, setPlanning] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [planSaved, setPlanSaved] = useState(false);
  const [plan, setPlan] = useState<TravelPlan | null>(null);

  const [checkedSouvenirs, setCheckedSouvenirs] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('nuri_souvenir_checklist') || '[]');
    } catch {
      return [];
    }
  });
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  useEffect(() => {
    localStorage.setItem('nuri_souvenir_checklist', JSON.stringify(checkedSouvenirs));
  }, [checkedSouvenirs]);

  useEffect(() => {
    setLoading(true);
    apiGet<{ destinations: Destination[]; souvenirs: Souvenir[]; taxFreeTips: TaxFreeTips }>(
      '/api/travel/destinations'
    )
      .then((res) => {
        setDestinations(res.destinations || []);
        setSouvenirs(res.souvenirs || []);
        setTaxFreeTips(res.taxFreeTips || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const localRaw: TravelPlan[] = (() => {
      try {
        return JSON.parse(localStorage.getItem(savedPlansKey) || '[]');
      } catch {
        return [];
      }
    })();
    setSavedPlans(localRaw);

    const qs = user?.id ? `?userId=${encodeURIComponent(user.id)}` : '';
    apiGet<TravelPlan[]>(`/api/travel/saved${qs}`, true)
      .then((dbRows) => {
        if (Array.isArray(dbRows) && dbRows.length > 0) {
          const seen = new Set(dbRows.map((p) => p.cacheKey || p.titleEn));
          const merged = [...dbRows, ...localRaw.filter((p) => !seen.has(p.cacheKey || p.titleEn))];
          setSavedPlans(merged);
          localStorage.setItem(savedPlansKey, JSON.stringify(merged));
        }
      })
      .catch(() => {});
  }, [user?.id, savedPlansKey]);

  const filteredDestinations =
    regionFilter === 'All' ? destinations : destinations.filter((d) => d.region === regionFilter);

  const openPlanner = (dest: Destination | null) => {
    setFocusDest(dest);
    setPlan(null);
    setPlanSaved(false);
    setPlannerOpen(true);
  };

  const openSavedPlan = (saved: TravelPlan) => {
    setFocusDest(null);
    setPlan(saved);
    setPlanSaved(true);
    setPlannerOpen(true);
  };

  const generatePlan = async () => {
    setPlanning(true);
    setPlanSaved(false);
    try {
      const res = await apiPost<TravelPlan>('/api/travel/plan', {
        focusDestinationId: focusDest?.id || '',
        days,
        travelers,
        budgetTier,
        interests,
      });
      setPlan(res);
      setPlanSaved(Boolean(res.isSaved));
    } catch (err) {
      console.error('Failed to generate travel plan:', err);
    } finally {
      setPlanning(false);
    }
  };

  const saveCurrentPlan = async () => {
    if (!plan) return;
    setSavingPlan(true);
    const cacheKey =
      plan.cacheKey ||
      `${focusDest?.id || 'all'}-${plan.daysCount}-${plan.travelers}-${plan.budgetTier}`;
    const toSave: TravelPlan = {
      ...plan,
      cacheKey,
      isSaved: true,
    };

    try {
      const res = await apiPost<{ saved: boolean; id?: string }>('/api/travel/save', {
        userId: user?.id || 'guest',
        cacheKey,
        plan: { ...toSave, focusDestinationId: focusDest?.id || '', interests },
      });
      if (res.id) toSave.id = res.id;
    } catch (err) {
      console.error('Failed to save travel plan to DB:', err);
    } finally {
      setSavedPlans((prev) => {
        const filtered = prev.filter((p) => (p.cacheKey || p.titleEn) !== cacheKey);
        const next = [toSave, ...filtered].slice(0, 20);
        localStorage.setItem(savedPlansKey, JSON.stringify(next));
        return next;
      });
      setPlanSaved(true);
      setSavingPlan(false);
    }
  };

  const downloadPlanPdf = (target: TravelPlan) => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    const isKo = lang === 'ko';
    const title = isKo ? target.titleKo : target.titleEn;
    const summary = isKo ? target.summaryKo : target.summaryEn;
    const budget = isKo ? target.souvenirBudget.ko : target.souvenirBudget.en;

    const daysHtml = target.days
      .map(
        (d) => `
        <div class="day">
          <h3>Day ${d.day} (${d.region}) — ${isKo ? d.headlineKo : d.headlineEn}</h3>
          ${d.transitNoteEn ? `<p class="transit">Transit: ${isKo ? d.transitNoteKo : d.transitNoteEn}</p>` : ''}
          <ul>${(isKo && d.activitiesKo.length ? d.activitiesKo : d.activitiesEn)
            .map((a) => `<li>${a}</li>`)
            .join('')}</ul>
          ${
            d.souvenirs.length
              ? `<div class="souvs"><strong>Souvenirs:</strong><ul>${d.souvenirs
                  .map(
                    (s) =>
                      `<li><b>${s.nameEn} (${s.nameKo})</b> — ${isKo ? s.whereToBuyKo : s.whereToBuyEn} | ${s.priceRangeKrw} [${s.luggageTag}]</li>`
                  )
                  .join('')}</ul></div>`
              : ''
          }
        </div>`
      )
      .join('');

    const checklistHtml = target.souvenirChecklist
      .map(
        (s) =>
          `<li>&#9744; <b>${s.nameEn} (${s.nameKo})</b> — ${isKo ? s.whereToBuyKo : s.whereToBuyEn} (${s.priceRangeKrw}, ${s.luggageTag})</li>`
      )
      .join('');

    win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title} - NURI Travel Plan</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #151412; padding: 32px; max-width: 820px; margin: auto; line-height: 1.5; }
    h1 { margin: 0 0 6px; font-size: 26px; }
    .meta { color: #6f6a62; font-size: 13px; margin-bottom: 16px; }
    .box { background: #f6f4ef; padding: 14px 16px; border-radius: 10px; margin-bottom: 20px; font-size: 13px; }
    .day { border: 1px solid #e0dbd2; border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; page-break-inside: avoid; }
    .day h3 { margin: 0 0 8px; font-size: 16px; }
    .transit { color: #8f5f4a; font-size: 12px; margin: 4px 0 8px; }
    .souvs { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #d6d0c4; font-size: 12px; }
    ul { margin: 6px 0; padding-left: 18px; }
    li { margin-bottom: 4px; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <div class="meta">${target.daysCount} Days | ${target.travelers} Traveler(s) | ${target.budgetTier.toUpperCase()} Budget</div>
  <p>${summary}</p>
  <div class="box"><strong>Estimated Souvenir Budget:</strong> ${budget}<br/><strong>Tax-Free Tip:</strong> ${isKo ? target.taxFreeTips.summaryKo : target.taxFreeTips.summaryEn}</div>
  ${daysHtml}
  <h2>Souvenir Checklist</h2>
  <ul>${checklistHtml}</ul>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const toggleInterest = (id: string) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleChecklist = (id: string) => {
    setCheckedSouvenirs((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const copyChecklist = () => {
    if (!plan) return;
    const text = plan.souvenirChecklist
      .map((s) => `- ${s.nameEn} (${s.nameKo}) | ${s.whereToBuyEn} | ${s.priceRangeKrw} [${s.luggageTag}]`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopiedChecklist(true);
    setTimeout(() => setCopiedChecklist(false), 2000);
  };

  return (
    <div className="w-full">

      {/* ===== Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-5xl">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a] bg-[#8f5f4a]/8 px-3 py-1 rounded-full">
                <Compass className="w-3 h-3" /> NURI Travel &amp; Souvenirs
              </span>
              <h1 className="font-display text-4xl sm:text-6xl font-normal tracking-tight leading-[0.95] sm:leading-[0.9] capitalize">
                {t('Explore Korea,', '한국 여행과')}
                <em className="text-[#6f6a62]">{t(' pack the best...', ' 로컬 기념품.')}</em>
              </h1>
              <p className="text-sm text-[#6f6a62] leading-relaxed max-w-5xl capitalize">
                {t(
                  'Pick any curated Korean destination below, set your trip length, group size, & budget tier, & get a region-clustered itinerary paired with authentic local souvenirs.',
                  '가고 싶은 한국의 명소를 선택하고 일정, 인원, 예산 등급을 입력하면 권역별 맞춤 여행 코스와 지역 대표 기념품을 추천해드립니다.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Tab Bar (Explore / Saved Plans) ===== */}
      <section className="w-full border-b border-[#151412]/10 bg-[#faf9f6] sticky top-0 z-30 backdrop-blur-md bg-[#faf9f6]/95">
        <div className="w-full px-2 sm:px-6 lg:px-8 grid grid-cols-2">
          <button
            onClick={() => setActiveTab('explore')}
            className={`relative w-full flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'explore'
                ? 'text-[#151412]'
                : 'text-[#6f6a62] hover:text-[#151412]'
            }`}
          >
            <Compass className="w-4 h-4" />
            {t('Explore Places', '명소 둘러보기')}
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                activeTab === 'explore'
                  ? 'bg-[#151412] text-white'
                  : 'bg-[#e0dbd2] text-[#4b473f]'
              }`}
            >
              {filteredDestinations.length}
            </span>
            {activeTab === 'explore' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8f5f4a] rounded-t-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`relative w-full flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'saved'
                ? 'text-[#151412]'
                : 'text-[#6f6a62] hover:text-[#151412]'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            {t('Saved Plans', '저장된 일정')}
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                activeTab === 'saved'
                  ? 'bg-[#151412] text-white'
                  : 'bg-[#e0dbd2] text-[#4b473f]'
              }`}
            >
              {savedPlans.length}
            </span>
            {activeTab === 'saved' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8f5f4a] rounded-t-full" />
            )}
          </button>
        </div>
      </section>

      {/* ===== Tab Content ===== */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 lg:py-10">

        {/* ===== Explore Tab ===== */}
        {activeTab === 'explore' && (
          <div className="space-y-6">
            {/* Region Filter + Count */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#151412]/10">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#6f6a62] shrink-0 pr-3 border-r border-[#151412]/15">
                  {t('Regions', '권역')}
                </span>
                {REGIONS.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRegionFilter(r)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      regionFilter === r
                        ? 'bg-[#151412] text-white'
                        : 'bg-[#f0ede6] text-[#4b473f] border border-[#151412]/10 hover:border-[#151412]/40'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono-label uppercase tracking-wider text-[#6f6a62] shrink-0">
                {filteredDestinations.length} {t('Places', '개 명소')} | {souvenirs.length} {t('Souvenirs', '개 기념품')}
              </span>
            </div>

            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <div key={i} className="h-80 rounded-3xl bg-[#f0ede6] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredDestinations.map((dest) => {
                  const localSouvenirs = souvenirs.filter((s) =>
                    s.destinationIds.includes(dest.id)
                  );
                  return (
                    <div
                      key={dest.id}
                      onClick={() => openPlanner(dest)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && openPlanner(dest)}
                      className="bg-white rounded-2xl border border-[#151412]/10 overflow-hidden flex flex-col justify-between hover:border-[#8f5f4a]/60 hover:shadow-[0_24px_48px_-20px_rgba(21,20,18,0.2)] hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer"
                    >
                      <div className="relative h-44 overflow-hidden bg-[#f0ede6]">
                        <img
                          src={dest.imageUrl}
                          alt={t(dest.nameEn, dest.nameKo)}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          loading="lazy"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[9px] font-mono-label uppercase tracking-wider inline-flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-[#c9a888]" />
                          {t(dest.region, dest.regionKo)}
                        </span>
                        {localSouvenirs.length > 0 && (
                          <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-[#8f5f4a] text-white text-[9px] font-mono-label uppercase tracking-wider">
                            {localSouvenirs.length} {t('picks', '개')}
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-2.5 flex-1 flex flex-col">
                        <h2 className="font-display text-lg font-normal text-[#151412] group-hover:text-[#8f5f4a] transition leading-snug">
                          {t(dest.nameEn, dest.nameKo)}
                        </h2>
                        <p className="text-[11px] text-[#6f6a62] leading-relaxed line-clamp-2 flex-1">
                          {t(dest.descriptionEn, dest.descriptionKo)}
                        </p>

                        <div className="pt-2 border-t border-[#151412]/8">
                          <p className="text-[9px] font-mono-label uppercase tracking-[0.14em] text-[#8f5f4a] mb-1">
                            {t('Must-Do Spots', '필수 코스')}
                          </p>
                          <ul className="text-[11px] text-[#4b473f] space-y-0.5">
                            {(lang === 'ko' ? dest.mustDoKo : dest.mustDoEn)
                              .slice(0, 2)
                              .map((m, idx) => (
                                <li key={idx} className="truncate">
                                  · {m}
                                </li>
                              ))}
                          </ul>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#151412]/8 text-[11px]">
                          <span className="text-[#6f6a62] inline-flex items-center gap-1">
                            <ShoppingBag className="w-3 h-3 text-[#8f5f4a]" />
                            {localSouvenirs.length} {t('souvenirs', '개 기념품')}
                          </span>
                          <span className="font-semibold text-[#8f5f4a] inline-flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
                            {t('Plan', '일정')} <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tax-Free Tip */}
            {taxFreeTips && (
              <div className="bg-[#f0ede6] rounded-2xl p-5 border border-[#151412]/10 flex flex-col sm:flex-row items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#8f5f4a]/15 text-[#8f5f4a] flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#151412]">
                    {t('Korea Tourist Tax-Free Shopping Tip', '한국 여행자 Tax-Free 부가세 환급 팁')}
                  </h3>
                  <p className="text-xs text-[#4b473f] leading-relaxed">
                    {t(taxFreeTips.summaryEn, taxFreeTips.summaryKo)}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== Saved Plans Tab ===== */}
        {activeTab === 'saved' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#151412]/10">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#151412]">
                  {t('Your Saved Travel Plans', '저장된 여행 일정')}
                </h2>
                <p className="text-xs text-[#6f6a62] mt-1 capitalize">
                  {t(
                    'Open any plan to re-generate, download PDF, or check off souvenirs.',
                    '일정을 열어 재생성하거나 PDF 다운로드, 기념품 체크가 가능합니다.'
                  )}
                </p>
              </div>
              <span className="font-mono-label text-[11px] uppercase tracking-wider text-[#6f6a62] shrink-0">
                {savedPlans.length} {t('saved', '개 저장됨')}
              </span>
            </div>

            {savedPlans.length === 0 ? (
              <div className="max-w-lg mx-auto bg-[#f0ede6] border border-dashed border-[#151412]/20 rounded-3xl p-10 sm:p-14 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-[#8f5f4a]" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-normal text-[#151412] capitalize">
                    {t('No saved plans yet...', '저장된 일정이 없습니다')}
                  </h3>
                  <p className="text-sm text-[#6f6a62] leading-relaxed capitalize">
                    {t(
                      'Explore destinations, generate a day-by-day itinerary, & save it here.',
                      '명소를 둘러보고 일정을 생성한 뒤 이곳에 저장해보세요.'
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('explore')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#151412] text-white text-xs font-medium hover:bg-[#8f5f4a] transition"
                >
                  {t('Explore Places', '명소 둘러보기')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {savedPlans.map((sp, idx) => (
                  <div
                    key={sp.id || sp.cacheKey || idx}
                    className="group bg-white rounded-2xl border border-[#151412]/10 overflow-hidden flex flex-col hover:border-[#8f5f4a]/60 hover:shadow-[0_24px_48px_-20px_rgba(21,20,18,0.2)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="relative aspect-[16/10] bg-gradient-to-br from-[#f0ede6] to-[#e8e3d8] flex items-center justify-center">
                      <Compass className="w-10 h-10 text-[#8f5f4a]/40" />
                      <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#151412]/10 font-mono-label text-[9px] uppercase tracking-wider font-semibold text-[#8f5f4a]">
                        <Calendar className="w-2.5 h-2.5" /> {sp.daysCount}D
                      </div>
                      <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#151412]/10 font-mono-label text-[9px] uppercase tracking-wider font-semibold text-[#4b6b5b]">
                        <Wallet className="w-2.5 h-2.5" /> {sp.budgetTier}
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-[10px] font-mono-label uppercase tracking-[0.14em] text-[#6f6a62]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {sp.travelers} {t('pax', '명')}
                        </span>
                        <span>|</span>
                        <span>
                          {sp.souvenirChecklist?.length || 0} {t('souvenirs', '개 기념품')}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-normal text-[#151412] group-hover:text-[#8f5f4a] transition leading-snug line-clamp-2">
                        {t(sp.titleEn, sp.titleKo)}
                      </h3>
                      <p className="text-[11px] text-[#6f6a62] line-clamp-2 flex-1 leading-relaxed">
                        {t(sp.summaryEn, sp.summaryKo)}
                      </p>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#151412]/8">
                        <button
                          onClick={() => openSavedPlan(sp)}
                          className="flex-1 py-2 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-[11px] font-semibold transition inline-flex items-center justify-center gap-1"
                        >
                          {t('Open Plan', '일정 열기')} <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => downloadPlanPdf(sp)}
                          className="p-2 rounded-full border border-[#151412]/15 hover:border-[#8f5f4a] hover:text-[#8f5f4a] text-[#151412] transition"
                          title={t('Download PDF', 'PDF 다운로드')}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== Planner Modal ===== */}
      {plannerOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 lg:p-6">
          <div className="bg-[#faf9f6] w-full max-w-7xl h-[94dvh] sm:h-[95vh] lg:h-[92vh] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#151412]/15 shadow-2xl flex flex-col">

            {/* Modal Header */}
            <div className="px-4 sm:px-5 py-3 bg-white/80 backdrop-blur-md border-b border-[#151412]/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Compass className="w-4 h-4 text-[#8f5f4a] shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-[#151412] truncate">
                  {focusDest
                    ? t(`Trip Focused on ${focusDest.nameEn}`, `${focusDest.nameKo} 중심 맞춤 일정`)
                    : t('Custom Korea Travel Planner', '맞춤 한국 여행 플래너')}
                </span>
              </div>
              <button
                onClick={() => setPlannerOpen(false)}
                className="p-2 rounded-full hover:bg-[#151412]/5 transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6 space-y-5">

              {/* ===== Preference Controls (3-Column Grid with Dividers) ===== */}
              <div className="bg-[#f0ede6] rounded-2xl border border-[#151412]/10 overflow-hidden">

                {/* Header Row */}
                <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-3 flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl sm:text-2xl font-normal text-[#151412]">
                      {t('Configure Your Trip', '여행 설정')}
                    </h2>
                    <p className="text-[11px] text-[#6f6a62] capitalize">
                      {t(
                        'Adjust duration, travelers, & budget to generate your plan.',
                        '기간, 인원, 예산을 설정해 일정을 생성하세요.'
                      )}
                    </p>
                  </div>
                  <button
                    onClick={generatePlan}
                    disabled={planning}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#151412] hover:bg-[#8f5f4a] text-white text-xs font-semibold transition disabled:opacity-60 shrink-0"
                  >
                    {planning ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Zap className="w-4 h-4" />
                    )}
                    {planning ? t('Planning...', '생성 중...') : t('Generate Plan', '일정 생성')}
                  </button>
                </div>

                {/* 3-Column Grid with Dividers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#151412]/10 border-t border-[#151412]/10">

                  {/* Column 1: Trip Period */}
                  <div className="px-4 sm:px-5 py-4 space-y-2.5">
                    <label className="flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                      <Calendar className="w-3 h-3 text-[#8f5f4a]" />
                      {t('Trip Period', '여행 기간')}
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                      {[1, 2, 3, 4, 5, 7, 10].map((d) => (
                        <button
                          key={d}
                          onClick={() => setDays(d)}
                          className={`py-2 rounded-lg text-xs font-medium border transition ${
                            days === d
                              ? 'bg-[#151412] text-white border-[#151412]'
                              : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#151412]/40'
                          }`}
                        >
                          {d}D
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Column 2: Travelers */}
                  <div className="px-4 sm:px-5 py-4 space-y-2.5">
                    <label className="flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                      <Users className="w-3 h-3 text-[#8f5f4a]" />
                      {t('Travelers', '인원')}
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {[1, 2, 3, 4, 6, 8].map((n) => (
                        <button
                          key={n}
                          onClick={() => setTravelers(n)}
                          className={`py-2 rounded-lg text-xs font-medium border transition ${
                            travelers === n
                              ? 'bg-[#151412] text-white border-[#151412]'
                              : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#151412]/40'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: Budget Tier */}
                  <div className="px-4 sm:px-5 py-4 space-y-2.5">
                    <label className="flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                      <Wallet className="w-3 h-3 text-[#8f5f4a]" />
                      {t('Budget', '예산')}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {BUDGET_TIERS.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => setBudgetTier(b.id)}
                          className={`py-2 px-1 rounded-lg text-[11px] font-medium border transition ${
                            budgetTier === b.id
                              ? 'bg-[#8f5f4a] text-white border-[#8f5f4a]'
                              : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#8f5f4a]/40'
                          }`}
                        >
                          {t(b.en, b.ko)}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Interests Row */}
                <div className="px-4 sm:px-5 py-3 border-t border-[#151412]/10 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62] mr-1">
                    {t('Interests:', '관심사:')}
                  </span>
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = interests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        onClick={() => toggleInterest(opt.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium border transition ${
                          active
                            ? 'bg-[#151412] text-white border-[#151412]'
                            : 'bg-white text-[#4b473f] border-[#151412]/12 hover:border-[#151412]/40'
                        }`}
                      >
                        {t(opt.en, opt.ko)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ===== Generated Plan ===== */}
              {plan && (
                <div className="space-y-5">

                  {/* Plan Header Card */}
                  <div className="bg-white rounded-2xl border border-[#151412]/10 overflow-hidden">
                    <div className="bg-[#f0ede6] px-5 py-4 border-b border-[#151412]/10 space-y-1.5">
                      <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#151412] leading-tight">
                        {t(plan.titleEn, plan.titleKo)}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#6f6a62] leading-relaxed">
                        {t(plan.summaryEn, plan.summaryKo)}
                      </p>
                    </div>

                    <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={saveCurrentPlan}
                          disabled={savingPlan || planSaved}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition ${
                            planSaved
                              ? 'bg-[#4b6b5b] text-white'
                              : 'bg-[#151412] hover:bg-[#8f5f4a] text-white'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" fill={planSaved ? 'currentColor' : 'none'} />
                          {savingPlan
                            ? t('Saving...', '저장 중...')
                            : planSaved
                            ? t('Saved', '저장됨')
                            : t('Save Plan', '일정 저장')}
                        </button>

                        <button
                          onClick={() => downloadPlanPdf(plan)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#151412]/15 hover:border-[#8f5f4a] hover:text-[#8f5f4a] text-[#151412] text-xs font-medium transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {t('Download PDF', 'PDF 다운로드')}
                        </button>
                      </div>

                      <div className="w-full sm:w-auto bg-[#f6f4ef] px-3.5 py-2 rounded-xl border border-[#151412]/10 flex flex-wrap items-center justify-between sm:justify-start gap-2">
                        <span className="text-[10px] font-mono-label uppercase tracking-wider text-[#8f5f4a]">
                          {t('Souvenir Budget', '기념품 예산')} |
                        </span>
                        <span className="text-xs font-semibold text-[#151412]">
                          {formatKrwText(t(plan.souvenirBudget.en, plan.souvenirBudget.ko), country)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Day-by-Day */}
                  <div className="space-y-4">
                    {plan.days.map((day) => (
                      <div
                        key={day.day}
                        className="bg-white rounded-2xl p-5 border border-[#151412]/10 space-y-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-full bg-[#151412] text-white text-[11px] font-mono-label uppercase">
                            {t(`Day ${day.day}`, `${day.day}일차`)}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#8f5f4a]/12 text-[#8f5f4a] text-[11px] font-mono-label uppercase">
                            {day.region}
                          </span>
                          <h3 className="font-display text-lg font-normal text-[#151412] w-full sm:w-auto sm:flex-1 sm:min-w-0">
                            {t(day.headlineEn, day.headlineKo)}
                          </h3>
                        </div>

                        {(day.transitNoteEn || day.transitNoteKo) && (
                          <div className="flex items-center gap-2 text-xs text-[#6f6a62] bg-[#f6f4ef] px-3 py-2 rounded-lg">
                            <Train className="w-3.5 h-3.5 text-[#8f5f4a] shrink-0" />
                            <span>{t(day.transitNoteEn, day.transitNoteKo)}</span>
                          </div>
                        )}

                        <ul className="space-y-1.5 text-sm text-[#151412]">
                          {(lang === 'ko' && day.activitiesKo.length
                            ? day.activitiesKo
                            : day.activitiesEn
                          ).map((act, i) => {
                            const colonIdx = act.indexOf(':');
                            const hasPrefix = colonIdx > 0 && colonIdx < 16;
                            return (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-[#8f5f4a] font-bold shrink-0">|</span>
                                <span>
                                  {hasPrefix ? (
                                    <>
                                      <strong className="font-semibold text-[#151412]">{act.slice(0, colonIdx + 1)}</strong>
                                      {act.slice(colonIdx + 1)}
                                    </>
                                  ) : (
                                    act
                                  )}
                                </span>
                              </li>
                            );
                          })}
                        </ul>

                        {day.souvenirs.length > 0 && (
                          <div className="pt-3 border-t border-[#151412]/10 space-y-2">
                            <p className="text-[10px] font-mono-label uppercase tracking-wider text-[#8f5f4a] flex items-center gap-1.5">
                              <ShoppingBag className="w-3 h-3" />
                              {t(`Souvenirs in ${day.region}`, `${day.region} 추천 기념품`)}
                            </p>
                            <div className="grid sm:grid-cols-2 gap-2.5">
                              {day.souvenirs.map((s) => (
                                <div
                                  key={s.id}
                                  className="flex gap-2.5 p-2.5 rounded-xl bg-[#f6f4ef] border border-[#151412]/8"
                                >
                                  <img
                                    src={s.imageUrl}
                                    alt={t(s.nameEn, s.nameKo)}
                                    className="w-14 h-14 rounded-lg object-cover shrink-0"
                                  />
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <p className="text-[11px] font-semibold text-[#151412] line-clamp-2 sm:truncate">
                                      {s.nameEn}{' '}
                                      <span className="text-[#6f6a62] font-normal">
                                        ({s.nameKo})
                                      </span>
                                    </p>
                                    <p className="text-[10px] text-[#4b473f] line-clamp-2 sm:truncate">
                                      {t(s.whereToBuyEn, s.whereToBuyKo)}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                      <span className="text-[9px] font-mono-label text-[#8f5f4a]">
                                        {formatKrwText(s.priceRangeKrw, country)}
                                      </span>
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white text-[9px] font-medium text-[#4b473f] border border-[#151412]/10">
                                        <Luggage className="w-2 h-2" />{' '}
                                        {t(s.luggageTag, s.luggageTagKo)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Checklist */}
                  {plan.souvenirChecklist.length > 0 && (
                    <div className="bg-[#f0ede6] rounded-2xl p-5 border border-[#151412]/10 space-y-3">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <h3 className="font-display text-xl font-normal text-[#151412] flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-[#8f5f4a]" />
                          {t('Souvenir Checklist', '기념품 체크리스트')}
                        </h3>
                        <button
                          onClick={copyChecklist}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#151412]/15 text-xs font-medium hover:border-[#8f5f4a] transition"
                        >
                          {copiedChecklist ? (
                            <Check className="w-3.5 h-3.5 text-[#4b6b5b]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedChecklist
                            ? t('Copied', '복사됨')
                            : t('Copy', '복사')}
                        </button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {plan.souvenirChecklist.map((s) => {
                          const checked = checkedSouvenirs.includes(s.id);
                          return (
                            <button
                              key={s.id}
                              onClick={() => toggleChecklist(s.id)}
                              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${
                                checked
                                  ? 'bg-white/60 border-[#8f5f4a]/40 opacity-75'
                                  : 'bg-white border-[#151412]/10 hover:border-[#8f5f4a]/40'
                              }`}
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4 text-[#8f5f4a] shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-[#6f6a62] shrink-0" />
                              )}
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-[11px] font-semibold line-clamp-2 sm:truncate ${
                                    checked
                                      ? 'line-through text-[#6f6a62]'
                                      : 'text-[#151412]'
                                  }`}
                                >
                                  {s.nameEn} ({s.nameKo})
                                </p>
                                <p className="text-[10px] text-[#6f6a62] line-clamp-2 sm:truncate">
                                  {formatKrwText(s.priceRangeKrw, country)} | {t(s.luggageTag, s.luggageTagKo)}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};