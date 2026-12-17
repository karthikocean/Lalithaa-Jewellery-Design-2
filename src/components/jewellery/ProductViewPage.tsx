import React, { useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Gem,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  JEWELLERY_PRODUCTS,
  type JewelleryProduct,
} from '../../data/jewellery';
import { JewelleryViewer, resolveViewerMode } from './JewelleryViewer';
import { CutoutImg } from '../common/CutoutImg';

interface ProductViewPageProps {
  product: JewelleryProduct;
  wishlistIds: string[];
  bagIds: string[];
  onBack: () => void;
  onSelectProduct: (product: JewelleryProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onEnquireProduct: (product: JewelleryProduct) => void;
}

export const ProductViewPage: React.FC<ProductViewPageProps> = ({
  product,
  wishlistIds,
  bagIds,
  onBack,
  onSelectProduct,
  onToggleWishlist,
  onAddToBag,
  onEnquireProduct,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const isWishlisted = wishlistIds.includes(product.id);
  const isInBag = bagIds.includes(product.id);
  const viewerMode = resolveViewerMode(product);

  const relatedProducts = useMemo(() => {
    const sameCategory = JEWELLERY_PRODUCTS.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    const others = JEWELLERY_PRODUCTS.filter(
      (p) => p.category !== product.category && p.id !== product.id
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [product.category, product.id]);

  return (
    <div className="paper-surface min-h-[calc(100vh-76px)] py-8 sm:py-12">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Top Breadcrumb & Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#C49A55]/35">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#490619] hover:text-[#800D2B] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to Collection</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="text-xs text-[#5A4A46] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#800D2B] cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-[#800D2B]">{product.categoryLabel}</span>
            <span>/</span>
            <span className="text-[#490619] font-medium truncate max-w-[200px] sm:max-w-xs">
              {product.name}
            </span>
          </nav>
        </div>

        {/* Main 2-Column Product View Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: High-Res / 3D / 360 Interactive Studio Viewer */}
          <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#C49A55]/55 shadow-[0_22px_50px_-24px_rgba(73,6,25,0.28)] overflow-hidden">
            <div className="min-h-[380px] sm:min-h-[500px]">
              <JewelleryViewer product={product} />
            </div>
          </div>

          {/* Right: Editorial Details, Craft Notes & Concierge Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="h-[1px] w-7 bg-[#C49A55]" />
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#800D2B] font-medium">
                  {product.categoryLabel}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-[2.45rem] font-semibold text-[#490619] leading-tight">
                {product.name}
              </h1>

              <div className="gold-rule my-5" />

              <p className="text-[14.5px] sm:text-[15.5px] text-[#211817]/90 leading-relaxed">
                {product.description}
              </p>

              <p className="mt-4 text-sm text-[#5A4A46] italic font-serif-italic leading-relaxed">
                {product.craftNote}
              </p>

              {viewerMode !== 'preview' ? (
                <p className="mt-4 text-xs text-[#800D2B] font-medium">
                  Drag to explore every detail
                </p>
              ) : (
                <p className="mt-4 text-xs text-[#5A4A46]">
                  Click or scroll over the studio preview to zoom in and inspect setting artistry.
                </p>
              )}
            </div>

            {/* Atelier Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-[#FFFDF9] border border-[#C49A55]/40 flex items-start gap-2.5">
                <Gem size={16} className="text-[#800D2B] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-base font-semibold text-[#490619]">
                    Bespoke Consultation
                  </h2>
                  <p className="text-[11.5px] text-[#5A4A46]">
                    Tailored sizing &amp; styling guidance by our experts.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-[#FFFDF9] border border-[#C49A55]/40 flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-[#800D2B] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-base font-semibold text-[#490619]">
                    Showroom Viewing
                  </h2>
                  <p className="text-[11.5px] text-[#5A4A46]">
                    Available for private in-store or video previews.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#C49A55]/35 space-y-3">
              <button
                type="button"
                onClick={() => onEnquireProduct(product)}
                className="btn-burgundy w-full rounded-full py-3.5 px-6 text-sm font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>Enquire About This Piece</span>
                <ArrowRight size={15} />
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  className={`py-2.5 px-4 rounded-full border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#800D2B]/10 border-[#800D2B] text-[#800D2B]'
                      : 'border-[#C49A55]/65 text-[#490619] hover:bg-[#F8F1E7]'
                  }`}
                >
                  <Heart
                    size={15}
                    className={isWishlisted ? 'fill-[#800D2B] text-[#800D2B]' : ''}
                  />
                  <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onAddToBag(product.id)}
                  className={`py-2.5 px-4 rounded-full border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isInBag
                      ? 'bg-[#C49A55]/25 border-[#C49A55] text-[#490619]'
                      : 'border-[#C49A55]/65 text-[#490619] hover:bg-[#F8F1E7]'
                  }`}
                >
                  <ShoppingBag size={15} />
                  <span>{isInBag ? 'In Enquiry Bag' : 'Add to Bag'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Creations Strip */}
        <div className="mt-16 pt-12 border-t border-[#C49A55]/35">
          <div className="flex items-center justify-between gap-4 mb-7">
            <div>
              <span className="text-[11px] uppercase tracking-[0.24em] text-[#800D2B] flex items-center gap-1.5">
                <Sparkles size={12} className="text-[#C49A55]" />
                <span>You May Also Admire</span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#490619] mt-0.5">
                Related Creations
              </h2>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-medium text-[#800D2B] hover:underline cursor-pointer"
            >
              View All Pieces →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className="group bg-[#FFFDF9] border border-[#C49A55]/45 hover:border-[#800D2B] p-4 text-left transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="h-44 flex items-center justify-center bg-[#FAF3E8]/70 mb-3 overflow-hidden">
                  <CutoutImg
                    src={item.image}
                    removeBackdrop={item.removeBackdrop}
                    alt={item.name}
                    loading="lazy"
                    className="max-h-36 w-auto object-contain transition-transform duration-500 group-hover:scale-108"
                  />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#800D2B]">
                    {item.categoryLabel}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#490619] group-hover:text-[#800D2B] leading-snug mt-0.5">
                    {item.name}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
