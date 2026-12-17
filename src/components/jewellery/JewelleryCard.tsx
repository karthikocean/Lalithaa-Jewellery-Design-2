import React from 'react';
import { Eye, Heart } from 'lucide-react';
import type { JewelleryProduct } from '../../data/jewellery';
import { CutoutImg } from '../common/CutoutImg';

interface JewelleryCardProps {
  product: JewelleryProduct;
  isWishlisted: boolean;
  onInspect: (product: JewelleryProduct) => void;
  onToggleWishlist: (productId: string) => void;
}

export const JewelleryCard: React.FC<JewelleryCardProps> = ({
  product,
  isWishlisted,
  onInspect,
  onToggleWishlist,
}) => {
  return (
    <div className="group bg-[#FFF9F0] border border-[#C49A55]/45 p-4 flex flex-col justify-between transition-all hover:border-[#800D2B]/60">
      <div className="relative h-52 flex items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#FFFFFF_0%,#FBF4E9_70%,#F2E4CE_100%)] mb-3 overflow-hidden">
        <CutoutImg
          src={product.image}
          removeBackdrop={product.removeBackdrop}
          alt={product.name}
          loading="lazy"
          className="relative z-10 max-h-44 w-auto object-contain transition-transform duration-500 group-hover:scale-108 drop-shadow-[0_10px_18px_rgba(33,24,23,0.14)]"
        />
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={`Toggle wishlist for ${product.name}`}
          className="absolute top-2 right-2 z-20 p-1.5 rounded-full bg-[#FFF9F0]/90 border border-[#C49A55]/40 text-[#490619] hover:text-[#800D2B] cursor-pointer"
        >
          <Heart size={14} className={isWishlisted ? 'fill-[#800D2B] text-[#800D2B]' : ''} />
        </button>
      </div>

      <div>
        <span className="text-[10.5px] uppercase tracking-[0.22em] text-[#800D2B]">
          {product.categoryLabel}
        </span>
        <h3 className="font-display text-lg font-semibold text-[#490619] leading-snug mt-0.5">
          {product.name}
        </h3>
        <p className="text-xs text-[#5A4A46] mt-1.5 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onInspect(product)}
        className="mt-4 w-full btn-burgundy rounded-full py-2 px-4 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Eye size={13} />
        <span>Inspect Piece</span>
      </button>
    </div>
  );
};
