import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Loader2, Zap, Eye, EyeOff,
  Check, ShieldCheck, Globe
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useApp } from '../context/AppContext';

const PERKS = [
  { en: 'AI Skin Advisor with Gemini Vision', ko: 'Gemini Vision 기반 AI 피부 진단' },
  { en: 'Personalized K-beauty routine chats', ko: '맞춤 K-뷰티 루틴 대화' },
  { en: 'Virtual try-on for K-fashion', ko: 'K-패션 가상 피팅' },
  { en: 'Sync saved products across devices', ko: '저장한 상품 기기 간 동기화' },
];

export const AuthPage: React.FC = () => {
  const { isAuthenticated, t, lang, setLang } = useApp();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/shop" replace />;
  }

  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!supabase || !isSupabaseConfigured) {
      setError(
        'Supabase Auth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to Nuri_/frontend/.env.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          navigate('/shop');
        } else {
          setNotice('Check your email to confirm your account, then sign in.');
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) throw signInErr;
        navigate('/shop');
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    if (!supabase || !isSupabaseConfigured) {
      setError(
        'Supabase Auth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to Nuri_/frontend/.env.'
      );
      return;
    }
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/shop` },
    });
    if (oauthErr) setError(oauthErr.message);
  };

  const handleDemoSignIn = async () => {
    setError(null);
    if (!supabase) return;
    setLoading(true);
    const { error: demoErr } = await supabase.auth.signInWithPassword({
      email: 'user@nuri.in',
      password: 'qwerty',
    });
    setLoading(false);
    if (demoErr) setError(demoErr.message);
    else navigate('/shop');
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#151412] flex flex-col">

      {/* ===== Top Bar ===== */}
      <header className="w-full px-6 sm:px-10 py-5 flex items-center justify-between border-b border-[#151412]/10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[11px] font-mono-label uppercase tracking-[0.14em] text-[#6f6a62] hover:text-[#151412] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t('Back to NURI', 'NURI로 돌아가기')}
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ko' : 'en')}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full border border-[#151412]/15 hover:border-[#151412] transition"
          >
            <Globe className="w-3.5 h-3.5 text-[#6f6a62]" />
            <span>{lang === 'en' ? '한국어' : 'EN'}</span>
          </button>
          <span className="font-semibold text-sm tracking-[0.42em]">NURI</span>
        </div>
      </header>

      {/* ===== Main Split ===== */}
      <main className="flex-1 w-full grid lg:grid-cols-2">

        {/* ===== Left: Editorial Panel ===== */}
        <aside className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 bg-[#151412] text-[#f6f4ef] overflow-hidden">

          {/* Decorative Gradient Blobs */}
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            <div className="absolute -top-32 -left-32 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-[#8f5f4a] to-transparent blur-3xl" />
            <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-[#4b6b5b] to-transparent blur-3xl" />
          </div>

          <div className="relative space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#c9c4ba]">
              <Zap className="w-3 h-3" fill="currentColor" /> NURI Studio
            </span>
            <p className="text-[11px] text-[#8a857d] font-mono-label uppercase tracking-[0.16em]">
              {t('Curated Korean Living | Est. 2026', '큐레이션 한국 라이프 | 2026년 설립')}
            </p>
          </div>

          <div className="relative space-y-8 max-w-lg">
            <h1 className="font-display text-5xl xl:text-6xl font-normal tracking-tight leading-[0.92]">
              {t('Where Korean', '한국 문화를')}<br />
              {t('culture meets', '당신의 일상에,')}<br />
              <em className="text-[#c9c4ba]">{t('your everyday...', '가까이.')}</em>
            </h1>
            <p className="text-sm text-[#c9c4ba] leading-relaxed capitalize">
              {t(
                'Sign in to unlock AI-powered skin analysis, personalized routines, virtual try-ons, & a curated storefront, synced across all your devices.',
                '로그인하여 AI 피부 분석, 맞춤 루틴, 가상 피팅, 큐레이션 스토어를 모든 기기에서 동기화하세요.'
              )}
            </p>

            <ul className="space-y-3">
              {PERKS.map((p, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-[#8f5f4a]/20 border border-[#8f5f4a]/40 flex items-center justify-center mt-0.5">
                    <Check className="w-3 h-3 text-[#c9a888]" />
                  </span>
                  <span className="text-sm text-[#e8e3d8] leading-relaxed capitalize">
                    {t(p.en, p.ko)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex items-center gap-4 text-[10px] font-mono-label uppercase tracking-[0.14em] text-[#8a857d]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3" /> {t('Secure Auth', '보안 인증')}
            </span>
            <span>|</span>
            <span className="flex items-center gap-1.5">
              <Globe className="w-3 h-3" /> {t('Global Shipping', '글로벌 배송')}
            </span>
          </div>
        </aside>

        {/* ===== Right: Auth Form ===== */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md space-y-6">

            {/* Mobile Logo */}
            <div className="lg:hidden text-center">
              <span className="font-semibold text-base tracking-[0.42em]">NURI</span>
            </div>

            {/* Header */}
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#8f5f4a]">
                <Zap className="w-3 h-3" fill="currentColor" />
                {mode === 'signup'
                  ? t('Join NURI', 'NURI 가입')
                  : t('Welcome Back', '다시 만나서 반가워요')}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight leading-[0.95] capitalize">
                {mode === 'signup'
                  ? t('Create your account', '계정을 만들어 보세요')
                  : t('Sign in to NURI', 'NURI에 로그인하세요')}
              </h2>
              <p className="text-xs text-[#6f6a62] leading-relaxed capitalize">
                {mode === 'signup'
                  ? t(
                      'Join the curated K-beauty & fashion community...',
                      '큐레이션된 K-뷰티와 패션 커뮤니티에 참여하세요.'
                    )
                  : t(
                      'Welcome back. Your saved items & AI reports are waiting...',
                      '저장한 상품과 AI 리포트가 기다리고 있어요.'
                    )}
              </p>
            </div>

            {/* Alerts */}
            {error && (
              <div className="text-xs text-[#8f5f4a] bg-[#8f5f4a]/8 border border-[#8f5f4a]/25 rounded-xl p-3 leading-relaxed">
                {error}
              </div>
            )}
            {notice && (
              <div className="text-xs text-[#4b6b5b] bg-[#4b6b5b]/8 border border-[#4b6b5b]/25 rounded-xl p-3 leading-relaxed">
                {notice}
              </div>
            )}

            {/* Google Auth */}
            <button
              type="button"
              onClick={handleGoogle}
              className="group w-full h-11 rounded-xl bg-white border border-[#151412]/15 hover:border-[#151412] text-xs font-medium flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>{t('Continue with Google', 'Google로 계속하기')}</span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 text-[10px] font-mono-label uppercase tracking-[0.16em] text-[#6f6a62]">
              <span className="flex-1 h-px bg-[#151412]/10" />
              <span>{t('or', '또는')}</span>
              <span className="flex-1 h-px bg-[#151412]/10" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                    {t('Full Name', '이름')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Pranav Khalate"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#f0ede6]/60 border border-[#151412]/15 text-sm focus:outline-none focus:border-[#151412] focus:bg-white transition-colors placeholder:text-[#6f6a62]/60"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                  {t('Email', '이메일')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f0ede6]/60 border border-[#151412]/15 text-sm focus:outline-none focus:border-[#151412] focus:bg-white transition-colors placeholder:text-[#6f6a62]/60"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#6f6a62]">
                  {t('Password', '비밀번호')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#f0ede6]/60 border border-[#151412]/15 text-sm focus:outline-none focus:border-[#151412] focus:bg-white transition-colors placeholder:text-[#6f6a62]/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#6f6a62] hover:text-[#151412] transition"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#151412] text-[#f6f4ef] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#8f5f4a] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{mode === 'signup' ? t('Create Account', '계정 만들기') : t('Sign In', '로그인')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Alternative Actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDemoSignIn}
                className="w-full h-11 rounded-xl bg-[#f0ede6] hover:bg-[#e8e3d8] text-[#151412] text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap className="w-3.5 h-3.5" />
                {t('Judge Demo Sign In', '심사위원 데모 로그인')}
                <span className="font-mono-label text-[10px] text-[#6f6a62]">(user@nuri.in)</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="w-full h-11 rounded-xl border border-[#151412]/20 hover:border-[#151412] text-[#151412] text-xs font-medium transition-colors cursor-pointer"
              >
                {t('Continue as Guest', '게스트로 계속하기')} →
              </button>
            </div>

            {/* Mode Toggle */}
            <div className="pt-4 border-t border-[#151412]/10 text-center text-xs text-[#6f6a62]">
              {mode === 'signup' ? (
                <>
                  {t('Already have an account?', '이미 계정이 있으신가요?')}{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-[#151412] font-medium underline underline-offset-4 hover:text-[#8f5f4a]"
                  >
                    {t('Sign in', '로그인')}
                  </button>
                </>
              ) : (
                <>
                  {t('New to NURI?', 'NURI가 처음이신가요?')}{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="text-[#151412] font-medium underline underline-offset-4 hover:text-[#8f5f4a]"
                  >
                    {t('Create account', '계정 만들기')}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="w-full px-6 sm:px-10 py-5 border-t border-[#151412]/10 text-center">
        <p className="text-[10px] font-mono-label uppercase tracking-[0.14em] text-[#6f6a62]">
          © {new Date().getFullYear()} NURI Studio | {t('Curated Korean fashion, beauty & lifestyle', '큐레이션 한국 패션, 뷰티, 라이프스타일')}
        </p>
      </footer>
    </div>
  );
};