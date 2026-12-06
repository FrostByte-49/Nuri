import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { apiGet, apiPost } from '../lib/api';

export type Lang = 'en' | 'ko';
export type Country = 'US' | 'CA' | 'GB' | 'IN' | 'KR';

interface SavedList {
  id: string;
  name: string;
  items: { recipeId: string; servings: number; title: string }[];
  createdAt: string;
}

interface AppContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (en: string, ko?: string | null) => string;
  country: Country;
  setCountry: (c: Country) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  savedReels: string[];
  toggleSaveReel: (id: string) => void;
  savedRecipes: string[];
  toggleSaveRecipe: (id: string) => void;
  savedProducts: string[];
  toggleSaveProduct: (id: string) => void;
  savedLists: SavedList[];
  saveShoppingList: (name: string, items: { recipeId: string; servings: number; title: string }[]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('nuri_lang') as Lang) || 'en');
  const [country, setCountryState] = useState<Country>(() => (localStorage.getItem('nuri_country') as Country) || 'US');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedReels, setSavedReels] = useState<string[]>(() => {
    localStorage.removeItem('nuri_saved_reels');
    return [];
  });
  const [savedRecipes, setSavedRecipes] = useState<string[]>(() => JSON.parse(localStorage.getItem('nuri_saved_recipes') || '[]'));
  const [savedProducts, setSavedProducts] = useState<string[]>(() => JSON.parse(localStorage.getItem('nuri_saved_products') || '[]'));
  const [savedLists, setSavedLists] = useState<SavedList[]>(() => JSON.parse(localStorage.getItem('nuri_saved_lists') || '[]'));

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  useEffect(() => {
    const uid = user?.id || 'guest';
    setSavedReels(JSON.parse(localStorage.getItem(`nuri_saved_reels_${uid}`) || '[]'));
    setSavedProducts(JSON.parse(localStorage.getItem(`nuri_saved_products_${uid}`) || '[]'));
    if (user?.id) {
      apiGet<{ productIds: string[]; reelIds: string[] }>(`/api/saved/${user.id}`, true)
        .then((res) => {
          if (Array.isArray(res.productIds)) setSavedProducts(res.productIds);
          if (Array.isArray(res.reelIds)) setSavedReels(res.reelIds);
        })
        .catch(() => {
          // Keep LocalStorage Fallback If Backend Is Unreachable
        });
    }
  }, [user?.id]);

  useEffect(() => localStorage.setItem('nuri_lang', lang), [lang]);
  useEffect(() => localStorage.setItem('nuri_country', country), [country]);
  useEffect(() => localStorage.setItem(`nuri_saved_reels_${user?.id || 'guest'}`, JSON.stringify(savedReels)), [savedReels, user?.id]);
  useEffect(() => localStorage.setItem('nuri_saved_recipes', JSON.stringify(savedRecipes)), [savedRecipes]);
  useEffect(() => localStorage.setItem(`nuri_saved_products_${user?.id || 'guest'}`, JSON.stringify(savedProducts)), [savedProducts, user?.id]);
  useEffect(() => localStorage.setItem('nuri_saved_lists', JSON.stringify(savedLists)), [savedLists]);

  const setLang = (l: Lang) => setLangState(l);
  const setCountry = (c: Country) => setCountryState(c);
  const t = (en: string, ko?: string | null) => (lang === 'ko' && ko ? ko : en);

  const toggleItem = (setter: React.Dispatch<React.SetStateAction<string[]>>, id: string) => {
    setter((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSaveProduct = (id: string) => {
    toggleItem(setSavedProducts, id);
    if (user?.id) {
      apiPost('/api/saved/products/toggle', { userId: user.id, productId: id }).catch(console.error);
    }
  };

  const toggleSaveReel = (id: string) => {
    toggleItem(setSavedReels, id);
    if (user?.id) {
      apiPost('/api/saved/reels/toggle', { userId: user.id, videoId: id }).catch(console.error);
    }
  };

  const saveShoppingList = (name: string, items: { recipeId: string; servings: number; title: string }[]) => {
    const newList: SavedList = {
      id: Date.now().toString(),
      name,
      items,
      createdAt: new Date().toISOString(),
    };
    setSavedLists((prev) => [newList, ...prev]);
  };

  const isAdmin =
    user?.id === '9c98c3bc-d465-4d54-ae7c-91b95e8265fc' ||
    user?.email?.toLowerCase() === 'shadowfrost114@gmail.com';

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin,
        signOut,
        lang,
        setLang,
        t,
        country,
        setCountry,
        searchQuery,
        setSearchQuery,
        savedReels,
        toggleSaveReel,
        savedRecipes,
        toggleSaveRecipe: (id) => toggleItem(setSavedRecipes, id),
        savedProducts,
        toggleSaveProduct,
        savedLists,
        saveShoppingList,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
