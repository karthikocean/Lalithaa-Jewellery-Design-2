import React from 'react';
import SocialCards, { type CardItem } from '@/components/ui/card-fan-carousel';
import { JEWELLERY_PRODUCTS, type JewelleryProduct } from '../../data/jewellery';

interface JewelShowcaseSectionProps {
  onSelectProduct: (product: JewelleryProduct) => void;
}

const SHOWCASE_CARDS: CardItem[] = [
  {
    imgUrl: '/assets/categories/diamond-necklace.png',
    title: 'Floral Diamond V-Necklace',
    category: 'Necklaces',
    productId: 'floral-diamond-necklace',
  },
  {
    imgUrl: '/assets/categories/diamond-earring.png',
    title: 'Floral Diamond Drop Earrings',
    category: 'Earrings',
    productId: 'floral-diamond-earrings',
  },
  {
    imgUrl: '/assets/categories/diamond-halo-ring.png',
    title: 'Diamond Halo Solitaire Ring',
    category: 'Rings',
    productId: 'diamond-halo-ring',
  },
  {
    imgUrl: encodeURI('/assets/decorations/Ornate Diamond Floral Bangle-1.png'),
    title: 'Ornate Diamond Floral Bangle',
    category: 'Bangles',
    productId: 'ornate-diamond-floral-bangle',
  },
  {
    imgUrl: '/assets/categories/diamond-bracelet.png',
    title: 'Diamond Floral Tennis Bracelet',
    category: 'Bracelets',
    productId: 'diamond-tennis-bracelet',
  },
  {
    imgUrl: '/assets/categories/diamond-floral-ring.png',
    title: 'Lotus Floral Diamond Ring',
    category: 'Rings',
    productId: 'floral-diamond-ring',
  },
  {
    imgUrl: '/assets/categories/diamond-set.png',
    title: 'Celestial Bridal Diamond Suite',
    category: 'Bridal Sets',
    productId: 'celestial-diamond-bridal-set',
  },
  {
    imgUrl: encodeURI('/assets/decorations/Ornate Diamond Floral Cuff Bracelet-4.png'),
    title: 'Signature Diamond Cuff Bangle',
    category: 'Bangles',
    productId: 'ornate-diamond-floral-bangle',
  },
];

export const JewelShowcaseSection: React.FC<JewelShowcaseSectionProps> = ({
  onSelectProduct,
}) => {
  const handleCardSelect = (card: CardItem) => {
    const match = JEWELLERY_PRODUCTS.find((p) => p.id === card.productId);
    if (match) onSelectProduct(match);
  };

  return (
    <section
      id="jewel-showcase"
      className="relative overflow-hidden paper-surface py-16 sm:py-20 border-b border-[#C49A55]/25"
    >
      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="text-center mb-4 sm:mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#C49A55]" />
            <span className="font-body text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#490619] font-medium">
              INTERACTIVE GALLERY
            </span>
            <span className="h-[1px] w-8 bg-[#C49A55]" />
          </div>

          <h2 className="leading-none">
            <span className="font-display text-[2.35rem] sm:text-[3.05rem] font-semibold text-[#490619]">
              Signature{' '}
            </span>
            <span className="font-script text-[2.85rem] sm:text-[3.65rem] text-[#800D2B] font-normal">
              Jewels
            </span>
          </h2>

          <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] text-[#5A4A46] max-w-lg mx-auto">
            Hover any card to inspect its elevation or cycle through our diamond &amp; bangle creations.
          </p>
        </div>

        {/* Integrated Card Fan Carousel */}
        <SocialCards cards={SHOWCASE_CARDS} onCardClick={handleCardSelect} />
      </div>
    </section>
  );
};
