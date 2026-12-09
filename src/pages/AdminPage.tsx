import {
  Check,
  Edit3,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/format';
import type {
  ContactMessage,
  Order,
  OrderStatus,
  PerfumeCategory,
  Product,
  SiteSettings,
} from '../types';

type AdminTab = 'overview' | 'products' | 'orders' | 'content';

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  pendingOrders: number;
  completedOrders: number;
  totalCustomers: number;
  totalSubscribers: number;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const CATEGORIES: PerfumeCategory[] = [
  "Men's Perfumes",
  "Women's Perfumes",
  "Unisex Perfumes",
];

export function AdminPage() {
  const { notify, refreshStorefront } = useStore();

  // Bearer token kept strictly in React memory (never persisted in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<{ email: string; name: string } | null>(null);
  const [authMode, setAuthMode] = useState<'loading' | 'bootstrap' | 'login'>('loading');

  const [emailInput, setEmailInput] = useState('admin@scentstory.pk');
  const [nameInput, setNameInput] = useState('SCENT STORY Admin');
  const [passwordInput, setPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderFromDate, setOrderFromDate] = useState('');
  const [orderToDate, setOrderToDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Product modal state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((data) => {
        setAuthMode(data.mode === 'bootstrap' ? 'bootstrap' : 'login');
      })
      .catch(() => setAuthMode('login'));
  }, []);

  const authHeaders = useCallback(
    (extra: Record<string, string> = {}) => ({
      ...extra,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token],
  );

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    try {
      const [dashRes, prodRes, ordRes, setRes, msgRes] = await Promise.all([
        fetch('/api/admin/dashboard', { headers: authHeaders() }),
        fetch('/api/admin/products', { headers: authHeaders() }),
        fetch('/api/admin/orders', { headers: authHeaders() }),
        fetch('/api/settings'),
        fetch('/api/admin/messages', { headers: authHeaders() }),
      ]);
      if (dashRes.status === 401) {
        setToken(null);
        setAdminUser(null);
        notify('error', 'Admin session expired. Please sign in again.');
        return;
      }
      const [dashData, prodData, ordData, setData, msgData] = await Promise.all([
        dashRes.json(),
        prodRes.json(),
        ordRes.json(),
        setRes.json(),
        msgRes.ok ? msgRes.json() : Promise.resolve([]),
      ]);
      setStats(dashData.stats);
      setRecentOrders(dashData.recentOrders || []);
      setAllProducts(Array.isArray(prodData) ? prodData : []);
      setOrders(Array.isArray(ordData) ? ordData : []);
      setSettingsForm(setData);
      setMessages(Array.isArray(msgData) ? msgData : []);
    } catch {
      notify('error', 'Failed to load admin console data.');
    }
  }, [token, authHeaders, notify]);

  useEffect(() => {
    if (token) {
      loadAdminData();
    }
  }, [token, loadAdminData]);

  const fetchFilteredOrders = async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (orderSearch.trim()) params.set('search', orderSearch.trim());
    if (orderStatusFilter !== 'All') params.set('status', orderStatusFilter);
    if (orderFromDate) params.set('from', orderFromDate);
    if (orderToDate) params.set('to', orderToDate);
    const res = await fetch(`/api/admin/orders?${params.toString()}`, { headers: authHeaders() });
    if (res.ok) {
      setOrders(await res.json());
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput,
          name: nameInput,
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed.');
      setToken(data.token);
      setAdminUser(data.user);
      setPasswordInput('');
      setAuthMode('login');
      notify('success', 'Administrator account created and signed in.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to create admin account.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput,
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign-in failed.');
      setToken(data.token);
      setAdminUser(data.user);
      setPasswordInput('');
      notify('success', 'Signed in to SCENT STORY Admin Console.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleImageUpload = async (file: File, onUrl: (url: string) => void) => {
    if (file.size > 3 * 1024 * 1024) {
      notify('error', 'Please select an image smaller than 3MB.');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      onUrl(data.url);
      notify('success', 'Image uploaded successfully.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const openNewProductModal = () => {
    setIsNewProduct(true);
    setEditingProduct({
      name: '',
      category: "Unisex Perfumes",
      description: '',
      price: 3500,
      volume: '50ml',
      fragranceNotes: { top: '', middle: '', base: '' },
      imageUrl: '/src/assets/images/perfume_noir_veil_1796847596966.jpg',
      stock: 25,
      featured: false,
      active: true,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const endpoint = isNewProduct
        ? '/api/admin/products'
        : `/api/admin/products/${editingProduct.id}`;
      const method = isNewProduct ? 'POST' : 'PUT';
      const res = await fetch(endpoint, {
        method,
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(editingProduct),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product.');
      notify('success', isNewProduct ? 'New perfume added.' : 'Perfume updated.');
      setEditingProduct(null);
      await Promise.all([loadAdminData(), refreshStorefront()]);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save perfume.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed.');
      notify('info', `${product.name} deleted.`);
      await Promise.all([loadAdminData(), refreshStorefront()]);
    } catch {
      notify('error', 'Could not delete perfume.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, orderStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ orderStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');
      notify('success', `Order ${orderId} marked as ${orderStatus}.`);
      if (selectedOrder?.orderId === orderId) {
        setSelectedOrder(data as Order);
      }
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update order status.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update settings.');
      setSettingsForm(data);
      await refreshStorefront();
      notify('success', 'Storefront content and delivery settings published.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#E6DFD6] p-8 space-y-6">
          <div className="text-center">
            <Lock className="w-8 h-8 text-[#B68D40] mx-auto mb-3" />
            <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
              SCENT STORY Operations
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#141210] mt-1">
              {authMode === 'bootstrap' ? 'Claim Admin Account' : 'Administrator Sign-In'}
            </h1>
            <p className="mt-2 text-xs text-[#5A5146]">
              {authMode === 'bootstrap'
                ? 'First-run setup: create your protected administrator password to unlock product, order, and storefront management.'
                : 'Sign in to manage perfumes, inventory, Pakistan orders, and website content.'}
            </p>
          </div>

          {authMode === 'loading' ? (
            <div className="h-32 animate-pulse bg-[#F4EFEA]" />
          ) : (
            <form
              onSubmit={authMode === 'bootstrap' ? handleBootstrap : handleLogin}
              className="space-y-4"
            >
              {authMode === 'bootstrap' && (
                <div>
                  <label className="block text-xs font-medium text-[#4A4238] mb-1">
                    Administrator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  {authMode === 'bootstrap' ? 'Choose Password (min 8 characters)' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  minLength={authMode === 'bootstrap' ? 8 : 1}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] transition-colors disabled:opacity-50"
              >
                {authSubmitting
                  ? 'Authenticating...'
                  : authMode === 'bootstrap'
                    ? 'Create Admin & Enter Dashboard'
                    : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD6]">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
            Admin Console · {adminUser?.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-1">
            SCENT STORY Management
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setToken(null);
            setAdminUser(null);
            notify('info', 'Signed out of Admin Console.');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#D8CFC2] text-xs font-medium text-[#4A4238] hover:border-[#141210] hover:text-[#141210] self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E6DFD6] pb-3">
        {[
          { id: 'overview' as AdminTab, label: 'Overview', icon: LayoutDashboard },
          { id: 'products' as AdminTab, label: `Products (${allProducts.length})`, icon: Package },
          { id: 'orders' as AdminTab, label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'content' as AdminTab, label: 'Website Content', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#141210] text-[#FAF8F5]'
                  : 'bg-[#F4EFEA] text-[#4A4238] hover:text-[#141210]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Revenue', value: formatPKR(stats?.totalRevenue ?? 0) },
              { label: 'Total Orders', value: String(stats?.totalOrders ?? 0) },
              { label: 'Pending Orders', value: String(stats?.pendingOrders ?? 0) },
              { label: 'Completed Orders', value: String(stats?.completedOrders ?? 0) },
              { label: 'Catalog Perfumes', value: String(stats?.totalProducts ?? 0) },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#E6DFD6] p-5">
                <div className="text-xs text-[#73695B] uppercase tracking-wider">{kpi.label}</div>
                <div className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#141210] tabular-nums">
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white border border-[#E6DFD6] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl font-semibold text-[#141210]">
                  Recent Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#8C6D32] hover:text-[#141210]"
                >
                  Manage All →
                </button>
              </div>
              {recentOrders.length === 0 ? (
                <p className="text-sm text-[#5A5146] py-6">
                  No customer orders placed yet. Orders submitted at checkout will appear here immediately.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-[#E6DFD6] text-xs uppercase text-[#73695B]">
                      <tr>
                        <th className="py-2.5 pr-4">Order ID</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">City</th>
                        <th className="py-2.5 pr-4">Total</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EAE1]">
                      {recentOrders.map((ord) => (
                        <tr key={ord.orderId}>
                          <td className="py-3 pr-4 font-medium tabular-nums">{ord.orderId}</td>
                          <td className="py-3 pr-4">{ord.customerName}</td>
                          <td className="py-3 pr-4 text-[#5A5146]">{ord.city}</td>
                          <td className="py-3 pr-4 font-semibold tabular-nums">
                            {formatPKR(ord.total)}
                          </td>
                          <td className="py-3">{ord.orderStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E6DFD6] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#141210]">
                Audience & Inquiries
              </h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-[#FAF8F5] border border-[#E6DFD6]">
                  <div className="text-xs text-[#73695B]">Customers</div>
                  <div className="text-xl font-semibold tabular-nums mt-1">
                    {stats?.totalCustomers ?? 0}
                  </div>
                </div>
                <div className="p-3 bg-[#FAF8F5] border border-[#E6DFD6]">
                  <div className="text-xs text-[#73695B]">Subscribers</div>
                  <div className="text-xl font-semibold tabular-nums mt-1">
                    {stats?.totalSubscribers ?? 0}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <div className="text-xs uppercase tracking-wider text-[#73695B] mb-2">
                  Latest Contact Inquiries ({messages.length})
                </div>
                {messages.length === 0 ? (
                  <p className="text-xs text-[#5A5146]">No contact messages yet.</p>
                ) : (
                  <ul className="space-y-2.5 max-h-52 overflow-y-auto">
                    {messages.slice(0, 5).map((m) => (
                      <li key={m.id} className="p-3 bg-[#FAF8F5] border border-[#E6DFD6] text-xs">
                        <div className="font-semibold text-[#141210]">
                          {m.name} · {m.phone}
                        </div>
                        <div className="text-[#8C6D32] mt-0.5">{m.subject}</div>
                        <p className="text-[#5A5146] mt-1 line-clamp-2">{m.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCT MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#5A5146]">
              Edit perfume names, prices, bottle volumes, fragrance notes, stock, and upload new imagery.
            </p>
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B68D40] hover:text-[#141210] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Perfume</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {allProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-[#E6DFD6] flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[3/4] bg-[#F4EFEA] overflow-hidden relative">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-xs text-[#73695B]">
                      {product.category} · {product.volume} ·{' '}
                      <span className={product.active ? 'text-[#2D6A4F]' : 'text-[#9E3B33]'}>
                        {product.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141210]">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between text-sm pt-1">
                      <span className="font-semibold tabular-nums">{formatPKR(product.price)}</span>
                      <span className="text-xs text-[#5A5146] tabular-nums">
                        Stock: {product.stock}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewProduct(false);
                      setEditingProduct({ ...product });
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 border border-[#D8CFC2] text-xs font-medium hover:border-[#141210]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product)}
                    aria-label={`Delete ${product.name}`}
                    className="p-2 border border-[#D8CFC2] text-[#9E3B33] hover:bg-[#9E3B33] hover:text-white transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E6DFD6] p-4 flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] uppercase text-[#73695B] mb-1">
                Search Orders
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#73695B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Order ID, name, phone, city..."
                  className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#73695B] mb-1">Status</label>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#73695B] mb-1">From Date</label>
              <input
                type="date"
                value={orderFromDate}
                onChange={(e) => setOrderFromDate(e.target.value)}
                className="px-3 py-2 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#73695B] mb-1">To Date</label>
              <input
                type="date"
                value={orderToDate}
                onChange={(e) => setOrderToDate(e.target.value)}
                className="px-3 py-2 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>
            <button
              type="button"
              onClick={fetchFilteredOrders}
              className="px-5 py-2 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider"
            >
              Filter
            </button>
          </div>

          <div className="bg-white border border-[#E6DFD6] overflow-x-auto">
            {orders.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5A5146]">
                No orders match the current filters.
              </div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="border-b border-[#E6DFD6] bg-[#FAF8F5] text-xs uppercase text-[#73695B]">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE5DC]">
                  {orders.map((ord) => (
                    <tr key={ord.orderId} className="hover:bg-[#FAF8F5]">
                      <td className="py-3 px-4 font-semibold tabular-nums">{ord.orderId}</td>
                      <td className="py-3 px-4 text-xs text-[#5A5146] tabular-nums">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#141210]">{ord.customerName}</div>
                        <div className="text-xs text-[#73695B] tabular-nums">{ord.phone}</div>
                      </td>
                      <td className="py-3 px-4 text-[#5A5146]">{ord.city}</td>
                      <td className="py-3 px-4 font-semibold tabular-nums">
                        {formatPKR(ord.total)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            handleUpdateOrderStatus(ord.orderId, e.target.value as OrderStatus)
                          }
                          aria-label={`Update status for ${ord.orderId}`}
                          className="px-2.5 py-1.5 border border-[#D8CFC2] bg-white text-xs font-medium"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="text-xs font-semibold text-[#8C6D32] hover:text-[#141210]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: WEBSITE CONTENT MANAGEMENT */}
      {activeTab === 'content' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#E6DFD6] p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Homepage Main Heading
              </label>
              <input
                type="text"
                value={settingsForm.heroHeading}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroHeading: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Brand Tagline
              </label>
              <input
                type="text"
                value={settingsForm.tagline}
                onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Homepage Hero Description
              </label>
              <textarea
                rows={2}
                value={settingsForm.heroSubheading}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroSubheading: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Promotional Announcement Bar
              </label>
              <input
                type="text"
                value={settingsForm.announcementText}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Hero Banner Image URL or Upload
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={settingsForm.heroBannerUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroBannerUrl: e.target.value })
                  }
                  className="flex-1 px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
                />
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#141210] text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-[#141210] hover:text-white transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Banner'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageUpload(f, (url) =>
                          setSettingsForm((prev) => (prev ? { ...prev, heroBannerUrl: url } : prev)),
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Contact Number
              </label>
              <input
                type="text"
                value={settingsForm.contactNumber}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, contactNumber: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                WhatsApp Number (International e.g. 923366222922)
              </label>
              <input
                type="text"
                value={settingsForm.whatsappNumber}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Delivery Charges (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={settingsForm.deliveryCharges}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, deliveryCharges: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Free Delivery Threshold (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={settingsForm.freeDeliveryThreshold}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    freeDeliveryThreshold: Number(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm tabular-nums"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                About Section Heading
              </label>
              <input
                type="text"
                value={settingsForm.aboutHeading}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, aboutHeading: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                About Section Description
              </label>
              <textarea
                rows={3}
                value={settingsForm.aboutDescription}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, aboutDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div className="md:col-span-2 border-t border-[#E6DFD6] pt-5 space-y-3">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#141210] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.bankTransferEnabled}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, bankTransferEnabled: e.target.checked })
                  }
                  className="accent-[#141210]"
                />
                <span>Enable Bank Transfer Option at Checkout</span>
              </label>

              {settingsForm.bankTransferEnabled && (
                <textarea
                  rows={2}
                  value={settingsForm.bankTransferDetails}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, bankTransferDetails: e.target.value })
                  }
                  placeholder="Enter Bank Name, Account Title, Account Number / IBAN..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Instagram URL
              </label>
              <input
                type="url"
                value={settingsForm.instagramUrl}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Facebook URL
              </label>
              <input
                type="url"
                value={settingsForm.facebookUrl}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] transition-colors disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{savingSettings ? 'Publishing...' : 'Publish Storefront Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Product Add/Edit Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-2xl bg-[#FAF8F5] border border-[#E6DFD6] p-6 sm:p-8 space-y-5 my-8"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DFD6]">
              <h2 className="font-display text-2xl font-semibold text-[#141210]">
                {isNewProduct ? 'Add New Perfume' : `Edit ${editingProduct.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 text-[#5A5146] hover:text-[#141210]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Perfume Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">Category *</label>
                <select
                  value={editingProduct.category || "Men's Perfumes"}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as PerfumeCategory,
                    })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Price (PKR) *
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  value={editingProduct.price ?? 3500}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Bottle Volume *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.volume || '50ml'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, volume: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editingProduct.stock ?? 0}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Top Notes
                </label>
                <input
                  type="text"
                  value={editingProduct.fragranceNotes?.top || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      fragranceNotes: {
                        top: e.target.value,
                        middle: editingProduct.fragranceNotes?.middle || '',
                        base: editingProduct.fragranceNotes?.base || '',
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Middle Notes
                </label>
                <input
                  type="text"
                  value={editingProduct.fragranceNotes?.middle || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      fragranceNotes: {
                        top: editingProduct.fragranceNotes?.top || '',
                        middle: e.target.value,
                        base: editingProduct.fragranceNotes?.base || '',
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Base Notes
                </label>
                <input
                  type="text"
                  value={editingProduct.fragranceNotes?.base || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      fragranceNotes: {
                        top: editingProduct.fragranceNotes?.top || '',
                        middle: editingProduct.fragranceNotes?.middle || '',
                        base: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Product Image URL or Upload *
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    value={editingProduct.imageUrl || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                    }
                    className="flex-1 px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-[#141210] text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-[#141210] hover:text-white transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) =>
                            setEditingProduct((prev) => (prev ? { ...prev, imageUrl: url } : prev)),
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4238] mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#D8CFC2] text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.featured)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                    className="accent-[#141210]"
                  />
                  <span>Featured on Homepage</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.active !== false}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, active: e.target.checked })
                    }
                    className="accent-[#141210]"
                  />
                  <span>Active in Storefront</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-5 py-2.5 border border-[#D8CFC2] text-xs font-medium uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="px-6 py-2.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B68D40] hover:text-[#141210]"
              >
                {savingProduct ? 'Saving...' : 'Save Perfume'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#FAF8F5] border border-[#E6DFD6] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DFD6]">
              <h2 className="font-display text-2xl font-semibold text-[#141210]">
                Order {selectedOrder.orderId}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-[#5A5146] hover:text-[#141210]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm space-y-1.5">
              <div>
                <strong className="text-[#141210]">Customer:</strong> {selectedOrder.customerName}
              </div>
              <div>
                <strong className="text-[#141210]">Phone:</strong>{' '}
                <span className="tabular-nums">{selectedOrder.phone}</span>
              </div>
              <div>
                <strong className="text-[#141210]">Address:</strong> {selectedOrder.address},{' '}
                {selectedOrder.city}
              </div>
              {selectedOrder.notes && (
                <div>
                  <strong className="text-[#141210]">Instructions:</strong> {selectedOrder.notes}
                </div>
              )}
              <div>
                <strong className="text-[#141210]">Payment:</strong> {selectedOrder.paymentMethod}
              </div>
            </div>

            <ul className="divide-y divide-[#E6DFD6] border-t border-b border-[#E6DFD6]">
              {selectedOrder.items.map((item) => (
                <li key={item.productId} className="py-2.5 flex justify-between text-sm">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex justify-between font-semibold text-base">
              <span>Grand Total (incl. {formatPKR(selectedOrder.deliveryCharges)} shipping)</span>
              <span className="tabular-nums">{formatPKR(selectedOrder.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
