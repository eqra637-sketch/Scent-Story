export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, customText?: string): string {
  const cleanDigits = whatsappNumber.replace(/\D/g, '') || '923366222922';
  const text =
    customText || 'Hello Scent Story! I would like to know more about your perfumes.';
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}`;
}

export function isSafeHttpOrLocalUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
  'Bahawalpur',
  'Sargodha',
  'Sukkur',
];
