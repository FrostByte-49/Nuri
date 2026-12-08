import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera, Upload, Zap, Loader2, RefreshCw, ShoppingBag,
  Lock, Sparkles, ChevronDown, Check, Wand2, FlaskConical, Sun,
  Droplet, Leaf, CircleDot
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
  imageUrl: string | null;
  priceUsd: number;
  offers: Offer[];
}

const SKIN_TYPES = [
  { id: 'Oily', icon: Droplet },
  { id: 'Dry', icon: Sun },
  { id: 'Combination', icon: CircleDot },
  { id: 'Sensitive', icon: Leaf },
  { id: 'Normal', icon: Sparkles },
];

const CONCERNS = [
  'Acne & Blemishes',
  'Dullness',
  'Dark Spots',
  'Redness',
  'Dryness',
  'Fine Lines',
];

export const KBeautyAdvisorPanel: React.FC<{
  onRecommendations?: (ids: string[]) => void;
}> = ({ onRecommendations }) => {
  const { t, country, isAuthenticated, user } = useApp();
  const [skinType, setSkinType] = useState('Combination');
  const [concerns, setConcerns] = useState<string[]>(['Dullness']);
  const [preview, setPreview] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    model: string;
    errorReason?: string;
    summary: string;
    routineSteps: string[];
    recommendations: Product[];
  } | null>(null);
  const [expanded, setExpanded] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const toggleConcern = (c: string) => {
    setConcerns((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      streamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 50);
    } catch {
      alert(
        t(
          'Camera access denied or unavailable. Please upload a photo instead.',
          '카메라 접근이 거부되었습니다. 사진을 업로드해 주세요.'
        )
      );
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const captureSelfie = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(640, video.videoWidth || 640);
    canvas.height = Math.round(
      (canvas.width * (video.videoHeight || 480)) / (video.videoWidth || 640)
    );
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setPreview(canvas.toDataURL('image/jpeg', 0.85));
    stopCamera();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    setLoading(true);
    try {
      const data = await apiPost<any>('/api/kbeauty/analyze', {
        skinType,
        concerns,
        imageBase64: preview || undefined,
      });
      setResult(data);
      if (onRecommendations && Array.isArray(data.recommendations)) {
        onRecommendations(data.recommendations.map((p: Product) => p.id));
      }
      const historyKey = `nuri_skin_history_${user?.id || 'guest'}`;
      const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
      const newEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        skinType,
        concerns,
        summary: data.summary,
        routineSteps: data.routineSteps,
      };
      history.unshift(newEntry);
      localStorage.setItem(historyKey, JSON.stringify(history.slice(0, 10)));
      if (user?.id) {
        apiPost('/api/saved/skin-reports', {
          userId: user.id,
          skinType,
          concerns,
          summary: data.summary,
          routineSteps: Array.isArray(data.routineSteps) ? data.routineSteps : [],
        }).catch(console.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="bg-gradient-to-b from-[#faf9f6] to-[#f0ede6] border border-[#151412]/10 rounded-3xl overflow-hidden lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto no-scrollbar shadow-[0_8px_32px_-12px_rgba(21,20,18,0.12)]">

      {/* ===== Header ===== */}
      <div className="relative px-5 pt-5 pb-4 border-b border-[#151412]/10 bg-white/50 backdrop-blur-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-mono-label text-[9px] uppercase tracking-[0.18em] text-[#8f5f4a] bg-[#8f5f4a]/10 px-2 py-0.5 rounded-full">
              <Zap className="w-2.5 h-2.5" fill="currentColor" /> Gemini Vision AI
            </span>
            <h2 className="font-display text-[22px] font-normal leading-[1.1] tracking-tight">
              {t('Skin Advisor', '피부 진단')}
            </h2>
            <p className="text-[11px] text-[#6f6a62] leading-relaxed capitalize">
              {t(
                'Personalized K-beauty routine in 30 seconds...',
                '30초 만에 맞춤 K-뷰티 루틴'
              )}
            </p>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-full hover:bg-[#151412]/5 transition shrink-0"
            aria-label="Toggle panel"
          >
            <ChevronDown
              className={`w-4 h-4 text-[#6f6a62] transition-transform ${
                expanded ? '' : '-rotate-90'
              }`}
            />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-5 space-y-5">

          {/* ===== Skin Type ===== */}
          <div className="space-y-2">
            <label className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#6f6a62]">
              {t('Skin Type', '피부 타입')}
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {SKIN_TYPES.map((st) => {
                const Icon = st.icon;
                const active = skinType === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSkinType(st.id)}
                    className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl text-[9px] font-medium transition-all ${
                      active
                        ? 'bg-[#151412] text-[#f6f4ef] shadow-sm scale-[1.02]'
                        : 'bg-white text-[#6f6a62] border border-[#151412]/10 hover:border-[#151412]/40 hover:text-[#151412]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="leading-none">{st.id.slice(0, 4)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== Concerns ===== */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#6f6a62]">
                {t('Concerns', '피부 고민')}
              </label>
              {concerns.length > 0 && (
                <span className="font-mono-label text-[9px] text-[#8f5f4a] tabular-nums">
                  {concerns.length} {t('selected', '선택됨')}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CONCERNS.map((c) => {
                const active = concerns.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleConcern(c)}
                    className={`group inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-medium transition-all ${
                      active
                        ? 'bg-[#8f5f4a] text-white border border-[#8f5f4a]'
                        : 'bg-white text-[#4b473f] border border-[#151412]/10 hover:border-[#8f5f4a]/50 hover:text-[#8f5f4a]'
                    }`}
                  >
                    {active && <Check className="w-2.5 h-2.5" />}
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== Camera / Upload Box ===== */}
          <div className="rounded-2xl bg-white border border-[#151412]/10 overflow-hidden">
            {cameraOn ? (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-[4/3] object-cover bg-black"
                />
                <div className="p-2.5 flex justify-center gap-2 bg-[#151412]">
                  <button
                    type="button"
                    onClick={captureSelfie}
                    className="px-4 py-1.5 rounded-full bg-[#f6f4ef] text-[#151412] text-[11px] font-semibold hover:bg-white transition"
                  >
                    {t('Capture', '촬영')}
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-3 py-1.5 rounded-full border border-white/30 text-white text-[11px] hover:bg-white/10 transition"
                  >
                    {t('Cancel', '취소')}
                  </button>
                </div>
              </div>
            ) : preview ? (
              <div className="relative group">
                <img
                  src={preview}
                  alt="Skin preview"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-[#151412]/80 hover:bg-[#151412] text-white text-[10px] flex items-center gap-1 backdrop-blur-sm transition"
                >
                  <RefreshCw className="w-3 h-3" /> {t('Retake', '다시 찍기')}
                </button>
                <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#8f5f4a] text-white text-[9px] font-medium">
                  <Sparkles className="w-2.5 h-2.5" /> {t('Ready to analyze', '분석 준비 완료')}
                </div>
              </div>
            ) : (
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-[#f0ede6]">
                  <Camera className="w-5 h-5 text-[#8f5f4a]" />
                </div>
                <p className="text-center text-[11px] text-[#6f6a62] leading-relaxed px-2">
                  {t(
                    'Take a selfie or upload a photo for accurate analysis.',
                    '정확한 분석을 위해 셀카나 사진을 업로드하세요.'
                  )}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#151412] text-[#f6f4ef] text-[11px] font-medium hover:bg-[#2c2a26] transition"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    {t('Selfie', '셀카')}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#f0ede6] text-[#151412] text-[11px] font-medium border border-[#151412]/10 hover:border-[#151412]/40 transition"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {t('Upload', '업로드')}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFile}
                    className="hidden"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ===== Action Button ===== */}
          {isAuthenticated ? (
            <button
              type="button"
              disabled={loading}
              onClick={analyze}
              className="group relative w-full py-3 rounded-full bg-gradient-to-r from-[#151412] to-[#2c2a26] hover:from-[#8f5f4a] hover:to-[#7a4f3e] text-[#f6f4ef] text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('Analyzing...', '분석 중...')}
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  {t('Get AI Recommendation', 'AI 추천 받기')}
                </>
              )}
            </button>
          ) : (
            <Link
              to="/auth"
              className="w-full py-3 rounded-full bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <Lock className="w-3.5 h-3.5" />
              {t('Sign in to unlock', '로그인하여 이용')}
            </Link>
          )}

          {/* ===== AI Recommendations ===== */}
          {result && (
            <div className="pt-4 border-t border-[#151412]/10 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">

              {/* Report Header */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#8f5f4a]">
                  <FlaskConical className="w-2.5 h-2.5" /> {t('AI Report', 'AI 리포트')}
                </span>
                <span className="font-mono-label text-[9px] text-[#6f6a62] px-1.5 py-0.5 bg-white rounded-md border border-[#151412]/10">
                  {result.model}
                </span>
              </div>

              {result.errorReason && (
                <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 break-words">
                  {result.errorReason}
                </p>
              )}

              <p className="text-xs leading-relaxed text-[#151412] bg-white/80 p-3 rounded-xl border border-[#151412]/8">
                {result.summary}
              </p>

              {/* Routine Steps */}
              {result.routineSteps?.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#6f6a62]">
                    {t('Your Routine', '나의 루틴')}
                  </p>
                  <ol className="space-y-1.5">
                    {result.routineSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-[11px] text-[#4b473f] leading-relaxed bg-white/70 rounded-lg p-2 border border-[#151412]/8"
                      >
                        <span className="shrink-0 w-4 h-4 rounded-full bg-[#8f5f4a] text-white text-[9px] font-semibold flex items-center justify-center tabular-nums">
                          {i + 1}
                        </span>
                        <span className="pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Recommended Products */}
              {result.recommendations.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <p className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#6f6a62]">
                      {t('Recommended', '맞춤 추천')}
                    </p>
                    <span className="font-mono-label text-[9px] text-[#8f5f4a] tabular-nums">
                      {result.recommendations.length} {t('items', '개')}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {result.recommendations.map((p) => {
                      const offer =
                        p.offers.find(
                          (o) =>
                            o.countryCodes.includes(country) ||
                            o.countryCodes.includes('GLOBAL')
                        ) || p.offers[0];
                      return (
                        <div
                          key={p.id}
                          className="group flex items-center gap-2.5 bg-white p-2 rounded-xl border border-[#151412]/10 hover:border-[#8f5f4a]/40 transition"
                        >
                          <img
                            src={p.imageUrl || 'https://placehold.co/80x80'}
                            alt={t(p.nameEn, p.nameKo)}
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-medium truncate leading-tight">
                              {t(p.nameEn, p.nameKo)}
                            </p>
                            <p className="text-[10px] font-mono-label text-[#8f5f4a] mt-0.5">
                              {formatConvertedPrice(offer?.priceDisplay, p.priceUsd, country)}
                            </p>
                          </div>
                          {offer && (
                            <a
                              href={getGoUrl(offer.id, { src: 'kbeauty-ai', country })}
                              target="_blank"
                              rel="noreferrer"
                              className="shrink-0 inline-flex items-center gap-1 bg-[#151412] group-hover:bg-[#8f5f4a] text-[#f6f4ef] text-[10px] font-medium px-2.5 py-1.5 rounded-full transition"
                            >
                              <ShoppingBag className="w-2.5 h-2.5" />
                              {t('Buy', '구매')}
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </aside>
  );
};