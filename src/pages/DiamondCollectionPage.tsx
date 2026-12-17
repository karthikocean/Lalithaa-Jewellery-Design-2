import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDownUp, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  COLLECTION_FILTER_CATEGORIES,
  DIAMOND_COLLECTION_PRODUCTS,
  METAL_CATALOG,
  type CollectionCategory,
  type MetalOptionId,
} from '../data/diamondCollection';
import { DiamondCollectionCard } from '../components/collection/DiamondCollectionCard';
import { navigateTo } from '../utils/navigation';

type SortOption = 'curated' | 'name-asc' | 'name-desc' | 'category';

interface DiamondCollectionPageProps {
  initialCategory?: string;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

export const DiamondCollectionPage: React.FC<DiamondCollectionPageProps> = ({
  initialCategory = 'all',
  wishlistIds,
  onToggleWishlist,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | CollectionCategory>(() => {
    const valid = COLLECTION_FILTER_CATEGORIES.find((c) => c.id === initialCategory);
    return valid ? valid.id : 'all';
  });

  useEffect(() => {
    const valid = COLLECTION_FILTER_CATEGORIES.find((c) => c.id === initialCategory);
    setSelectedCategory(valid ? valid.id : 'all');
  }, [initialCategory]);
  const [selectedMetal, setSelectedMetal] = useState<'all' | MetalOptionId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('curated');

  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = DIAMOND_COLLECTION_PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (
        selectedMetal !== 'all' &&
        !p.availableMetals.some((m) => m.id === selectedMetal)
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.collectionName} ${p.categoryLabel} ${p.diamondShape}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'name-desc') return [...list].sort((a, b) => b.name.localeCompare(a.name));
    if (sortBy === 'category') {
      return [...list].sort((a, b) => a.categoryLabel.localeCompare(b.categoryLabel));
    }
    return list;
  }, [searchQuery, selectedCategory, selectedMetal, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedMetal('all');
    setSearchQuery('');
    setSortBy('curated');
  };

  const handleOpenProduct = (slug: string, initialView?: 'model' | 'gallery') => {
    const query = initialView ? `?view=${initialView}` : '';
    navigateTo(`/products/${slug}${query}`);
  };

  return (
    <div className="w-full overflow-x-clip bg-[#FAF5EB] min-h-screen text-[#211817]">
      {/* Editorial Collection Hero Section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#FAF5EB] border-b border-[#C9A46A]/35"
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left Side: Editorial Heading & Description */}
            <div className="lg:col-span-6 min-w-0 py-4 lg:py-16 space-y-5 text-center lg:text-left">
              <div className="hero-stagger flex items-center justify-center lg:justify-start gap-3">
                <span className="h-[1px] w-10 bg-[#C9A46A]" />
                <span className="font-body text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#740D2B] font-medium">
                  LALITHAA ATELIER COLLECTION
                </span>
              </div>

              <h1 className="hero-stagger leading-[0.98]">
                <span className="block font-display text-[2.85rem] sm:text-[3.85rem] xl:text-[4.45rem] font-semibold text-[#211817] tracking-tight">
                  Discover Eternal
                </span>
                <span className="block font-serif-italic italic text-[2.7rem] sm:text-[3.65rem] xl:text-[4.2rem] text-[#740D2B] mt-1 font-normal">
                  Brilliance
                </span>
              </h1>

              <p className="hero-stagger max-w-lg mx-auto lg:mx-0 text-[15px] sm:text-[16px] text-[#5A4A46] leading-relaxed">
                Explore ten signature diamond creations blending South Indian heirloom artistry with precision-faceted natural brilliance. Inspect every silhouette in 360° studio light and on-model editorial photography.
              </p>

              {/* Subtle Traditional Flourish Divider */}
              <div className="hero-stagger pt-2 flex items-center justify-center lg:justify-start gap-3 text-xs uppercase tracking-[0.22em] text-[#740D2B]">
                <svg
                  width="22"
                  height="12"
                  viewBox="0 0 64 32"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M32 3C28.2 10.5 28 18.5 32 25.5C36 18.5 35.8 10.5 32 3Z" fill="#C9A46A" />
                  <path d="M31 25.5C24 22 20 14.5 21.5 7.5C26.5 10.2 29.5 16.5 31 25.5Z" fill="#C9A46A" opacity="0.85" />
                  <path d="M33 25.5C40 22 44 14.5 42.5 7.5C37.5 10.2 34.5 16.5 33 25.5Z" fill="#C9A46A" opacity="0.85" />
                </svg>
                <span>Private Viewing &amp; Interactive 3D</span>
              </div>
            </div>

            {/* Right Side: South Indian Fashion Model Wearing Diamond Jewellery */}
            <div className="lg:col-span-6 min-w-0 relative flex justify-center lg:justify-end self-end">
              <div className="relative w-full max-w-[540px] lg:max-w-[600px]">
                <img
                  src="/assets/hero/hero-model.png"
                  alt="South Indian female model wearing Lalithaa diamond necklace, earrings, bracelet and rings in a champagne silk saree"
                  className="w-full h-auto max-h-[500px] sm:max-h-[560px] object-contain object-bottom drop-shadow-[0_14px_32px_rgba(73,6,25,0.14)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters, Search, Sorting & Product Count Bar */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-20">
        <div className="border-b border-[#C9A46A]/35 pb-6 mb-8 space-y-5">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#740D2B] font-semibold mr-2">
              <SlidersHorizontal size={13} />
              <span>Category:</span>
            </span>
            {COLLECTION_FILTER_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 text-xs tracking-[0.12em] uppercase border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                      : 'bg-[#FAF5EB] text-[#490619] border-[#C9A46A]/50 hover:border-[#740D2B]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Metal Filter + Search + Sort + Count */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Metal Swatches */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#5A4A46] font-medium mr-1">
                Metal:
              </span>
              <button
                type="button"
                onClick={() => setSelectedMetal('all')}
                className={`px-3 py-1 text-xs border transition-colors cursor-pointer ${
                  selectedMetal === 'all'
                    ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                    : 'border-[#C9A46A]/45 text-[#490619] hover:border-[#740D2B]'
                }`}
              >
                All Metals
              </button>
              {(Object.keys(METAL_CATALOG) as MetalOptionId[]).map((mId) => {
                const m = METAL_CATALOG[mId];
                const active = selectedMetal === mId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMetal(m.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1 text-xs border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                        : 'border-[#C9A46A]/45 text-[#490619] hover:border-[#740D2B]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#211817]/25 shrink-0"
                      style={{ backgroundColor: m.swatchHex }}
                    />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Search, Sort & Product Count */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-none sm:w-64">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A4A46]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search creations..."
                  aria-label="Search diamond jewellery"
                  className="w-full pl-9 pr-8 py-2 text-xs bg-[#FAF5EB] border border-[#C9A46A]/55 text-[#211817] placeholder-[#6B5B57] focus:outline-none focus:border-[#740D2B]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A4A46] hover:text-[#740D2B] cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <label className="inline-flex items-center gap-2 border border-[#C9A46A]/55 px-3 py-2 text-xs text-[#490619] bg-[#FAF5EB]">
                <ArrowDownUp size={13} className="text-[#740D2B]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort jewellery"
                  className="bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="curated">Curated Order</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                  <option value="category">By Category</option>
                </select>
              </label>

              <span className="text-xs uppercase tracking-[0.16em] text-[#5A4A46] font-medium whitespace-nowrap">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'Creation' : 'Creations'}
              </span>
            </div>
          </div>
        </div>

        {/* Product Grid: 4 desktop / 3 tablet / 2 mobile */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-[#C9A46A]/35 bg-[#F7F0E3]/50 px-6">
            <h2 className="font-display text-2xl text-[#490619]">
              No matching creations found
            </h2>
            <p className="mt-2 text-sm text-[#5A4A46]">
              Adjust your category, metal type, or search filter to inspect the full diamond showcase.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 px-6 py-2.5 bg-[#740D2B] text-[#FAF5EB] text-xs uppercase tracking-[0.18em] cursor-pointer hover:bg-[#5E0A22] transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
            {filteredProducts.map((product, idx) => (
              <DiamondCollectionCard
                key={product.id}
                product={product}
                index={idx}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onExplore={handleOpenProduct}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
