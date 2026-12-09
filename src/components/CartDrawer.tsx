import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/format';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    products,
    settings,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  const deliveryFee = settings?.deliveryCharges ?? 250;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 6000;
  const shippingCost = cart.length === 0 ? 0 : cartSubtotal >= freeThreshold ? 0 : deliveryFee;
  const grandTotal = cartSubtotal + shippingCost;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: NonNullable<typeof products[number]> } => x !== null);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-[#FAF8F5] h-full flex flex-col border-l border-[#E6DFD6] shadow-2xl z-10"
          >
            <div className="px-6 py-5 border-b border-[#E6DFD6] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#B68D40]" />
                <h2 className="font-display text-2xl font-semibold text-[#141210]">
                  Your Fragrance Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 text-[#5A5146] hover:text-[#141210] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {enrichedItems.length > 0 && (
              <div className="px-6 py-3 bg-[#F4EFEA] border-b border-[#E6DFD6] text-xs text-[#4A4238]">
                {remainingForFree === 0 ? (
                  <span className="font-medium text-[#141210]">
                    Complimentary nationwide delivery unlocked.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums text-[#141210]">{formatPKR(remainingForFree)}</strong> more for complimentary delivery across Pakistan.
                  </span>
                )}
                <div className="mt-2 h-1 w-full bg-[#E2D8C9] overflow-hidden">
                  <div
                    className="h-full bg-[#B68D40] transition-all duration-300"
                    style={{ width: `${Math.min(100, (cartSubtotal / freeThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {enrichedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <svg
                    width="64"
                    height="64"
                    viewBox="0 0 28 28"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className="mb-4 opacity-55"
                  >
                    <rect x="10.5" y="3" width="7" height="4" rx="1" stroke="#8C6D32" strokeWidth="1.2" />
                    <path d="M12 7V9.5H16V7" stroke="#8C6D32" strokeWidth="1.2" />
                    <path
                      d="M7.5 13C7.5 11.067 9.067 9.5 11 9.5H17C18.933 9.5 20.5 11.067 20.5 13V22.5C20.5 23.8807 19.3807 25 18 25H10C8.61929 25 7.5 23.8807 7.5 22.5V13Z"
                      stroke="#8C6D32"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <h3 className="font-display text-2xl font-semibold text-[#141210]">
                    Your Bag Is Empty
                  </h3>
                  <p className="mt-2 text-sm text-[#5A5146] max-w-xs">
                    Discover your signature scent from our handcrafted Pakistani Eau de Parfum collection.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate({ page: 'shop', category: 'All' });
                    }}
                    className="mt-6 px-6 py-3 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] transition-colors"
                  >
                    Explore Perfumes
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E6DFD6]">
                  {enrichedItems.map(({ product, quantity }) => (
                    <li key={product.id} className="py-4 flex gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          navigate({ page: 'product', slug: product.slug });
                        }}
                        className="w-20 h-24 shrink-0 bg-[#F4EFEA] border border-[#E6DFD6] overflow-hidden"
                      >
                        <SafeImage
                          src={product.imageUrl}
                          alt={product.name}
                          fallbackTitle={product.name}
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-[#141210] truncate">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#73695B]">
                              {product.volume} · {formatPKR(product.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1.5 text-[#73695B] hover:text-[#9E3B33] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#D8CFC2] bg-white">
                            <button
                              type="button"
                              aria-label={`Decrease ${product.name} quantity`}
                              onClick={() => updateCartQty(product.id, quantity - 1)}
                              className="p-1.5 text-[#141210] hover:bg-[#F4EFEA]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${product.name} quantity`}
                              disabled={quantity >= Math.min(product.stock, 20)}
                              onClick={() => updateCartQty(product.id, quantity + 1)}
                              className="p-1.5 text-[#141210] hover:bg-[#F4EFEA] disabled:opacity-40"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#141210] tabular-nums">
                            {formatPKR(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {enrichedItems.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E6DFD6] space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#5A5146]">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium text-[#141210]">
                      {formatPKR(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A5146]">
                    <span>Nationwide Delivery</span>
                    <span className="tabular-nums font-medium text-[#141210]">
                      {shippingCost === 0 ? 'Complimentary' : formatPKR(shippingCost)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#ECE5DC] flex justify-between text-base font-semibold text-[#141210]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatPKR(grandTotal)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate({ page: 'checkout' });
                    }}
                    className="w-full py-3.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] transition-colors"
                  >
                    Proceed to Checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="w-full py-2.5 border border-[#D8CFC2] text-[#4A4238] text-xs font-medium uppercase tracking-[0.12em] hover:border-[#141210] hover:text-[#141210] transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
