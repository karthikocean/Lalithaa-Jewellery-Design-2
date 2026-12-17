import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Heart, ShoppingBag } from 'lucide-react';
import { navigateTo } from '../../utils/navigation';
import {
  JEWELLERY_PRODUCTS,
  type JewelleryCategorySlug,
  type JewelleryProduct,
} from '../../data/jewellery';
import { GoldSparkle } from '../animations/GoldSparkle';
import { CutoutImg } from '../common/CutoutImg';

interface ProductsSectionProps {
  wishlistIds: string[];
  bagIds: string[];
  onOpenProductPage: (product: JewelleryProduct) => void;
  onQuickInspect: (product: JewelleryProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
}

const FILTER_TABS: { id: 'all' | JewelleryCategorySlug; label: string }[] = [
  { id: 'all', label: 'All Creations' },
  { id: 'necklaces', label: 'Necklaces' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'rings', label: 'Rings' },
  { id: 'bracelets', label: 'Bracelets & Bangles' },
  { id: 'sets', label: 'Bridal Sets' },
];

export const ProductsSection: React.FC<ProductsSectionProps> = ({
  wishlistIds,
  bagIds,
  onOpenProductPage,
  onQuickInspect,
  onToggleWishlist,
  onAddToBag,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | JewelleryCategorySlug>('all');

  const visibleProducts = useMemo(() => {
    if (activeFilter === 'all') return JEWELLERY_PRODUCTS;
    return JEWELLERY_PRODUCTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  return (
    <section
      id="products"
      className="relative overflow-hidden paper-surface-alt py-16 sm:py-22 border-b border-[#C49A55]/25"
    >
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#C49A55]" />
            <span className="font-body text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#490619] font-medium">
              SIGNATURE SHOWCASE
            </span>
            <span className="h-[1px] w-8 bg-[#C49A55]" />
          </div>

          <h2 className="leading-none">
            <span className="font-display text-[2.45rem] sm:text-[3.15rem] font-semibold text-[#490619]">
              Our{' '}
            </span>
            <span className="font-script text-[2.95rem] sm:text-[3.75rem] text-[#800D2B] font-normal">
              Diamond Jewellery
            </span>
          </h2>

          <p className="mt-2.5 text-[13.5px] sm:text-[15px] text-[#5A4A46] max-w-xl mx-auto">
            Select any creation to open its full product view page with interactive studio zoom and bespoke enquiry.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-10"
          role="tablist"
          aria-label="Filter jewellery products"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-[13px] font-medium border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#800D2B] text-[#FFF9F0] border-[#800D2B] shadow-xs'
                    : 'bg-[#FFFDF9] text-[#490619] border-[#C49A55]/50 hover:border-[#800D2B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Responsive Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {visibleProducts.map((product, idx) => {
            const isWishlisted = wishlistIds.includes(product.id);
            const isInBag = bagIds.includes(product.id);

            return (
              <article
                key={product.id}
                className="group bg-[#FFFDF9] border border-[#C49A55]/45 hover:border-[#800D2B]/75 transition-all duration-300 flex flex-col justify-between shadow-[0_10px_28px_-18px_rgba(73,6,25,0.22)] hover:shadow-[0_20px_40px_-18px_rgba(128,13,43,0.3)]"
              >
                {/* Studio Preview Surface */}
                <div
                  onClick={() => onOpenProductPage(product)}
                  className="relative h-60 sm:h-64 flex items-center justify-center p-4 bg-[radial-gradient(circle_at_50%_45%,#FFFFFF_0%,#FCF5EA_70%,#F2E4CF_100%)] overflow-hidden cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 border border-[#C49A55]/25 group-hover:border-[#C49A55]/55 transition-colors"
                  />

                  <GoldSparkle
                    size={14}
                    delay={idx * 0.2}
                    className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(product.id);
                    }}
                    aria-label={`Toggle wishlist for ${product.name}`}
                    className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#FFF9F0]/95 border border-[#C49A55]/45 text-[#490619] hover:text-[#800D2B] transition-colors cursor-pointer"
                  >
                    <Heart
                      size={14}
                      className={isWishlisted ? 'fill-[#800D2B] text-[#800D2B]' : ''}
                    />
                  </button>

                  <CutoutImg
                    src={product.image}
                    removeBackdrop={product.removeBackdrop}
                    alt={product.name}
                    loading="lazy"
                    className="relative z-10 max-h-48 w-auto object-contain transition-transform duration-500 group-hover:scale-108 drop-shadow-[0_12px_20px_rgba(33,24,23,0.14)]"
                  />
                </div>

                {/* Product Body & Actions */}
                <div className="p-5 flex-1 flex flex-col justify-between border-t border-[#C49A55]/25">
                  <div>
                    <span className="text-[10.5px] uppercase tracking-[0.22em] text-[#800D2B] font-medium">
                      {product.categoryLabel}
                    </span>
                    <h3
                      onClick={() => onOpenProductPage(product)}
                      className="mt-1 font-display text-[1.32rem] font-semibold text-[#490619] group-hover:text-[#800D2B] transition-colors leading-snug cursor-pointer"
                    >
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#5A4A46] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#C49A55]/25 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProductPage(product)}
                      className="flex-1 btn-burgundy rounded-full py-2 px-4 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>View Product</span>
                      <ArrowRight size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onQuickInspect(product)}
                      title="Quick Modal Preview"
                      aria-label={`Quick preview ${product.name}`}
                      className="p-2 rounded-full border border-[#C49A55]/55 text-[#490619] hover:bg-[#FAF3E8] transition-colors cursor-pointer"
                    >
                      <Eye size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id)}
                      title={isInBag ? 'Remove from Enquiry Bag' : 'Add to Enquiry Bag'}
                      aria-label={`Select ${product.name} for enquiry`}
                      className={`p-2 rounded-full border transition-colors cursor-pointer ${
                        isInBag
                          ? 'bg-[#C49A55]/25 border-[#C49A55] text-[#490619]'
                          : 'border-[#C49A55]/55 text-[#490619] hover:bg-[#FAF3E8]'
                      }`}
                    >
                      <ShoppingBag size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Full Collection Page CTA */}
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => navigateTo('/collections/diamond-jewellery')}
            className="btn-burgundy rounded-full px-8 py-3.5 text-sm font-medium inline-flex items-center gap-2.5 cursor-pointer"
          >
            <span>Explore Full Diamond Collection &amp; Filters</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
};
