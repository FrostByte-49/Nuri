import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag, Film, Newspaper, Bookmark, BarChart3, UtensilsCrossed, Compass,
  Search, User, Heart, Menu, X, ChevronDown, MapPin
} from 'lucide-react';
import { useApp, Country } from '../context/AppContext';

const COUNTRIES: { code: Country; label: string; flag: string }[] = [
  { code: 'IN', label: 'India', flag: '🇮🇳' },
  { code: 'US', label: 'United States', flag: '🇺🇸' },
  { code: 'GB', label: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', label: 'Canada', flag: '🇨🇦' },
  { code: 'KR', label: 'South Korea', flag: '🇰🇷' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, setLang, t, country, setCountry, savedProducts, isAuthenticated, isAdmin, user, signOut, searchQuery, setSearchQuery } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const dockItems = [
    { to: '/shop', label: t('Store', '스토어'), icon: ShoppingBag },
    { to: '/reels', label: t('Reels', '릴스'), icon: Film },
    { to: '/recipes', label: t('Recipes', '레시피'), icon: UtensilsCrossed },
    { to: '/travel', label: t('Travel', '여행'), icon: Compass },
    { to: '/magazine', label: t('Magazine', '매거진'), icon: Newspaper },
    { to: '/myspace', label: t('Profile', '프로필'), icon: Bookmark },
    ...(isAdmin ? [{ to: '/creator', label: t('Admin', '관리자'), icon: BarChart3 }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f6] text-[#151412]">
      {/* ===== Top Utility Bar ===== */}
      <div className="bg-[#151412] text-[#f6f4ef] text-[11px]">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <p className="font-mono-label uppercase tracking-[0.14em] text-[#c9c4ba] truncate">
            {t('Free global shipping on orders over $75 | Verified affiliate retailers', '전 세계 $75 이상 무료 배송 | 검증된 제휴 판매처')}
          </p>
          <div className="hidden sm:flex items-center gap-4 shrink-0 text-[#c9c4ba]">
            <Link to="/magazine" className="hover:text-white transition">{t('Editorial', '에디토리얼')}</Link>
            {isAdmin && (
              <>
                <span className="opacity-30">|</span>
                <Link to="/creator" className="hover:text-white transition">{t('Admin Console', '관리자 콘솔')}</Link>
              </>
            )}
            <span className="opacity-30">|</span>
            <button onClick={() => setLang(lang === 'en' ? 'ko' : 'en')} className="hover:text-white transition">
              {lang === 'en' ? '한국어' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* ===== Primary Header ===== */}
      <header className="sticky top-0 z-40 bg-[#faf9f6]/90 backdrop-blur-xl border-b border-[#151412]/10">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="h-[68px] flex items-center gap-4 lg:gap-8">
            {/* Logo */}
            <Link to="/" className="font-semibold text-lg tracking-[0.38em] text-[#151412] hover:opacity-70 transition shrink-0">
              NURI
            </Link>

            <span>|</span>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-2 shrink-0">
              {dockItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-full text-[13px] font-medium transition-colors ${
                      isActive ? 'bg-[#151412] text-[#f6f4ef]' : 'text-[#4b473f] hover:bg-[#151412]/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Search Bar (Center) */}
            <div className="flex-1 max-w-xl hidden md:block">
              <div className="relative group">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#6f6a62] group-focus-within:text-[#151412]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (location.pathname !== '/shop') navigate('/shop');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && location.pathname !== '/shop') navigate('/shop');
                  }}
                  placeholder={t('Search K-beauty, fashion, pantry...', 'K-뷰티, 패션, 식재료 검색...')}
                  className="w-full pl-11 pr-24 py-2.5 text-sm bg-[#f0ede6] border border-[#151412]/10 rounded-full focus:outline-none focus:border-[#151412] focus:bg-white transition"
                />
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono-label text-[#6f6a62] bg-white border border-[#151412]/15 rounded px-1.5 py-0.5">
                  ⌘K
                </kbd>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              {/* Country Selector */}
              <div className="relative hidden sm:block">
                <select
                  aria-label="Shipping country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value as Country)}
                  className="appearance-none text-xs bg-transparent border border-[#151412]/15 rounded-full pl-3 pr-7 py-2 font-medium focus:outline-none focus:border-[#151412] cursor-pointer"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#6f6a62]" />
              </div>

              <Link
                to="/myspace"
                aria-label="Saved items"
                className="relative p-2.5 rounded-full hover:bg-[#151412]/5 transition"
              >
                <Heart className="w-4.5 h-4.5" />
                {savedProducts?.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#151412] text-[#f6f4ef] text-[9px] font-medium rounded-full flex items-center justify-center">
                    {savedProducts.length}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <button
                  onClick={signOut}
                  aria-label="Sign out"
                  title={`Signed in as ${user?.email} · Click to sign out`}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#151412] text-[#f6f4ef] text-xs font-medium hover:bg-[#2c2a26] transition"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{t('Sign Out', '로그아웃')}</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  aria-label="Sign in"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#151412]/20 hover:border-[#151412] text-xs font-medium transition"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{t('Sign In', '로그인')}</span>
                </Link>
              )}

              <Link
                to="/shop"
                aria-label="Store"
                className="relative p-2.5 rounded-full hover:bg-[#151412]/5 transition"
              >
                <ShoppingBag className="w-4.5 h-4.5" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#151412] rounded-full" />
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Menu"
                className="lg:hidden p-2.5 rounded-full hover:bg-[#151412]/5 transition"
              >
                {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          {mobileOpen && (
            <nav className="lg:hidden pb-4 pt-1 flex flex-col gap-1 border-t border-[#151412]/10 mt-1">
              {dockItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive ? 'bg-[#151412] text-[#f6f4ef]' : 'hover:bg-[#151412]/5'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          )}
        </div>
      </header>

      {/* ===== Main Content (Full Width, No Max Constraint) ===== */}
      <main className="flex-1">{children}</main>

      {/* ===== Editorial Footer ===== */}
      <footer className="mt-16 border-t border-[#151412]/10 bg-[#f0ede6]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            <div className="col-span-2 lg:col-span-1 space-y-3">
              <span className="font-semibold text-base tracking-[0.38em]">NURI</span>
              <p className="text-xs text-[#6f6a62] leading-relaxed max-w-[220px]">
                {t('Curated Korean goods, shipped worldwide via verified affiliate retailers.', '큐레이션 한국 상품, 검증된 제휴 판매처를 통해 전 세계 배송.')}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] font-mono-label uppercase tracking-wider text-[#6f6a62]">
                <MapPin className="w-3 h-3" /> {t('Ships to', '배송 국가:')} {country}
              </p>
            </div>
            {[
              { h: t('Shop', '쇼핑'), links: ['K-Beauty', 'K-Fashion', 'Pantry', 'Snacks', 'Cookware'] },
              { h: t('Company', '회사'), links: ['About', 'Editorial', 'Careers', 'Press'] },
              { h: t('Support', '지원'), links: ['Shipping', 'Returns', 'Affiliate Disclosure', 'Contact'] },
              { h: t('Legal', '법률'), links: ['Terms', 'Privacy', 'Cookies', 'Accessibility'] },
            ].map((col) => (
              <div key={col.h} className="space-y-3">
                <h4 className="font-mono-label text-[11px] uppercase tracking-[0.14em] text-[#151412]">{col.h}</h4>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="text-xs text-[#6f6a62] hover:text-[#151412] transition">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 pt-6 border-t border-[#151412]/10 flex flex-col sm:flex-row justify-between gap-3 text-[11px] font-mono-label uppercase tracking-wider text-[#6f6a62]">
            <span>© {new Date().getFullYear()} NURI Editorial Commerce | Amazon ID: nuristore-21</span>
            <span>{t('Made With Care', '정성을 담아 만들었습니다')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};