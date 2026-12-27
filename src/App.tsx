import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { StorefrontView } from './components/StorefrontView';
import { MethodologyView } from './components/MethodologyView';
import { UsabilityLabView } from './components/UsabilityLabView';
import { DatabaseView } from './components/DatabaseView';
import { DownloadsView } from './components/DownloadsView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase';
import { PROPOSAL_META } from './data/proposalContent';
import type {
  CartItem,
  Language,
  MetricsSummary,
  Product,
  UsabilityTask,
  UserHistory,
  ViewSection,
} from './types';

const CART_STORAGE_KEY = 'madar_hci_cart_v1';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [activeView, setActiveView] = useState<ViewSection>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [tasks, setTasks] = useState<UsabilityTask[]>([]);
  const [summary, setSummary] = useState<MetricsSummary | null>(null);
  const [history, setHistory] = useState<UserHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore invalid local storage state
    }
    return [];
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return () => unsubscribe();
  }, []);

  const loadPublicData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [productsRes, tasksRes, summaryRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/usability-tasks'),
        fetch('/api/metrics/summary'),
      ]);
      if (!productsRes.ok || !tasksRes.ok) {
        throw new Error('Failed to load catalog data from database.');
      }
      const pData = await productsRes.json();
      const tData = await tasksRes.json();
      setProducts(Array.isArray(pData.products) ? pData.products : []);
      setTasks(Array.isArray(tData.tasks) ? tData.tasks : []);
      if (summaryRes.ok) {
        setSummary(await summaryRes.json());
      }
    } catch {
      setError(
        lang === 'ar'
          ? 'تعذّر تحميل بيانات المتجر من قاعدة البيانات حالياً.'
          : 'Unable to load store data right now.',
      );
    } finally {
      setLoading(false);
    }
  }, [lang]);

  const loadUserHistory = useCallback(async () => {
    if (!auth.currentUser) {
      setHistory(null);
      return;
    }
    try {
      const res = await authFetch('/api/my-data');
      if (res.ok) {
        setHistory(await res.json());
      }
    } catch {
      // Keep UI functional if optional history load fails
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    if (user) {
      void loadUserHistory();
    } else {
      setHistory(null);
    }
  }, [user, loadUserHistory]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch {
      // User may close popup without completing sign-in
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setHistory(null);
    } catch {
      // Ignore sign-out errors gracefully
    }
  };

  const handleAddToCart = (product: Product, variant: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(product.stock, next[idx].quantity + quantity),
        };
        return next;
      }
      return [...prev, { product, variant, quantity }];
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (productId: number, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: number, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.variant === variant),
      ),
    );
  };

  const handleClearCart = () => setCart([]);

  const handleRefreshAfterSave = () => {
    void loadPublicData();
    void loadUserHistory();
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAr = lang === 'ar';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413]">
      <Header
        lang={lang}
        activeView={activeView}
        onNavigate={setActiveView}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'store' && (
          <StorefrontView
            lang={lang}
            products={products}
            loading={loading}
            error={error}
            user={user}
            onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onRetry={loadPublicData}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={(product, variant) => handleAddToCart(product, variant, 1)}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'methodology' && <MethodologyView lang={lang} />}

        {activeView === 'usability' && (
          <UsabilityLabView
            lang={lang}
            tasks={tasks}
            summary={summary}
            history={history}
            user={user}
            onSignIn={handleSignIn}
            onDataUpdated={handleRefreshAfterSave}
          />
        )}

        {activeView === 'database' && (
          <DatabaseView
            lang={lang}
            products={products}
            tasks={tasks}
            summary={summary}
          />
        )}

        {activeView === 'downloads' && <DownloadsView lang={lang} />}
      </main>

      <footer className="border-t border-[#E3E3DC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-5 md:px-8 py-6 text-xs text-[#5F5F59]">
          <p>
            {isAr
              ? `مدار — تصميم نظام واجهة إنسانية للتجارة الإلكترونية · إشراف ${PROPOSAL_META.supervisor} · ${PROPOSAL_META.date}`
              : `Madar — User-Centered Human Interface for E-commerce · ${PROPOSAL_META.supervisor} · ${PROPOSAL_META.date}`}
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveView('downloads');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="cursor-pointer hover:text-[#141413] whitespace-nowrap"
            >
              {isAr ? 'التنزيلات' : 'Downloads'}
            </button>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              className="cursor-pointer hover:text-[#141413] whitespace-nowrap"
            >
              {isAr ? 'English' : 'العربية'}
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        lang={lang}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        lang={lang}
        items={cart}
        user={user}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onSignIn={handleSignIn}
        onOrderSaved={handleRefreshAfterSave}
      />
    </div>
  );
}
