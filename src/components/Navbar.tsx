import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { PerfumeCategory } from '../types';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const {
    route,
    navigate,
    settings,
    cartCount,
    setCartOpen,
    setSearchOpen,
    wishlist,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const navItems: Array<{ label: string; active: boolean; onClick: () => void }> = [
    {
      label: 'Home',
      active: route.page === 'home',
      onClick: () => navigate({ page: 'home' }),
    },
    {
      label: 'Shop All',
      active: route.page === 'shop' && (!route.category || route.category === 'All'),
      onClick: () => navigate({ page: 'shop', category: 'All' }),
    },
    {
      label: 'Men',
      active: route.page === 'shop' && route.category === "Men's Perfumes",
      onClick: () => navigate({ page: 'shop', category: "Men's Perfumes" as PerfumeCategory }),
    },
    {
      label: 'Women',
      active: route.page === 'shop' && route.category === "Women's Perfumes",
      onClick: () => navigate({ page: 'shop', category: "Women's Perfumes" as PerfumeCategory }),
    },
    {
      label: 'Unisex',
      active: route.page === 'shop' && route.category === "Unisex Perfumes",
      onClick: () => navigate({ page: 'shop', category: "Unisex Perfumes" as PerfumeCategory }),
    },
    {
      label: 'About Us',
      active: route.page === 'about',
      onClick: () => navigate({ page: 'about' }),
    },
    {
      label: 'Contact',
      active: route.page === 'contact',
      onClick: () => navigate({ page: 'contact' }),
    },
  ];

  const handleMobileNav = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <>
      {!announcementDismissed && (
        <div className="bg-[#141210] text-[#FAF8F5] text-xs tracking-wide px-4 py-2 relative flex items-center justify-center">
          <p className="text-center truncate pr-6 font-normal text-[#EAE3D5]">
            {settings?.announcementText ||
              'Discover Your Signature Scent | Nationwide Delivery Across Pakistan'}
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#B7AA96] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6DFD6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden p-2 -ml-2 text-[#141210] hover:text-[#B68D40] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40] rounded-sm"
            >
              <BrandLogo tone="dark" size="md" />
            </button>
          </div>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A4238]"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  item.active
                    ? 'text-[#141210] font-semibold'
                    : 'text-[#5A5146] hover:text-[#141210]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B68D40] transition-transform duration-200 origin-left ${
                    item.active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search perfumes"
              className="p-2.5 text-[#141210] hover:text-[#B68D40] transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
            >
              <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'shop', category: 'All' })}
              aria-label={`Wishlist (${wishlist.length} saved)`}
              title={`Saved fragrances (${wishlist.length})`}
              className="relative p-2.5 text-[#141210] hover:text-[#B68D40] transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
            >
              <Heart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B68D40]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-2 px-3 py-2 bg-[#141210] text-[#FAF8F5] hover:bg-[#2A2622] transition-colors rounded-sm text-xs font-medium tracking-wide whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
            >
              <ShoppingBag className="w-4 h-4 text-[#C9A45C]" />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums font-semibold text-[#C9A45C]">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E6DFD6] bg-[#FAF8F5] px-4 py-4">
            <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-[#ECE5DC]">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleMobileNav(item.onClick)}
                  className={`py-3 text-left text-sm flex items-center justify-between ${
                    item.active ? 'text-[#141210] font-semibold' : 'text-[#4A4238]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.active && <span className="text-xs text-[#B68D40]">Selected</span>}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleMobileNav(() => navigate({ page: 'admin' }))}
                className="py-3 text-left text-sm text-[#73695B]"
              >
                Admin Portal
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
