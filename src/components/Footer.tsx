import { X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';
import type { PerfumeCategory } from '../types';
import { BrandLogo } from './BrandLogo';

type PolicyKind = 'privacy' | 'returns' | 'terms' | null;

export function Footer() {
  const { settings, navigate } = useStore();
  const [policyModal, setPolicyModal] = useState<PolicyKind>(null);

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappNumber || '923366222922',
    'Hello Scent Story! I would like to know more about your perfumes.',
  );

  return (
    <footer className="bg-[#141210] text-[#D8CFC2] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <BrandLogo tone="light" size="md" />
          <p className="text-xs tracking-[0.18em] uppercase text-[#C9A45C]">
            {settings?.tagline || 'Every Fragrance Tells a Story.'}
          </p>
          <p className="text-sm text-[#B7AA96] leading-relaxed max-w-sm">
            {settings?.aboutDescription ||
              'A contemporary Pakistani fragrance house crafting memorable, long-lasting Eau de Parfum blends with nationwide Cash on Delivery.'}
          </p>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5]">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'All' })}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Shop All
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: "Men's Perfumes" as PerfumeCategory })}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Men’s Perfumes
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: "Women's Perfumes" as PerfumeCategory })}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Women’s Perfumes
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'about' })}
                className="hover:text-[#C9A45C] transition-colors"
              >
                About Us
              </button>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5]">
            Customer Support
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={`tel:${settings?.contactNumber || '03366222922'}`}
                className="hover:text-[#C9A45C] transition-colors tabular-nums"
              >
                Phone: {settings?.contactNumber || '03366222922'}
              </a>
            </li>
            <li>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#C9A45C] transition-colors"
              >
                WhatsApp Concierge
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'contact' })}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Contact & FAQs
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ page: 'admin' })}
                className="text-[#8C6D32] hover:text-[#C9A45C] transition-colors"
              >
                Admin Portal
              </button>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5]">
            Connect & Policies
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={settings?.instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#C9A45C] transition-colors"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href={settings?.facebookUrl || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#C9A45C] transition-colors"
              >
                Facebook
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal('privacy')}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal('returns')}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Return Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal('terms')}
                className="hover:text-[#C9A45C] transition-colors"
              >
                Terms & Conditions
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E8272]">
          <span>© {new Date().getFullYear()} SCENT STORY Pakistan. All rights reserved.</span>
          <span>Nationwide Cash on Delivery · PKR</span>
        </div>
      </div>

      {policyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#FAF8F5] text-[#141210] border border-[#E6DFD6] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DFD6]">
              <h2 className="font-display text-2xl font-semibold">
                {policyModal === 'privacy'
                  ? 'Privacy Policy'
                  : policyModal === 'returns'
                    ? 'Return & Exchange Policy'
                    : 'Terms & Conditions'}
              </h2>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close policy dialog"
                className="p-1.5 text-[#5A5146] hover:text-[#141210]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {policyModal === 'privacy' && (
              <p className="text-sm text-[#4A4238] leading-relaxed">
                SCENT STORY collects your name, mobile number, and delivery address solely to fulfill and dispatch your perfume orders across Pakistan and provide customer support. We never sell or share customer details with third-party marketers.
              </p>
            )}
            {policyModal === 'returns' && (
              <p className="text-sm text-[#4A4238] leading-relaxed">
                Unopened perfumes in original sealed packaging may be returned or exchanged within 7 days of delivery. Should a bottle arrive damaged during courier transit, contact {settings?.contactNumber || '03366222922'} within 24 hours with a photo for an immediate free replacement.
              </p>
            )}
            {policyModal === 'terms' && (
              <p className="text-sm text-[#4A4238] leading-relaxed">
                All prices are listed in Pakistani Rupees (PKR). Cash on Delivery orders are verified before dispatch and delivered within 2–4 working days depending on your city. SCENT STORY reserves the right to cancel orders with unreachable contact numbers.
              </p>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
