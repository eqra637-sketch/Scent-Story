import { CheckCircle2, MessageCircle, Phone, Truck } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatPKR } from '../lib/format';
import type { Order } from '../types';

interface OrderConfirmationPageProps {
  orderId: string;
  initialOrder: Order | null;
}

export function OrderConfirmationPage({ orderId, initialOrder }: OrderConfirmationPageProps) {
  const { settings, navigate, notify } = useStore();
  const [order, setOrder] = useState<Order | null>(
    initialOrder && initialOrder.orderId === orderId ? initialOrder : null,
  );
  const [verifyPhone, setVerifyPhone] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}?phone=${encodeURIComponent(verifyPhone)}`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not verify order.');
      setOrder(data as Order);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setVerifying(false);
    }
  };

  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-[#E6DFD6] p-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#141210]">
            Verify Order Receipt
          </h1>
          <p className="mt-2 text-sm text-[#5A5146]">
            Enter the mobile number used for order <span className="font-semibold">{orderId}</span> to view your receipt.
          </p>
          <form onSubmit={handleLookup} className="mt-6 space-y-4 text-left">
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={verifyPhone}
                onChange={(e) => setVerifyPhone(e.target.value)}
                placeholder="03XXXXXXXXX"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={verifying}
              className="w-full py-3 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider"
            >
              {verifying ? 'Verifying...' : 'View Order Summary'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappNumber || '923366222922',
    `Hello Scent Story! I just placed order ${order.orderId} (${formatPKR(order.total)}) for ${order.city}.`,
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="bg-white border border-[#E6DFD6] p-6 sm:p-10 space-y-8">
        <div className="text-center pb-8 border-b border-[#E6DFD6]">
          <CheckCircle2 className="w-12 h-12 text-[#8C6D32] mx-auto mb-4" />
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
            Order Received
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-2">
            Thank You, {order.customerName}
          </h1>
          <p className="mt-2 text-sm text-[#5A5146]">
            Your SCENT STORY order is confirmed and queued for dispatch.
          </p>

          <div className="mt-5 inline-flex items-center gap-3 px-4 py-2 bg-[#F4EFEA] border border-[#E6DFD6] text-sm">
            <span className="text-[#73695B]">Order Number:</span>
            <span className="font-semibold text-[#141210] tabular-nums">{order.orderId}</span>
          </div>
        </div>

        {/* Summary */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#141210] mb-4">
            Order Summary
          </h2>
          <ul className="divide-y divide-[#ECE5DC] border-t border-b border-[#ECE5DC]">
            {order.items.map((item) => (
              <li key={item.productId} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-[#141210]">{item.name}</span>
                  <span className="text-[#73695B] ml-2">
                    ({item.volume}) × {item.quantity}
                  </span>
                </div>
                <span className="font-semibold tabular-nums text-[#141210]">
                  {formatPKR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#5A5146]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPKR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#5A5146]">
              <span>Shipping ({order.paymentMethod})</span>
              <span className="tabular-nums">
                {order.deliveryCharges === 0 ? 'Complimentary' : formatPKR(order.deliveryCharges)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#ECE5DC] flex justify-between text-base font-semibold text-[#141210]">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatPKR(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#FAF8F5] border border-[#E6DFD6] p-5 text-sm">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#8C6D32] font-medium mb-1.5">
              Shipping Destination
            </div>
            <div className="font-medium text-[#141210]">{order.customerName}</div>
            <div className="text-[#5A5146] mt-0.5">{order.phone}</div>
            <div className="text-[#5A5146] mt-0.5">
              {order.address}, {order.city}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-[#8C6D32] font-medium mb-1.5 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5" />
              <span>Estimated Delivery</span>
            </div>
            <div className="font-medium text-[#141210]">2–4 Business Days</div>
            <p className="text-[#5A5146] mt-0.5">
              Major cities (Karachi, Lahore, Islamabad) typically arrive within 48–72 hours via tracked courier.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B68D40] hover:text-[#141210] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Order Desk</span>
            </a>
            <a
              href={`tel:${settings?.contactNumber || '03366222922'}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#D8CFC2] text-xs font-medium text-[#141210] hover:border-[#141210]"
            >
              <Phone className="w-4 h-4 text-[#8C6D32]" />
              <span className="tabular-nums">{settings?.contactNumber || '03366222922'}</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'All' })}
            className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#8C6D32] hover:text-[#141210]"
          >
            Continue Shopping →
          </button>
        </div>
      </div>
    </div>
  );
}
