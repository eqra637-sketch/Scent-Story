import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { settings, navigate } = useStore();

  return (
    <div>
      <section className="bg-[#141210] text-[#FAF8F5] py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            {settings?.tagline || 'Every Fragrance Tells a Story.'}
          </p>
          <h1
            className="font-display text-4xl sm:text-6xl font-semibold mt-3"
            style={{ textWrap: 'balance' }}
          >
            The House of SCENT STORY
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#D8CFC2] max-w-2xl mx-auto leading-relaxed">
            {settings?.aboutDescription}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 aspect-[4/3] overflow-hidden border border-[#E6DFD6] bg-[#F4EFEA]">
          <SafeImage
            src={settings?.heroBannerUrl || '/src/assets/images/hero_scent_story_1796847596649.jpg'}
            alt="SCENT STORY craftsmanship"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C6D32] font-medium">
            Our Philosophy
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141210]">
            {settings?.aboutHeading || 'Crafted in Pakistan for Those Who Remember'}
          </h2>
          <p className="text-base text-[#4A4238] leading-relaxed">
            We believe fine fragrance is not an unattainable luxury reserved for duty-free counters. Each 50ml flacon in the SCENT STORY collection is blended for enduring sillage—pairing bright citrus, crushed spice, damask floral hearts, and skin-warmed woods that evolve across the day.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#E6DFD6]">
            <div>
              <div className="font-display text-3xl font-semibold text-[#141210] tabular-nums">
                25%
              </div>
              <div className="text-xs text-[#73695B] mt-1">Fragrance Oil Concentration</div>
            </div>
            <div>
              <div className="font-display text-3xl font-semibold text-[#141210] tabular-nums">
                8–10 hrs
              </div>
              <div className="text-xs text-[#73695B] mt-1">Skin & Fabric Longevity</div>
            </div>
            <div>
              <div className="font-display text-3xl font-semibold text-[#141210] tabular-nums">
                120+
              </div>
              <div className="text-xs text-[#73695B] mt-1">Cities Served in Pakistan</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#141210] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B68D40] hover:text-[#141210] transition-colors"
          >
            <span>Explore the Collection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
