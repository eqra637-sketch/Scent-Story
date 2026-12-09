import { ArrowRight, Award, Check, PackageCheck, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { PerfumeCategory } from '../types';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

export function HomePage() {
  const { products, settings, reviews, loading, navigate, notify, refreshStorefront } = useStore();

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewCity, setReviewCity] = useState('');
  const [reviewProduct, setReviewProduct] = useState('NOIR VEIL');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const featuredProducts = products.filter((p) => p.featured && p.active).slice(0, 4);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNewsletter(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed.');
      notify(
        'success',
        data.alreadySubscribed
          ? 'You are already part of the SCENT STORY private list.'
          : 'Welcome to SCENT STORY. You will receive our private release invitations.',
      );
      setNewsletterEmail('');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not subscribe right now.');
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: reviewAuthor,
          city: reviewCity,
          productName: reviewProduct,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post review.');
      notify('success', 'Thank you for sharing your Scent Story review.');
      setReviewAuthor('');
      setReviewCity('');
      setReviewComment('');
      setShowReviewForm(false);
      await refreshStorefront();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const pillars = [
    {
      icon: Sparkles,
      title: 'Long-Lasting Extrait & EDP',
      desc: 'High-concentration French & oriental oil blends formulated to endure 8–10 hours in Pakistan’s climate.',
    },
    {
      icon: Award,
      title: 'Signature Original Compositions',
      desc: 'Every scent is balanced with distinct top, heart, and base accords rather than generic flat clones.',
    },
    {
      icon: ShieldCheck,
      title: 'Premium Glass & Presentation',
      desc: 'Weighted glass flacons, brushed metallic caps, and keepsake boxes crafted for personal rituals or gifting.',
    },
    {
      icon: PackageCheck,
      title: 'Accessible Pakistani Luxury',
      desc: 'Direct-to-wearer boutique pricing between PKR 2,500 and PKR 4,000 without retail markups.',
    },
    {
      icon: Truck,
      title: 'Nationwide Cash on Delivery',
      desc: 'Dispatched daily to Karachi, Lahore, Islamabad, Rawalpindi, Multan, Peshawar, and 120+ cities.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#141210] text-[#FAF8F5] overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[540px] lg:min-h-[640px]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 px-6 sm:px-10 lg:px-12 py-14 lg:py-20 flex flex-col justify-center z-10"
          >
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C] font-medium mb-4">
              {settings?.tagline || 'Every Fragrance Tells a Story.'}
            </p>
            <h1
              className="font-display font-semibold text-[#FAF8F5] leading-[1.03] tracking-tight"
              style={{ fontSize: 'clamp(2.5rem, 4.4vw, 4.25rem)', textWrap: 'balance' }}
            >
              {settings?.heroHeading || 'YOUR SCENT. YOUR STORY.'}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#D8CFC2] max-w-xl leading-relaxed">
              {settings?.heroSubheading ||
                'Discover fragrances that express your personality, create memories, and leave a lasting impression.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: "Men's Perfumes" as PerfumeCategory })}
                className="px-7 py-3.5 bg-[#C9A45C] text-[#141210] font-semibold text-xs tracking-[0.16em] uppercase hover:bg-[#DFBE7B] transition-colors whitespace-nowrap shrink-0"
              >
                SHOP MEN
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: "Women's Perfumes" as PerfumeCategory })}
                className="px-7 py-3.5 border border-[#C9A45C]/70 text-[#FAF8F5] font-semibold text-xs tracking-[0.16em] uppercase hover:bg-[#FAF8F5] hover:text-[#141210] transition-colors whitespace-nowrap shrink-0"
              >
                SHOP WOMEN
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#B7AA96]">
              <span>50ml Eau de Parfum</span>
              <span aria-hidden="true">·</span>
              <span>Cash on Delivery Across Pakistan</span>
              <span aria-hidden="true">·</span>
              <span>Free Shipping Above PKR {(settings?.freeDeliveryThreshold ?? 6000).toLocaleString()}</span>
            </div>
          </motion.div>

          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-full">
            <SafeImage
              src={settings?.heroBannerUrl || '/src/assets/images/hero_scent_story_1796847596649.jpg'}
              alt="SCENT STORY luxury perfume collection on warm travertine stone"
              fallbackTitle="SCENT STORY"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#141210]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#141210] lg:via-[#141210]/20 lg:to-transparent"
            />
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6DFD6]">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
              Signature House Collection
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-2">
              Featured Fragrances
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#141210] hover:text-[#8C6D32] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Full Collection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="bg-white border border-[#E6DFD6] animate-pulse">
                <div className="aspect-[3/4] bg-[#ECE5DC]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-[#ECE5DC]" />
                  <div className="h-6 w-36 bg-[#ECE5DC]" />
                  <div className="h-10 w-full bg-[#ECE5DC]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Scent Story */}
      <section className="bg-[#F4EFEA] border-y border-[#E6DFD6] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
                The Scent Story Standard
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-2 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {settings?.aboutHeading || 'Crafted in Pakistan for Those Who Remember'}
              </h2>
              <p className="mt-4 text-base text-[#4A4238] leading-relaxed">
                {settings?.aboutDescription}
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'about' })}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#141210] border-b border-[#141210] pb-1 hover:text-[#8C6D32] hover:border-[#8C6D32] transition-colors"
              >
                <span>Read Our House Story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="bg-[#FAF8F5] border border-[#E6DFD6] p-6 flex flex-col gap-3"
                  >
                    <Icon className="w-5 h-5 text-[#B68D40]" />
                    <h3 className="font-display text-xl font-semibold text-[#141210]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#5A5146] leading-relaxed">{pillar.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6DFD6]">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
              Worn Across Pakistan
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-2">
              Customer Impressions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((v) => !v)}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-[#141210] text-[#141210] hover:bg-[#141210] hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0"
          >
            {showReviewForm ? 'Close Review Form' : 'Write a Review'}
          </button>
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-8 bg-white border border-[#E6DFD6] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="e.g. Saad Ahmed"
                className="w-full px-3.5 py-2.5 border border-[#D8CFC2] bg-[#FAF8F5] text-sm focus:outline-none focus:border-[#B68D40]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">City</label>
              <input
                type="text"
                required
                value={reviewCity}
                onChange={(e) => setReviewCity(e.target.value)}
                placeholder="e.g. Lahore"
                className="w-full px-3.5 py-2.5 border border-[#D8CFC2] bg-[#FAF8F5] text-sm focus:outline-none focus:border-[#B68D40]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Fragrance</label>
              <select
                value={reviewProduct}
                onChange={(e) => setReviewProduct(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D8CFC2] bg-[#FAF8F5] text-sm focus:outline-none focus:border-[#B68D40]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 border border-[#D8CFC2] bg-[#FAF8F5] text-sm focus:outline-none focus:border-[#B68D40]"
              >
                <option value={5}>5 Stars — Exceptional</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A4238] mb-1.5">Your Review</label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with longevity, projection, and bottle presentation..."
                className="w-full px-3.5 py-2.5 border border-[#D8CFC2] bg-[#FAF8F5] text-sm focus:outline-none focus:border-[#B68D40]"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B68D40] hover:text-[#141210] transition-colors disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {reviews.slice(0, 4).map((rev) => (
            <blockquote
              key={rev.id}
              className="bg-white border border-[#E6DFD6] p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center gap-1 text-[#B68D40] mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#3E372F] leading-relaxed">“{rev.comment}”</p>
              </div>
              <footer className="pt-4 border-t border-[#F0EAE1]">
                <div className="text-sm font-semibold text-[#141210]">{rev.authorName}</div>
                <div className="text-xs text-[#73695B] flex items-center gap-1.5 mt-0.5">
                  <span>{rev.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>{rev.productName}</span>
                  {rev.verified && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#8C6D32]">
                        <Check className="w-3 h-3" /> Verified
                      </span>
                    </>
                  )}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Instagram-inspired Atelier Gallery */}
      <section className="bg-[#141210] text-[#FAF8F5] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">@scentstory.pk</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
                Inside the Fragrance Gallery
              </h2>
            </div>
            <a
              href={settings?.instagramUrl || 'https://instagram.com/scentstory.pk'}
              target="_blank"
              rel="noreferrer"
              className="text-xs tracking-[0.16em] uppercase text-[#C9A45C] hover:text-white transition-colors whitespace-nowrap"
            >
              Follow @scentstory.pk →
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {displayProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate({ page: 'product', slug: item.slug })}
                className="group relative aspect-[3/4] overflow-hidden bg-[#1E1B18] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.name}
                  fallbackTitle={item.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#C9A45C]">
                    {item.fragranceNotes.top}
                  </p>
                  <p className="font-display text-xl text-white mt-0.5">{item.name}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
          Private Releases & Notes
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210] mt-2">
          Join the SCENT STORY List
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#5A5146] max-w-xl mx-auto">
          Be first to hear about new unisex blends, seasonal gift sets, and private member offers across Pakistan.
        </p>
        <form
          onSubmit={handleNewsletter}
          className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-lg mx-auto"
        >
          <input
            type="email"
            required
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address for newsletter"
            className="flex-1 px-4 py-3 bg-white border border-[#D8CFC2] text-sm text-[#141210] focus:outline-none focus:border-[#B68D40]"
          />
          <button
            type="submit"
            disabled={submittingNewsletter}
            className="px-6 py-3 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] transition-colors whitespace-nowrap disabled:opacity-50"
          >
            {submittingNewsletter ? 'Joining...' : 'Subscribe'}
          </button>
        </form>
      </section>
    </div>
  );
}
