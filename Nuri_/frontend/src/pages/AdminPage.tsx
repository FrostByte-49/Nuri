import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3, MousePointerClick, DollarSign, Globe, PlusCircle,
  LayoutDashboard, TrendingUp, Tag, Package, ExternalLink,
  CheckCircle2, AlertCircle, ShieldAlert, ArrowRight,
  Activity, Hash, ImageIcon, Lock
} from 'lucide-react';
import { apiGet, apiPost } from '../lib/api';
import { useApp } from '../context/AppContext';

export const CreatorDashboardPage: React.FC = () => {
  const { t, isAdmin } = useApp();
  const [data, setData] = useState<any>(null);
  const [reels, setReels] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [tagForm, setTagForm] = useState({
    videoId: '',
    productId: '',
    startSeconds: 0,
    endSeconds: 15,
    labelEn: '',
  });
  const [tagStatus, setTagStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [prodForm, setProdForm] = useState({
    nameEn: '',
    category: 'skincare',
    priceDisplay: '₹999',
    retailer: 'Amazon.in',
    affiliateUrl: '',
    imageUrl: '',
    descriptionEn: '',
  });
  const [prodStatus, setProdStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    apiGet('/api/dashboard').then(setData).catch(console.error);
    apiGet<any[]>('/api/reels').then((r) => {
      setReels(r);
      if (r[0]) setTagForm((f) => ({ ...f, videoId: r[0].id }));
    });
    apiGet<any[]>('/api/products').then((p) => {
      setProducts(p);
      if (p[0]) setTagForm((f) => ({ ...f, productId: p[0].id }));
    });
  }, []);

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    setTagStatus(null);
    try {
      await apiPost('/api/admin/tags', tagForm, { 'x-admin-secret': 'nuri-creator-demo' });
      setTagStatus({ ok: true, msg: t('Tag added to reel!', '릴스에 상품 태그가 추가되었습니다!') });
    } catch {
      setTagStatus({ ok: false, msg: t('Failed to add tag', '태그 추가 실패') });
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdStatus(null);
    try {
      const created = await apiPost<any>(
        '/api/admin/products',
        { ...prodForm, countryCodes: ['IN', 'US', 'GLOBAL'] },
        { 'x-admin-secret': 'nuri-creator-demo' }
      );
      setProducts((prev) => [created, ...prev]);
      setProdForm({
        nameEn: '',
        category: 'skincare',
        priceDisplay: '₹999',
        retailer: 'Amazon.in',
        affiliateUrl: '',
        imageUrl: '',
        descriptionEn: '',
      });
      setProdStatus({
        ok: true,
        msg: t('Product published to Storefront.', '스토어에 상품이 등록되었습니다.'),
      });
    } catch {
      setProdStatus({ ok: false, msg: t('Failed to add product', '상품 추가 실패') });
    }
  };

  const kpis = [
    {
      label: t('Affiliate Clicks', '제휴 클릭 수'),
      value: data?.totalClicks ?? '—',
      icon: MousePointerClick,
      hint: t('All-time', '전체 기간'),
    },
    {
      label: t('Est. Commission', '예상 수수료'),
      value: `$${data?.estEarningsUsd ?? '0.00'}`,
      icon: DollarSign,
      hint: t('Model estimate', '모델 추정치'),
    },
    {
      label: t('Active Countries', '활성 국가'),
      value: data?.byCountry?.length ?? '—',
      icon: Globe,
      hint: t('Shipping regions', '배송 지역'),
    },
    {
      label: t('Tagged Reels', '태그된 릴스'),
      value: reels.length || '—',
      icon: Tag,
      hint: t('Linked videos', '연결된 영상'),
    },
  ];

  const maxReelClicks = Math.max(1, ...(data?.topReels?.map((r: any) => r.clicks) ?? [1]));
  const maxCountryClicks = Math.max(1, ...(data?.byCountry?.map((c: any) => c.clicks) ?? [1]));

  if (!isAdmin) {
    return (
      <div className="w-full min-h-[calc(100vh-10rem)] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center shadow-[0_12px_28px_-12px_rgba(143,95,74,0.5)]">
            <ShieldAlert className="w-7 h-7 text-white" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a]">
              <Lock className="w-3 h-3" /> {t('Restricted Area', '접근 제한 구역')}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
              {t('Admin Access Only', '관리자 전용 페이지')}
            </h1>
            <p className="text-xs text-[#6f6a62] leading-relaxed max-w-sm mx-auto">
              {t(
                'You do not have permission to view the NURI Admin Console.',
                'NURI 관리자 콘솔에 접근할 권한이 없습니다.'
              )}
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-xs font-medium transition"
          >
            {t('Back to Store', '스토어로 돌아가기')}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">

      {/* ===== Dashboard Masthead ===== */}
      <section className="w-full bg-[#f0ede6] border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8f5f4a]">
                <LayoutDashboard className="w-3.5 h-3.5" /> NURI Admin · {t('Control Center', '컨트롤 센터')}
              </span>
              <h1 className="font-display text-5xl sm:text-6xl font-normal tracking-tight leading-[0.92]">
                {t('Run the storefront.', '스토어를 운영하세요.')}<br />
                <em className="text-[#6f6a62]">{t('From one dashboard.', '한 곳에서.')}</em>
              </h1>
              <p className="text-sm text-[#6f6a62] leading-relaxed max-w-2xl">
                {t(
                  'Track affiliate performance, tag reels with products, and publish new SKUs to the global storefront.',
                  '제휴 성과 추적, 릴스 상품 태깅, 글로벌 스토어에 신규 상품 등록까지.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-label uppercase tracking-wider bg-white/70 border border-[#151412]/10 rounded-full px-3.5 py-2">
                <span className="relative flex w-2 h-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4b6b5b] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4b6b5b]" />
                </span>
                {t('Live', '실시간')}
              </span>
              <a
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#151412] text-[#faf9f6] px-4 py-2 rounded-full hover:bg-[#2c2a26] transition"
              >
                {t('View Storefront', '스토어 보기')}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== KPI Cards ===== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="group bg-white border border-[#151412]/10 rounded-2xl p-5 flex flex-col justify-between min-h-[150px] hover:border-[#8f5f4a]/40 hover:shadow-[0_8px_24px_-12px_rgba(21,20,18,0.12)] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#f0ede6] group-hover:bg-[#8f5f4a]/10 flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4 text-[#8f5f4a]" />
                  </div>
                  <span className="font-mono-label text-[9px] uppercase tracking-wider text-[#6f6a62]">
                    {k.hint}
                  </span>
                </div>
                <div>
                  <p className="font-display text-4xl font-normal tracking-tight tabular-nums">
                    {k.value}
                  </p>
                  <p className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#6f6a62] mt-1">
                    {k.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== Performance Breakdown ===== */}
      {data && (
        <section className="w-full px-4 sm:px-6 lg:px-8 pb-10">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#151412]/10">
            <h2 className="font-display text-2xl font-normal flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#8f5f4a]" />
              {t('Performance Breakdown', '성과 분석')}
            </h2>
            <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
              {t('Real-time', '실시간')}
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Top Reels */}
            <div className="bg-white border border-[#151412]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#151412]/10">
                <h3 className="font-display text-xl font-normal flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#8f5f4a]" />
                  {t('Top Converting Reels', '인기 릴스')}
                </h3>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('By Clicks', '클릭순')}
                </span>
              </div>
              <ul className="space-y-3.5">
                {data.topReels?.length ? (
                  data.topReels.map((r: any, i: number) => (
                    <li key={i} className="space-y-1.5 group">
                      <div className="flex justify-between items-baseline gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0 w-5 h-5 rounded-md bg-[#f0ede6] text-[#8f5f4a] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                            {i + 1}
                          </span>
                          <span className="text-sm font-medium truncate">
                            {t(r.video.titleEn, r.video.titleKo)}
                          </span>
                        </div>
                        <span className="font-mono-label text-xs font-semibold text-[#8f5f4a] shrink-0 tabular-nums">
                          {r.clicks}
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#f0ede6] rounded-full overflow-hidden ml-7">
                        <div
                          className="h-full bg-gradient-to-r from-[#8f5f4a] to-[#b07d68] rounded-full transition-all duration-700"
                          style={{ width: `${(r.clicks / maxReelClicks) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="py-8 text-center text-xs text-[#6f6a62]">
                    {t('No click data yet.', '아직 클릭 데이터가 없습니다.')}
                  </li>
                )}
              </ul>
            </div>

            {/* Clicks By Country */}
            <div className="bg-white border border-[#151412]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#151412]/10">
                <h3 className="font-display text-xl font-normal flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#4b6b5b]" />
                  {t('Clicks by Country', '국가별 클릭')}
                </h3>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Regions', '지역')}
                </span>
              </div>
              <ul className="space-y-3.5">
                {data.byCountry?.length ? (
                  data.byCountry.map((c: any, i: number) => (
                    <li key={i} className="space-y-1.5">
                      <div className="flex justify-between items-baseline gap-3">
                        <span className="text-sm font-medium flex items-center gap-2">
                          <BarChart3 className="w-3 h-3 text-[#6f6a62]" />
                          {c.country}
                        </span>
                        <span className="font-mono-label text-xs font-semibold text-[#4b6b5b] shrink-0 tabular-nums">
                          {c.clicks}
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#f0ede6] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#4b6b5b] to-[#6a8a78] rounded-full transition-all duration-700"
                          style={{ width: `${(c.clicks / maxCountryClicks) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="py-8 text-center text-xs text-[#6f6a62]">
                    {t('No country data yet.', '아직 국가 데이터가 없습니다.')}
                  </li>
                )}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* ===== Creator Tools ===== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#151412]/10">
          <h2 className="font-display text-2xl font-normal flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#8f5f4a]" />
            {t('Creator Tools', '크리에이터 도구')}
          </h2>
          <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
            {t('2 Actions', '2개 도구')}
          </span>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Tagging Tool */}
          <div className="bg-white border border-[#151412]/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#151412]/10">
              <div className="space-y-1">
                <h3 className="font-display text-xl font-normal flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#8f5f4a]" />
                  {t('Tag Product on Reel', '릴스에 상품 태그')}
                </h3>
                <p className="text-[11px] text-[#6f6a62]">
                  {t(
                    'Attach a product to a specific time range in a reel.',
                    '릴스의 특정 구간에 상품을 연결하세요.'
                  )}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#f0ede6] flex items-center justify-center shrink-0">
                <Hash className="w-4 h-4 text-[#8f5f4a]" />
              </div>
            </div>

            <form onSubmit={handleAddTag} className="space-y-3">
              <div className="space-y-1">
                <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Reel', '릴스')}
                </label>
                <select
                  value={tagForm.videoId}
                  onChange={(e) => setTagForm({ ...tagForm, videoId: e.target.value })}
                  className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412] cursor-pointer"
                >
                  {reels.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.titleEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Product', '상품')}
                </label>
                <select
                  value={tagForm.productId}
                  onChange={(e) => setTagForm({ ...tagForm, productId: e.target.value })}
                  className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412] cursor-pointer"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                    {t('Start (sec)', '시작 (초)')}
                  </label>
                  <input
                    type="number"
                    value={tagForm.startSeconds}
                    onChange={(e) => setTagForm({ ...tagForm, startSeconds: Number(e.target.value) })}
                    className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412] tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                    {t('End (sec)', '종료 (초)')}
                  </label>
                  <input
                    type="number"
                    value={tagForm.endSeconds}
                    onChange={(e) => setTagForm({ ...tagForm, endSeconds: Number(e.target.value) })}
                    className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412] tabular-nums"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="group w-full bg-[#151412] hover:bg-[#8f5f4a] text-[#faf9f6] text-xs font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Tag className="w-3.5 h-3.5" />
                {t('Add Tag', '태그 추가')}
              </button>
            </form>

            {tagStatus && (
              <div
                className={`flex items-start gap-2 text-xs font-medium rounded-lg px-3 py-2.5 ${
                  tagStatus.ok
                    ? 'bg-[#4b6b5b]/10 text-[#4b6b5b]'
                    : 'bg-[#8f5f4a]/10 text-[#8f5f4a]'
                }`}
              >
                {tagStatus.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{tagStatus.msg}</span>
              </div>
            )}
          </div>

          {/* Add Product */}
          <div className="bg-white border border-[#151412]/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#151412]/10">
              <div className="space-y-1">
                <h3 className="font-display text-xl font-normal flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#8f5f4a]" />
                  {t('Publish New Product', '신규 상품 등록')}
                </h3>
                <p className="text-[11px] text-[#6f6a62]">
                  {t(
                    'Add a SKU with affiliate link to the global storefront.',
                    '제휴 링크가 포함된 상품을 글로벌 스토어에 등록하세요.'
                  )}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#f0ede6] flex items-center justify-center shrink-0">
                <ImageIcon className="w-4 h-4 text-[#8f5f4a]" />
              </div>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-3">
              <div className="space-y-1">
                <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Product Name', '상품명')}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. COSRX Snail Mucin"
                  value={prodForm.nameEn}
                  onChange={(e) => setProdForm({ ...prodForm, nameEn: e.target.value })}
                  className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                    {t('Category', '카테고리')}
                  </label>
                  <select
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412] cursor-pointer"
                  >
                    <option value="skincare">K-Beauty</option>
                    <option value="fashion">K-Fashion</option>
                    <option value="snacks">Snacks</option>
                    <option value="drinks">Drinks</option>
                    <option value="ingredients">Pantry</option>
                    <option value="cookware">Cookware</option>
                    <option value="tableware">Tableware</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                    {t('Price Display', '가격 표시')}
                  </label>
                  <input
                    type="text"
                    placeholder="₹1,299 / $19.99"
                    value={prodForm.priceDisplay}
                    onChange={(e) => setProdForm({ ...prodForm, priceDisplay: e.target.value })}
                    className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Affiliate URL', '제휴 URL')}
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://www.amazon.in/..."
                  value={prodForm.affiliateUrl}
                  onChange={(e) => setProdForm({ ...prodForm, affiliateUrl: e.target.value })}
                  className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Image URL', '이미지 URL')}
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={prodForm.imageUrl}
                  onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                  className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono-label text-[10px] uppercase tracking-wider text-[#6f6a62]">
                  {t('Short Description', '짧은 설명')}
                </label>
                <input
                  type="text"
                  placeholder={t('What makes it special?', '어떤 점이 특별한가요?')}
                  value={prodForm.descriptionEn}
                  onChange={(e) => setProdForm({ ...prodForm, descriptionEn: e.target.value })}
                  className="w-full text-xs bg-[#f0ede6] border border-[#151412]/15 rounded-lg p-2.5 focus:outline-none focus:border-[#151412]"
                />
              </div>

              <button
                type="submit"
                className="group w-full bg-[#8f5f4a] hover:bg-[#7a4f3e] text-white text-xs font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Package className="w-3.5 h-3.5" />
                {t('Publish to Storefront', '스토어에 등록')}
              </button>
            </form>

            {prodStatus && (
              <div
                className={`flex items-start gap-2 text-xs font-medium rounded-lg px-3 py-2.5 ${
                  prodStatus.ok
                    ? 'bg-[#4b6b5b]/10 text-[#4b6b5b]'
                    : 'bg-[#8f5f4a]/10 text-[#8f5f4a]'
                }`}
              >
                {prodStatus.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{prodStatus.msg}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};