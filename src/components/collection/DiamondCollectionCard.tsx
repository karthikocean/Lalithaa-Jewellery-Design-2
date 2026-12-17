import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { CutoutImg } from '../common/CutoutImg';
import {
  METAL_CATALOG,
  type DiamondCollectionProduct,
} from '../../data/diamondCollection';

interface DiamondCollectionCardProps {
  product: DiamondCollectionProduct;
  index: number;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onExplore: (slug: string, initialView?: 'model' | 'gallery') => void;
}

export const DiamondCollectionCard: React.FC<DiamondCollectionCardProps> = ({
  product,
  index,
  isWishlisted,
  onToggleWishlist,
  onExplore,
}) => {
  const defaultMetal = METAL_CATALOG[product.defaultMetalId];

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onExplore(product.slug)}
      className="group relative flex flex-col bg-[#FAF5EB] border border-[#C9A46A]/45 hover:border-[#740D2B]/75 transition-colors duration-300 cursor-pointer"
    >
      {/* Visual Stage: Isolated Jewellery -> Smooth Hover Crossfade + Subtle Zoom into On-Model Shot */}
      <div className="relative aspect-[4/4.35] w-full overflow-hidden bg-[#F7F0E3] border-b border-[#C9A46A]/30">
        {/* Layer 1: Isolated Studio Product Photo */}
        <CutoutImg
          src={product.image}
          removeBackdrop={product.removeBackdrop}
          alt={product.name}
          loading={index < 4 ? 'eager' : 'lazy'}
          className="absolute inset-0 w-full h-full object-contain p-5 sm:p-7 transition-all duration-700 ease-out group-hover:opacity-0 group-hover:scale-105"
        />

        {/* Layer 2: Consistent South Indian Model Wearing Exact Piece (Crossfade + Subtle Zoom) */}
        <img
          src={product.modelImage}
          alt={`${product.name} worn by model`}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-100 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105"
        />

        {/* Top Row: Collection Tag + 360° Badge / Wishlist Button */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between z-20 gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 bg-[#FAF5EB]/92 border border-[#C9A46A]/45 text-[9.5px] uppercase tracking-[0.2em] text-[#490619] font-medium">
              {product.collectionName}
            </span>
            {product.enable3D && product.modelUrl && (
              <span className="px-2 py-1 bg-[#740D2B] text-[#FAF5EB] border border-[#C9A46A]/60 text-[9.5px] uppercase tracking-[0.16em] font-semibold">
                3D
              </span>
            )}
            {product.rotationFrames && product.rotationFrames.length > 0 && (
              <span className="px-2 py-1 bg-[#740D2B] text-[#FAF5EB] border border-[#C9A46A]/60 text-[9.5px] uppercase tracking-[0.16em] font-semibold">
                360°
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="w-8 h-8 flex items-center justify-center bg-[#FAF5EB]/92 border border-[#C9A46A]/55 text-[#740D2B] hover:bg-[#740D2B] hover:text-[#FAF5EB] transition-colors cursor-pointer"
          >
            <Heart
              size={14}
              className={isWishlisted ? 'fill-current' : ''}
            />
          </button>
        </div>
      </div>

      {/* Editorial Product Copy */}
      <div className="flex-1 flex flex-col justify-between p-4 sm:p-5 bg-[#FAF5EB]">
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#740D2B] font-medium">
            {product.collectionName}
          </p>
          <h3 className="mt-1 font-display text-[1.15rem] sm:text-[1.28rem] font-semibold text-[#211817] leading-snug group-hover:text-[#740D2B] transition-colors">
            {product.name}
          </h3>
          <div className="mt-2 flex items-center gap-2 text-xs text-[#5A4A46]">
            <span
              className="w-2.5 h-2.5 rounded-full border border-[#740D2B]/30 shrink-0"
              style={{ backgroundColor: defaultMetal.swatchHex }}
            />
            <span className="truncate">{defaultMetal.label}</span>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#C9A46A]/30 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExplore(product.slug);
            }}
            className="inline-flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.16em] text-[#740D2B] font-medium hover:underline cursor-pointer"
          >
            <span>Explore Jewellery</span>
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
};
