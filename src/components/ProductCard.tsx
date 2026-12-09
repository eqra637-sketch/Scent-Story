import { Heart, ShoppingBag } from 'lucide-react';
import { categoryLabelShort, useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/format';
import type { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#E6DFD6] hover:border-[#C9A45C]/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-16px_rgba(20,18,16,0.16)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F4EFEA]">
        <button
          type="button"
          onClick={() => navigate({ page: 'product', slug: product.slug })}
          className="w-full h-full block text-left focus-visible:outline-none"
          aria-label={`View ${product.name} details`}
        >
          <SafeImage
            src={product.imageUrl}
            alt={`${product.name} — ${product.category} ${product.volume} Eau de Parfum`}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-colors ${
            isWishlisted
              ? 'bg-[#141210] text-[#C9A45C]'
              : 'bg-white/85 text-[#4A4238] hover:text-[#141210] hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#73695B] tracking-wide">
            <span>{categoryLabelShort(product.category)}</span>
            <span aria-hidden="true">·</span>
            <span>{product.volume}</span>
            {outOfStock && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9E3B33] font-medium">Sold Out</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'product', slug: product.slug })}
            className="mt-1.5 block text-left w-full"
          >
            <h3 className="font-display text-2xl font-semibold text-[#141210] group-hover:text-[#8C6D32] transition-colors">
              {product.name}
            </h3>
          </button>

          <p className="mt-2 text-sm text-[#5A5146] line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F0EAE1] flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-[#141210] tabular-nums whitespace-nowrap">
            {formatPKR(product.price)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ page: 'product', slug: product.slug })}
              className="px-3 py-2 text-xs font-medium text-[#4A4238] hover:text-[#141210] border border-[#E6DFD6] hover:border-[#141210] transition-colors whitespace-nowrap"
            >
              Details
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product.id, 1, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#141210] text-[#FAF8F5] hover:bg-[#B68D40] hover:text-[#141210] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{outOfStock ? 'Out' : 'Add'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
