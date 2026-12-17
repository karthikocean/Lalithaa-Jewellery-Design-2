import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, ShoppingBag, X } from 'lucide-react';
import type { JewelleryProduct } from '../../data/jewellery';
import { JewelleryViewer, resolveViewerMode } from './JewelleryViewer';

interface JewelleryModalProps {
  product: JewelleryProduct | null;
  isWishlisted: boolean;
  isInBag: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (productId: string) => void;
  onEnquireProduct: (product: JewelleryProduct) => void;
  onOpenFullPage?: (product: JewelleryProduct) => void;
}

export const JewelleryModal: React.FC<JewelleryModalProps> = ({
  product,
  isWishlisted,
  isInBag,
  onClose,
  onToggleWishlist,
  onAddToBag,
  onEnquireProduct,
  onOpenFullPage,
}) => {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose, product]);

  const viewerMode = product ? resolveViewerMode(product) : 'preview';

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-50 bg-[#211817]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="jewellery-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[940px] bg-[#FFF9F0] border border-[#C49A55]/75 shadow-[0_26px_65px_-16px_rgba(45,6,18,0.48)] overflow-hidden grid grid-cols-1 md:grid-cols-12"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product modal"
              className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-[#FFF9F0]/90 border border-[#C49A55]/55 text-[#490619] hover:text-[#800D2B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Left / Top: Interactive Jewellery Viewer */}
            <div className="md:col-span-7 border-b md:border-b-0 md:border-r border-[#C49A55]/40">
              <JewelleryViewer product={product} />
            </div>

            {/* Right / Bottom: Jewellery Information */}
            <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#FFF9F0]">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="h-[1px] w-7 bg-[#C49A55]" />
                  <span className="text-[11px] uppercase tracking-[0.24em] text-[#800D2B] font-medium">
                    {product.categoryLabel}
                  </span>
                </div>

                <h2
                  id="jewellery-modal-title"
                  className="font-display text-2xl sm:text-[1.85rem] font-semibold text-[#490619] leading-tight"
                >
                  {product.name}
                </h2>

                <div className="gold-rule my-4" />

                <p className="text-[13.5px] sm:text-[14px] text-[#211817]/90 leading-relaxed">
                  {product.description}
                </p>

                <p className="mt-3.5 text-[12.5px] text-[#5A4A46] leading-relaxed italic font-serif-italic">
                  {product.craftNote}
                </p>

                {viewerMode !== 'preview' ? (
                  <p className="mt-4 text-xs text-[#800D2B] font-medium">
                    Drag to explore every detail
                  </p>
                ) : (
                  <p className="mt-4 text-xs text-[#5A4A46]">
                    Use zoom controls or scroll over the preview to inspect diamond setting details.
                  </p>
                )}
              </div>

              <div className="mt-7 pt-5 border-t border-[#C49A55]/30 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onEnquireProduct(product)}
                  className="btn-burgundy w-full rounded-full py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enquire Now</span>
                  <ArrowRight size={15} />
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product.id)}
                    className={`py-2.5 px-3 rounded-full border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isWishlisted
                        ? 'bg-[#800D2B]/10 border-[#800D2B] text-[#800D2B]'
                        : 'border-[#C49A55]/65 text-[#490619] hover:bg-[#F8F1E7]'
                    }`}
                  >
                    <Heart
                      size={14}
                      className={isWishlisted ? 'fill-[#800D2B] text-[#800D2B]' : ''}
                    />
                    <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddToBag(product.id)}
                    className={`py-2.5 px-3 rounded-full border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isInBag
                        ? 'bg-[#C49A55]/20 border-[#C49A55] text-[#490619]'
                        : 'border-[#C49A55]/65 text-[#490619] hover:bg-[#F8F1E7]'
                    }`}
                  >
                    <ShoppingBag size={14} />
                    <span>{isInBag ? 'In Enquiry Bag' : 'Select Piece'}</span>
                  </button>
                </div>

                {onOpenFullPage && (
                  <button
                    type="button"
                    onClick={() => onOpenFullPage(product)}
                    className="w-full py-2 text-xs font-medium text-[#800D2B] hover:underline text-center cursor-pointer"
                  >
                    Open Full Product View Page →
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
