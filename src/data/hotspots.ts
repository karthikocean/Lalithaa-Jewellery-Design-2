export interface HeroHotspot {
  id: string;
  productId: string;
  label: string;
  /** Normalized percentage X coordinate relative to hero-model.png (1448x1086) */
  xPercent: number;
  /** Normalized percentage Y coordinate relative to hero-model.png (1448x1086) */
  yPercent: number;
  tooltipSide?: 'top' | 'left' | 'right' | 'bottom';
}

export const HERO_HOTSPOTS: HeroHotspot[] = [
  {
    id: 'hotspot-earrings',
    productId: 'floral-diamond-earrings',
    label: 'Floral Diamond Drop Earrings',
    xPercent: 41.7,
    yPercent: 33.4,
    tooltipSide: 'left',
  },
  {
    id: 'hotspot-necklace',
    productId: 'floral-diamond-necklace',
    label: 'Floral Diamond Necklace with Teardrop Pendant',
    xPercent: 46.7,
    yPercent: 59.5,
    tooltipSide: 'left',
  },
  {
    id: 'hotspot-bracelet',
    productId: 'diamond-tennis-bracelet',
    label: 'Diamond Tennis Bracelet',
    xPercent: 55.2,
    yPercent: 80.5,
    tooltipSide: 'bottom',
  },
  {
    id: 'hotspot-halo-ring',
    productId: 'diamond-halo-ring',
    label: 'Diamond Halo Ring',
    xPercent: 73.1,
    yPercent: 66.2,
    tooltipSide: 'right',
  },
  {
    id: 'hotspot-floral-ring',
    productId: 'floral-diamond-ring',
    label: 'Floral Diamond Ring',
    xPercent: 73.3,
    yPercent: 70.6,
    tooltipSide: 'right',
  },
];
