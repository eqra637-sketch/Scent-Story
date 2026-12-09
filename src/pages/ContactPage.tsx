import { ChevronDown, Mail, MapPin, MessageCircle, Phone, RefreshCw, Truck } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatPKR } from '../lib/format';

const FAQS = [
  {
    q: 'How long do SCENT STORY perfumes last?',
    a: 'All SCENT STORY fragrances are compounded at Eau de Parfum strength (22%–25% aromatic oil concentration), delivering 8 to 10 hours on skin and up to 24 hours on cotton and formal attire.',
  },
  {
    q: 'How long does Cash on Delivery take across Pakistan?',
    a: 'Orders placed before 4:00 PM PKT are dispatched the same business day. Major hubs (Karachi, Lahore, Islamabad, Rawalpindi) arrive within 2–3 working days; other cities arrive within 3–4 working days.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'We offer a 7-day return or exchange guarantee on sealed, unused bottles in original packaging, or immediate free replacement if any bottle arrives damaged in transit.',
  },
  {
    q: 'Are your bottles safe for gifting?',
    a: 'Yes. Every 50ml glass bottle arrives in a protective rigid presentation box suitable for Eid, weddings, anniversaries, and corporate gifting.',
  },
];

export function ContactPage() {
  const { settings, notify } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Fragrance Recommendation');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      notify('success', 'Your inquiry has been received. Our concierge will respond shortly.');
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappNumber || '923366222922',
    'Hello Scent Story! I would like to know more about your perfumes.',
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="pb-8 border-b border-[#E6DFD6]">
        <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
          Concierge & Customer Care
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141210] mt-2">
          Contact SCENT STORY
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5A5146] max-w-2xl">
          Questions about scent profiles, bulk gifting, or an active Cash on Delivery parcel? Reach our Pakistan support desk directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Contact Details & Policies */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6DFD6] p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#141210]">
              Direct Concierge
            </h2>
            <div className="space-y-4 text-sm text-[#4A4238]">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#8C6D32] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#141210]">Phone Support</div>
                  <a
                    href={`tel:${settings?.contactNumber || '03366222922'}`}
                    className="tabular-nums hover:text-[#8C6D32]"
                  >
                    {settings?.contactNumber || '03366222922'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#8C6D32] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#141210]">WhatsApp Order & Scent Advice</div>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#8C6D32] underline underline-offset-4 hover:text-[#141210]"
                  >
                    Chat on WhatsApp (+92 336 6222922)
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#8C6D32] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#141210]">Email</div>
                  <span>{settings?.supportEmail || 'concierge@scentstory.pk'}</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8C6D32] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#141210]">Fulfillment</div>
                  <span>Nationwide Dispatch Across Pakistan · Mon–Sat, 10 AM – 8 PM PKT</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F4EFEA] border border-[#E6DFD6] p-6 space-y-4 text-sm text-[#4A4238]">
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#8C6D32] mt-1 shrink-0" />
              <div>
                <h3 className="font-semibold text-[#141210]">Delivery Information</h3>
                <p className="mt-1">
                  Standard shipping across Pakistan is {formatPKR(settings?.deliveryCharges ?? 250)}, or complimentary on orders above{' '}
                  {formatPKR(settings?.freeDeliveryThreshold ?? 6000)}. Cash on Delivery available everywhere.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-3 border-t border-[#E2D8C9]">
              <RefreshCw className="w-4 h-4 text-[#8C6D32] mt-1 shrink-0" />
              <div>
                <h3 className="font-semibold text-[#141210]">Return & Exchange Policy</h3>
                <p className="mt-1">
                  Unopened perfumes in original cellophane-sealed packaging may be exchanged or returned within 7 days of delivery. Transit breakages are replaced free of charge.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E6DFD6] p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-2xl font-semibold text-[#141210]">
            Send Us a Message
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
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
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">
                Email (Optional)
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
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Topic</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
              >
                <option value="Fragrance Recommendation">Fragrance Recommendation</option>
                <option value="Order Status Inquiry">Order Status Inquiry</option>
                <option value="Corporate / Wedding Gifting">Corporate / Wedding Gifting</option>
                <option value="Returns & Exchanges">Returns & Exchanges</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Message *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#D8CFC2] text-sm focus:outline-none focus:border-[#B68D40]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="px-7 py-3.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] disabled:opacity-50 transition-colors"
          >
            {sending ? 'Sending...' : 'Send Inquiry'}
          </button>
        </form>
      </div>

      {/* FAQ Accordion */}
      <section className="pt-8 border-t border-[#E6DFD6]">
        <h2 className="font-display text-3xl font-semibold text-[#141210] mb-6">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#E6DFD6] border-t border-b border-[#E6DFD6]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left py-1"
                >
                  <span className="font-medium text-[#141210]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8C6D32] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && <p className="mt-2.5 text-sm text-[#5A5146] leading-relaxed">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
