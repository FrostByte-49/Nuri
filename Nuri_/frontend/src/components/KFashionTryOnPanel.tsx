import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, ShoppingBag, Upload, Loader2, RefreshCw, Lock,
  Camera, Shirt, ArrowRight
} from 'lucide-react';
import { apiPost, getGoUrl } from '../lib/api';
import { formatConvertedPrice } from '../lib/currency';
import { useApp } from '../context/AppContext';

interface Offer {
  id: string;
  retailer: string;
  countryCodes: string[];
  priceDisplay: string | null;
}

interface Product {
  id: string;
  nameEn: string;
  nameKo: string;
  descriptionEn: string;
  descriptionKo: string;
  imageUrl: string | null;
  priceUsd: number;
  offers: Offer[];
}

const DEFAULT_MODEL_IMAGE = 'https://smartduke.studio/demo/hale/img/wear-04.webp';

export const KFashionTryOnPanel: React.FC<{ selectedProduct: Product | null }> = ({
  selectedProduct,
}) => {
  const { t, country, isAuthenticated } = useApp();
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [stylingNote, setStylingNote] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const offer = selectedProduct
    ? selectedProduct.offers.find(
        (o) => o.countryCodes.includes(country) || o.countryCodes.includes('GLOBAL')
      ) || selectedProduct.offers[0]
    : null;

  useEffect(() => {
    setGeneratedImage(null);
    setStylingNote(null);
  }, [selectedProduct?.id]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUserPhoto(reader.result as string);
      setGeneratedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const runTryOn = async () => {
    if (!selectedProduct || generating) return;
    setGenerating(true);
    setStylingNote(null);
    try {
      const res = await apiPost<{
        fallback: boolean;
        imageDataUrl: string | null;
        stylingNote?: string;
      }>('/api/kfashion/tryon', {
        productId: selectedProduct.id,
        personImageBase64: userPhoto || undefined,
      });
      if (res.imageDataUrl) {
        setGeneratedImage(res.imageDataUrl);
      } else if (res.stylingNote) {
        setStylingNote(res.stylingNote);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const displaySrc = generatedImage || userPhoto || DEFAULT_MODEL_IMAGE;

  return (
    <aside className="bg-gradient-to-b from-[#faf9f6] to-[#f0ede6] border border-[#151412]/10 rounded-3xl overflow-hidden lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto no-scrollbar shadow-[0_8px_32px_-12px_rgba(21,20,18,0.12)]">

      {/* ===== Header ===== */}
      <div className="relative px-5 pt-5 pb-4 border-b border-[#151412]/10 bg-white/50 backdrop-blur-sm space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-mono-label text-[9px] uppercase tracking-[0.18em] text-[#8f5f4a] bg-[#8f5f4a]/10 px-2 py-0.5 rounded-full">
              <Zap className="w-2.5 h-2.5" fill="currentColor" /> WEARO AI
            </span>
            <h2 className="font-display text-[22px] font-normal leading-[1.1] tracking-tight">
              {t('Try-On Studio', '피팅 스튜디오')}
            </h2>
            <p className="text-[11px] text-[#6f6a62] leading-relaxed capitalize">
              {t(
                'See how it looks before you buy...',
                '구매 전에 미리 입어보세요'
              )}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {userPhoto && (
              <button
                type="button"
                onClick={() => {
                  setUserPhoto(null);
                  setGeneratedImage(null);
                }}
                className="p-2 rounded-full bg-white border border-[#151412]/15 hover:border-[#151412]/40 text-[#151412] transition"
                title={t('Reset to NURI model', '기본 모델로 복원')}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-[10px] font-medium px-3 py-1.5 rounded-full bg-[#151412] text-[#f6f4ef] hover:bg-[#2c2a26] transition"
            >
              <Upload className="w-3 h-3" />
              {t('Your Photo', '내 사진')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">

        {/* ===== Model Stage ===== */}
        <div className="relative aspect-[3/4] max-h-[460px] w-full mx-auto rounded-2xl bg-[radial-gradient(60%_60%_at_50%_45%,#ffffff_0%,#ebe7e0_100%)] border border-[#151412]/10 overflow-hidden flex items-center justify-center">

          {/* Floating Label */}
          <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-[#151412]/10 text-[9px] font-mono-label uppercase tracking-wider text-[#6f6a62]">
            <Camera className="w-2.5 h-2.5" />
            {generatedImage
              ? t('AI Result', 'AI 결과')
              : userPhoto
              ? t('Your Photo', '내 사진')
              : t('NURI Model', 'NURI 모델')}
          </div>

          <img
            key={displaySrc}
            src={displaySrc}
            alt={
              selectedProduct
                ? `Model wearing ${selectedProduct.nameEn}`
                : 'NURI Fashion Model'
            }
            className="h-full w-auto object-contain drop-shadow-[0_24px_24px_rgba(30,24,16,0.18)] transition-opacity duration-500 p-4"
          />

          {/* Generating Overlay */}
          {generating && (
            <div className="absolute inset-0 bg-[#f6f4ef]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-2 border-[#8f5f4a]/20 flex items-center justify-center">
                  <Loader2 className="w-7 h-7 animate-spin text-[#8f5f4a]" />
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="text-xs font-semibold text-[#151412]">
                  {t('Generating AI Try-On', 'AI 피팅 생성 중')}
                </p>
                <p className="text-[10px] text-[#6f6a62]">
                  {t('This takes ~10 seconds', '약 10초 소요됩니다')}
                </p>
              </div>
            </div>
          )}

          {/* Product Info Card (Bottom) */}
          {selectedProduct && !generating && (
            <div className="absolute bottom-3 inset-x-3 bg-white/95 backdrop-blur-md border border-[#151412]/12 rounded-2xl p-3 shadow-[0_8px_24px_-8px_rgba(21,20,18,0.24)]">
              <div className="flex items-center gap-3">
                <img
                  src={selectedProduct.imageUrl || 'https://placehold.co/80x80'}
                  alt={t(selectedProduct.nameEn, selectedProduct.nameKo)}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#151412]/10"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Shirt className="w-2.5 h-2.5 text-[#8f5f4a]" />
                    <span className="text-[9px] font-mono-label uppercase tracking-wider text-[#8f5f4a]">
                      {generatedImage
                        ? t('Try-On Ready', '피팅 완료')
                        : t('Selected', '선택됨')}
                    </span>
                  </div>
                  <p className="text-xs font-semibold truncate leading-tight">
                    {t(selectedProduct.nameEn, selectedProduct.nameKo)}
                  </p>
                  <p className="text-[11px] font-mono-label font-medium text-[#151412] mt-0.5 tabular-nums">
                    {formatConvertedPrice(
                      offer?.priceDisplay,
                      selectedProduct.priceUsd,
                      country
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== Styling Note ===== */}
        {stylingNote && (
          <div className="bg-white border border-[#151412]/10 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-[#8f5f4a]" fill="currentColor" />
              <span className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#8f5f4a]">
                {t('AI Stylist Note', 'AI 스타일리스트 노트')}
              </span>
            </div>
            <p className="text-[11px] text-[#4b473f] leading-relaxed">
              {stylingNote}
            </p>
          </div>
        )}

        {/* ===== Actions ===== */}
        {selectedProduct ? (
          <div className="space-y-2">
            {isAuthenticated ? (
              <button
                type="button"
                disabled={generating}
                onClick={runTryOn}
                className="group relative w-full py-3 rounded-full bg-gradient-to-r from-[#151412] to-[#2c2a26] hover:from-[#8f5f4a] hover:to-[#7a4f3e] text-[#f6f4ef] text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('Generating...', '생성 중...')}
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" />
                    {generatedImage
                      ? t('Regenerate Try-On', '다시 생성하기')
                      : t('Generate AI Try-On', 'AI 피팅 생성하기')}
                  </>
                )}
              </button>
            ) : (
              <Link
                to="/auth"
                className="w-full py-3 rounded-full bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Lock className="w-3.5 h-3.5" />
                {t('Sign in to use AI Try-On', '로그인하여 AI 피팅 이용')}
              </Link>
            )}

            {offer && (
              <a
                href={getGoUrl(offer.id, { src: 'tryon', country })}
                target="_blank"
                rel="noreferrer"
                className="group w-full py-2.5 rounded-full border border-[#151412]/20 hover:border-[#151412] text-[#151412] text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {t('Buy on', '구매:')} {offer.retailer}
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </a>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-white/60 border border-dashed border-[#151412]/15 py-8 px-4 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#f0ede6] flex items-center justify-center">
              <Shirt className="w-4 h-4 text-[#8f5f4a]" />
            </div>
            <p className="text-[11px] text-[#6f6a62] leading-relaxed">
              {t(
                'Select a K-Fashion piece on the left to try it on.',
                '왼쪽의 K-패션 상품을 선택해 피팅해보세요.'
              )}
            </p>
          </div>
        )}

      </div>
    </aside>
  );
};