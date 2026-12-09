import { ArrowLeft, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/format';
import type { Product } from '../types';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { products, settings, navigate, addToCart, wishlist, toggleWishlist } = useStore();
  const [product, setProduct] = useState<Product | null>(
    () => products.find((p) => p.slug === slug || p.id === slug) || null,
  );
  const [loading, setLoading] = useState(!product);
  const [quantity, setQuantity] = useState(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setQuantity(1);
    const localMatch = products.find((p) => p.slug === slug || p.id === slug);
    if (localMatch) {
      setProduct(localMatch);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          setProduct(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, products]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 aspect-[3/4] bg-[#ECE5DC]" />
          <div className="lg:col-span-6 space-y-5">
            <div className="h-4 w-32 bg-[#ECE5DC]" />
            <div className="h-12 w-64 bg-[#ECE5DC]" />
            <div className="h-24 w-full bg-[#ECE5DC]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#141210]">Fragrance Not Found</h1>
        <p className="mt-2 text-sm text-[#5A5146]">
          This fragrance may have been archived or moved.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: 'All' })}
          className="mt-6 px-6 py-3 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider"
        >
          Return to Collection
        </button>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;
  const related = products
    .filter((p) => p.active && p.id !== product.id)
    .slice(0, 3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <button
        type="button"
        onClick={() => navigate({ page: 'shop', category: 'All' })}
        className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#5A5146] hover:text-[#141210] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Perfumes</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Gallery Left with Zoom */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setZoomActive((v) => !v)}
            className="relative aspect-[3/4] overflow-hidden bg-[#F4EFEA] border border-[#E6DFD6] cursor-zoom-in select-none"
          >
            <div
              className="w-full h-full transition-transform duration-200 ease-out"
              style={{
                transform: zoomActive ? 'scale(1.6)' : 'scale(1)',
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
            >
              <SafeImage
                src={product.imageUrl}
                alt={`${product.name} ${product.volume} Eau de Parfum`}
                fallbackTitle={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/85 backdrop-blur-sm text-[11px] font-medium text-[#141210] pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5 text-[#8C6D32]" />
              <span>{zoomActive ? 'Zoomed' : 'Hover or tap to zoom'}</span>
            </div>
          </div>
        </div>

        {/* Contiguous Purchase Module Right */}
        <div className="lg:col-span-6 space-y-7">
          <div>
            <div className="flex items-center gap-2 text-xs tracking-wider uppercase text-[#8C6D32] font-medium">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.volume}</span>
              <span aria-hidden="true">·</span>
              <span>{outOfStock ? 'Out of Stock' : `${product.stock} in Stock`}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141210] mt-2">
              {product.name}
            </h1>

            <div className="mt-4 text-2xl font-semibold text-[#141210] tabular-nums">
              {formatPKR(product.price)}
            </div>
          </div>

          <p className="text-base text-[#4A4238] leading-relaxed">{product.description}</p>

          {/* Fragrance Notes Pyramid */}
          <div className="border-t border-b border-[#E6DFD6] py-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#141210]">
              Olfactory Notes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#8C6D32] font-medium">
                  Top Notes
                </div>
                <div className="mt-1 text-sm font-medium text-[#141210]">
                  {product.fragranceNotes.top || 'Signature Citrus & Spice'}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-[#8C6D32] font-medium">
                  Middle Notes
                </div>
                <div className="mt-1 text-sm font-medium text-[#141210]">
                  {product.fragranceNotes.middle || 'Botanical & Floral Heart'}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-[#8C6D32] font-medium">
                  Base Notes
                </div>
                <div className="mt-1 text-sm font-medium text-[#141210]">
                  {product.fragranceNotes.base || 'Warm Amber & Musk'}
                </div>
              </div>
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center border border-[#D8CFC2] bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-[#141210] hover:bg-[#F4EFEA] disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={outOfStock || quantity >= Math.min(product.stock, 20)}
                  onClick={() => setQuantity((q) => Math.min(product.stock, 20, q + 1))}
                  className="p-3 text-[#141210] hover:bg-[#F4EFEA] disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product.id, quantity, true)}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] disabled:opacity-45 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{outOfStock ? 'Currently Sold Out' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`p-3.5 border transition-colors ${
                  isWishlisted
                    ? 'border-[#141210] bg-[#141210] text-[#C9A45C]'
                    : 'border-[#D8CFC2] bg-white text-[#141210] hover:border-[#141210]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                addToCart(product.id, quantity, false);
                navigate({ page: 'checkout' });
              }}
              className="w-full py-3.5 bg-[#C9A45C] text-[#141210] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#DFBE7B] disabled:opacity-45 transition-colors"
            >
              Buy Now — Express COD Checkout
            </button>
          </div>

          {/* Delivery Information */}
          <div className="bg-[#F4EFEA] border border-[#E6DFD6] p-5 space-y-3 text-sm text-[#4A4238]">
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#8C6D32] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#141210]">Nationwide Delivery: </span>
                2–4 business days across Pakistan ({formatPKR(settings?.deliveryCharges ?? 250)} flat fee; free above{' '}
                {formatPKR(settings?.freeDeliveryThreshold ?? 6000)}).
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#8C6D32] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#141210]">Seal & Exchange Guarantee: </span>
                7-day hassle-free exchange on unopened bottles or transit-damaged parcels.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E6DFD6]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
                You May Also Appreciate
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#141210] mt-1">
                Complete Your Wardrobe
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
