import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export function WhatsAppButton() {
  const { settings, route } = useStore();
  if (route.page === 'admin') return null;

  const href = buildWhatsAppUrl(
    settings?.whatsappNumber || '923366222922',
    'Hello Scent Story! I would like to know more about your perfumes.',
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with SCENT STORY on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 bg-[#141210] text-[#FAF8F5] border border-[#C9A45C]/60 shadow-lg hover:bg-[#B68D40] hover:text-[#141210] transition-colors rounded-full text-xs font-semibold tracking-wide"
    >
      <MessageCircle className="w-4 h-4 text-[#C9A45C] group-hover:text-[#141210]" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
