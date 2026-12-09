import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/format';
import { SafeImage } from './SafeImage';

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, navigate } = useStore();
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = products.filter((p) => p.active);
    if (!q) return active.slice(0, 4);
    return active.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fragranceNotes.top.toLowerCase().includes(q) ||
        p.fragranceNotes.middle.toLowerCase().includes(q) ||
        p.fragranceNotes.base.toLowerCase().includes(q),
    );
  }, [query, products]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search SCENT STORY"
    >
      <div className="w-full max-w-2xl bg-[#FAF8F5] border border-[#E6DFD6] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E6DFD6] bg-white">
          <Search className="w-5 h-5 text-[#8C6D32]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search perfumes by name, note (e.g. Bergamot, Rose), or category..."
            className="flex-1 text-sm text-[#141210] bg-transparent focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 text-[#5A5146] hover:text-[#141210]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[#ECE5DC]">
          {matches.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5A5146]">
              No fragrances match “{query}”. Try searching by category or note.
            </div>
          ) : (
            matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                  navigate({ page: 'product', slug: p.slug });
                }}
                className="w-full px-5 py-3.5 flex items-center gap-4 hover:bg-[#F4EFEA] transition-colors text-left"
              >
                <div className="w-12 h-16 bg-[#ECE5DC] shrink-0 overflow-hidden">
                  <SafeImage src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-[#8C6D32]">
                    {p.category} · {p.volume}
                  </div>
                  <div className="font-display text-lg font-semibold text-[#141210]">{p.name}</div>
                  <div className="text-xs text-[#73695B] truncate">
                    {p.fragranceNotes.top} · {p.fragranceNotes.middle}
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#141210] tabular-nums whitespace-nowrap">
                  {formatPKR(p.price)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
