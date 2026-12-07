import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Store } from './landing/LandingPage';

// Lazy Load Secondary Routes To Keep Initial Bundle Fast Under Load
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const ReelsPage = lazy(() => import('./pages/ReelsPage').then((m) => ({ default: m.ReelsPage })));
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const MySpacePage = lazy(() => import('./pages/MySpacePage').then((m) => ({ default: m.MySpacePage })));
const CreatorDashboardPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.CreatorDashboardPage })));
const MagazinePage = lazy(() => import('./pages/MagazinePage').then((m) => ({ default: m.MagazinePage })));
const RecipesPage = lazy(() => import('./pages/RecipesPage').then((m) => ({ default: m.RecipesPage })));
const TravelPage = lazy(() => import('./pages/TravelPage').then((m) => ({ default: m.TravelPage })));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center text-xs font-mono-label uppercase tracking-[0.2em] text-[#6f6a62]">
    Loading NURI...
  </div>
);

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Store />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/*"
              element={
                <Layout>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/home" element={<Navigate to="/shop" replace />} />
                      <Route path="/reels" element={<ReelsPage />} />
                      <Route path="/recipes" element={<RecipesPage />} />
                      <Route path="/recipes/:id" element={<RecipesPage />} />
                      <Route path="/travel" element={<TravelPage />} />
                      <Route path="/shop" element={<ShopPage />} />
                      <Route path="/magazine" element={<MagazinePage />} />
                      <Route path="/myspace" element={<MySpacePage />} />
                      <Route path="/creator" element={<CreatorDashboardPage />} />
                    </Routes>
                  </Suspense>
                </Layout>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
