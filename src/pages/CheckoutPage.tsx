import { ArrowLeft, Banknote, Building2, Lock, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatPKR, PAKISTAN_CITIES } from '../lib/format';
import type { Order, PaymentMethod } from '../types';

interface CheckoutPageProps {
  onOrderCreated: (order: Order) => void;
}

export function CheckoutPage({ onOrderCreated }: CheckoutPageProps) {
  const { cart, products, settings, cartSubtotal, clearCart, navigate, notify, refreshStorefront } =
    useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [customCity, setCustomCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId && p.active);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: NonNullable<typeof products[number]> } => x !== null);

  const deliveryFee = settings?.deliveryCharges ?? 250;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 6000;
  const shippingCost = enrichedItems.length === 0 ? 0 : cartSubtotal >= freeThreshold ? 0 : deliveryFee;
  const grandTotal = cartSubtotal + shippingCost;

  if (enrichedItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#141210]">Your Bag Is Empty</h1>
        <p className="mt-2 text-sm text-[#5A5146]">
          Add a signature fragrance to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: 'All' })}
          className="mt-6 px-6 py-3 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em]"
        >
          Browse Perfumes
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCity = city === '__other__' ? customCity.trim() : city;
    if (!resolvedCity) {
      notify('error', 'Please enter your delivery city.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          address,
          city: resolvedCity,
          notes,
          paymentMethod,
          items: enrichedItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not place your order.');
      }

      clearCart();
      onOrderCreated(data as Order);
      await refreshStorefront();
      notify('success', `Order ${(data as Order).orderId} confirmed.`);
      navigate({ page: 'order-confirmation', orderId: (data as Order).orderId });
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <button
        type="button"
        onClick={() => navigate({ page: 'shop', category: 'All' })}
        className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#5A5146] hover:text-[#141210] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>

      <div className="pb-6 border-b border-[#E6DFD6]">
        <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
          Nationwide Pakistan Dispatch
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-1">
          Checkout
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Customer & Delivery Fields */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-white border border-[#E6DFD6] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#141210]">
              01. Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Usman Farooq"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm tabular-nums focus:outline-none focus:border-[#B68D40]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A4238] mb-1.5">City *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="__other__">Other City / Town</option>
                </select>
              </div>

              {city === '__other__' && (
                <div>
                  <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                    Specify City *
                  </label>
                  <input
                    type="text"
                    required
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="Enter your city"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                  Complete Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Street / Sector / Phase / Landmark"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                  Additional Order Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gift note, preferred delivery time, or courier instructions"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
                />
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E6DFD6] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#141210]">
              02. Payment Method
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3.5 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-[#141210] bg-[#FAF8F5]'
                    : 'border-[#E6DFD6] hover:border-[#C9A45C]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-[#141210]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#141210]">
                    <Banknote className="w-4 h-4 text-[#8C6D32]" />
                    <span>Cash on Delivery (COD)</span>
                  </div>
                  <p className="mt-1 text-xs text-[#5A5146]">
                    Pay in cash directly to the courier rider when your SCENT STORY parcel arrives at your doorstep.
                  </p>
                </div>
              </label>

              {settings?.bankTransferEnabled && (
                <label
                  className={`flex items-start gap-3.5 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'Bank Transfer'
                      ? 'border-[#141210] bg-[#FAF8F5]'
                      : 'border-[#E6DFD6] hover:border-[#C9A45C]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Bank Transfer'}
                    onChange={() => setPaymentMethod('Bank Transfer')}
                    className="mt-1 accent-[#141210]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#141210]">
                      <Building2 className="w-4 h-4 text-[#8C6D32]" />
                      <span>Direct Bank Transfer</span>
                    </div>
                    <p className="mt-1 text-xs text-[#5A5146] whitespace-pre-line">
                      {settings.bankTransferDetails ||
                        'Transfer total amount and share your receipt on WhatsApp for confirmation.'}
                    </p>
                  </div>
                </label>
              )}
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E6DFD6] p-6 sm:p-8 lg:sticky lg:top-24 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#141210] pb-4 border-b border-[#E6DFD6]">
            Order Summary
          </h2>

          <ul className="divide-y divide-[#ECE5DC]">
            {enrichedItems.map(({ product, quantity }) => (
              <li key={product.id} className="py-3.5 flex items-center gap-3.5">
                <div className="w-14 h-16 bg-[#F4EFEA] shrink-0 overflow-hidden border border-[#E6DFD6]">
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display text-lg font-semibold text-[#141210] truncate">
                    {product.name}
                  </div>
                  <div className="text-xs text-[#73695B] tabular-nums">
                    Qty {quantity} × {formatPKR(product.price)} ({product.volume})
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#141210] tabular-nums whitespace-nowrap">
                  {formatPKR(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#E6DFD6] space-y-2.5 text-sm">
            <div className="flex justify-between text-[#5A5146]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#141210]">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#5A5146]">
              <span>Shipping Charges</span>
              <span className="tabular-nums font-medium text-[#141210]">
                {shippingCost === 0 ? 'Complimentary' : formatPKR(shippingCost)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#ECE5DC] flex justify-between text-lg font-semibold text-[#141210]">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatPKR(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#B68D40] hover:text-[#141210] disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Confirming Order...' : `Confirm Order · ${formatPKR(grandTotal)}`}
          </button>

          <div className="space-y-2 pt-2 text-xs text-[#73695B]">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#8C6D32]" />
              <span>Prices and stock verified directly with SCENT STORY server.</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-[#8C6D32]" />
              <span>Estimated delivery: 2–4 working days across Pakistan.</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8C6D32]" />
              <span>Support line: {settings?.contactNumber || '03366222922'}</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
