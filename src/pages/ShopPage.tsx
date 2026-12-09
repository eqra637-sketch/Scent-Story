import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import type { PerfumeCategory } from '../types';

type FilterTab = 'All' | PerfumeCategory | 'Wishlist';
type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const { route, products, wishlist, loading } = useStore();
  const initialCat: FilterTab =
    route.page === 'shop' && route.category ? route.category : 'All';

  const [activeTab, setActiveTab] = useState<FilterTab>(initialCat);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  useEffect(() => {
    if (route.page === 'shop') {
      setActiveTab(route.category || 'All');
    }
  }, [route]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.active);

    if (activeTab === 'Wishlist') {
      list = list.filter((p) => wishlist.includes(p.id));
    } else if (activeTab !== 'All') {
      list = list.filter((p) => p.category === activeTab);
    }

    const q = searchTerm.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.fragranceNotes.top.toLowerCase().includes(q) ||
          p.fragranceNotes.middle.toLowerCase().includes(q) ||
          p.fragranceNotes.base.toLowerCase().includes(q),
      );
    }

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, activeTab, searchTerm, sortMode, wishlist]);

  const tabs: Array<{ label: string; value: FilterTab }> = [
    { label: 'All Perfumes', value: 'All' },
    { label: 'Men', value: "Men's Perfumes" },
    { label: 'Women', value: "Women's Perfumes" },
    { label: 'Unisex', value: "Unisex Perfumes" },
    { label: `Wishlist (${wishlist.length})`, value: 'Wishlist' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="pb-8 border-b border-[#E6DFD6]">
        <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
          SCENT STORY Boutique
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141210] mt-2">
          {activeTab === 'All' ? 'All Signature Fragrances' : activeTab}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5A5146] max-w-2xl">
          Concentrated 50ml Eau de Parfum blends priced transparently in PKR with nationwide Cash on Delivery across Pakistan.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F0EAE1] rounded-sm">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 rounded-sm ${
                activeTab === tab.value
                  ? 'bg-[#141210] text-[#FAF8F5]'
                  : 'text-[#4A4238] hover:text-[#141210]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#73695B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, note, or category..."
              aria-label="Search perfumes"
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-[#D8CFC2] text-sm text-[#141210] focus:outline-none focus:border-[#B68D40]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#73695B] hover:text-[#141210]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <SlidersHorizontal className="w-4 h-4 text-[#73695B] absolute left-3 pointer-events-none" />
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sort fragrances"
              className="pl-9 pr-8 py-2.5 bg-white border border-[#D8CFC2] text-sm text-[#141210] focus:outline-none focus:border-[#B68D40]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 text-xs text-[#73695B] tabular-nums">
        Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'fragrance' : 'fragrances'}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="bg-white border border-[#E6DFD6] animate-pulse">
              <div className="aspect-[3/4] bg-[#ECE5DC]" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-24 bg-[#ECE5DC]" />
                <div className="h-6 w-40 bg-[#ECE5DC]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E6DFD6] p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#141210]">
            No matching fragrances found
          </h2>
          <p className="mt-2 text-sm text-[#5A5146]">
            {activeTab === 'Wishlist'
              ? 'Save your favorite fragrances using the heart icon to compare them here.'
              : 'Try adjusting your category filter or search query.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('All');
              setSearchTerm('');
            }}
            className="mt-5 px-5 py-2.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B68D40] hover:text-[#141210] transition-colors"
          >
            View All Perfumes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
