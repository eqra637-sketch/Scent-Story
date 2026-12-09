import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppRoute, CartItem, PerfumeCategory, Product, Review, SiteSettings } from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  products: Product[];
  settings: SiteSettings | null;
  reviews: Review[];
  loading: boolean;
  error: string | null;
  refreshStorefront: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  toasts: ToastMessage[];
  notify: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const CART_STORAGE_KEY = 'scent_story_cart_v1';
const WISHLIST_STORAGE_KEY = 'scent_story_wishlist_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function parseRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/') return { page: 'home' };
  if (raw === '/shop') return { page: 'shop', category: 'All' };
  if (raw === '/shop/men') return { page: 'shop', category: "Men's Perfumes" };
  if (raw === '/shop/women') return { page: 'shop', category: "Women's Perfumes" };
  if (raw === '/shop/unisex') return { page: 'shop', category: "Unisex Perfumes" };
  if (raw.startsWith('/product/')) {
    return { page: 'product', slug: decodeURIComponent(raw.slice('/product/'.length)) };
  }
  if (raw === '/about') return { page: 'about' };
  if (raw === '/contact') return { page: 'contact' };
  if (raw === '/checkout') return { page: 'checkout' };
  if (raw.startsWith('/order/')) {
    return { page: 'order-confirmation', orderId: decodeURIComponent(raw.slice('/order/'.length)) };
  }
  if (raw === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop':
      if (route.category === "Men's Perfumes") return '#/shop/men';
      if (route.category === "Women's Perfumes") return '#/shop/women';
      if (route.category === "Unisex Perfumes") return '#/shop/unisex';
      return '#/shop';
    case 'product':
      return `#/product/${encodeURIComponent(route.slug)}`;
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'checkout':
      return '#/checkout';
    case 'order-confirmation':
      return `#/order/${encodeURIComponent(route.orderId)}`;
    case 'admin':
      return '#/admin';
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter((i) => typeof i?.productId === 'string' && Number(i?.quantity) > 0)
        : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const navigate = useCallback((next: AppRoute) => {
    const hash = routeToHash(next);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshStorefront = useCallback(async () => {
    try {
      setError(null);
      const [prodRes, setRes, revRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/settings'),
        fetch('/api/reviews'),
      ]);
      if (!prodRes.ok || !setRes.ok) {
        throw new Error('Failed to load storefront data.');
      }
      const [prodData, setData, revData] = await Promise.all([
        prodRes.json(),
        setRes.json(),
        revRes.ok ? revRes.json() : Promise.resolve([]),
      ]);
      setProducts(Array.isArray(prodData) ? prodData : []);
      setSettings(setData);
      setReviews(Array.isArray(revData) ? revData : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to SCENT STORY server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  // Keep cart synced with valid active product inventory
  useEffect(() => {
    if (loading || products.length === 0) return;
    setCart((prev) =>
      prev
        .map((item) => {
          const prod = products.find((p) => p.id === item.productId && p.active);
          if (!prod || prod.stock <= 0) return null;
          return { productId: item.productId, quantity: Math.min(item.quantity, prod.stock, 20) };
        })
        .filter((x): x is CartItem => x !== null),
    );
  }, [loading, products]);

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === productId && p.active);
      if (!product) {
        notify('error', 'This fragrance is currently unavailable.');
        return;
      }
      if (product.stock <= 0) {
        notify('error', `${product.name} is temporarily out of stock.`);
        return;
      }

      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        const desiredQty = (existing?.quantity ?? 0) + quantity;
        if (desiredQty > product.stock) {
          notify('error', `Only ${product.stock} bottle(s) of ${product.name} available.`);
          return prev;
        }
        const capped = Math.min(desiredQty, 20);
        if (existing) {
          return prev.map((i) => (i.productId === productId ? { ...i, quantity: capped } : i));
        }
        return [...prev, { productId, quantity: capped }];
      });

      notify('success', `${product.name} added to your bag.`);
      if (openDrawer) setCartOpen(true);
    },
    [products, notify],
  );

  const updateCartQty = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      const product = products.find((p) => p.id === productId);
      if (product && quantity > product.stock) {
        notify('error', `Only ${product.stock} bottle(s) of ${product.name} in stock.`);
        return;
      }
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(quantity, 20) } : i)),
      );
    },
    [products, notify],
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const prod = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          notify('info', `${prod?.name || 'Fragrance'} removed from wishlist.`);
          return prev.filter((id) => id !== productId);
        }
        notify('success', `${prod?.name || 'Fragrance'} saved to wishlist.`);
        return [...prev, productId];
      });
    },
    [products, notify],
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return sum + (prod ? prod.price * item.quantity : 0);
      }, 0),
    [cart, products],
  );

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        products,
        settings,
        reviews,
        loading,
        error,
        refreshStorefront,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function categoryLabelShort(cat: PerfumeCategory): string {
  if (cat === "Men's Perfumes") return 'Men';
  if (cat === "Women's Perfumes") return 'Women';
  return 'Unisex';
}
