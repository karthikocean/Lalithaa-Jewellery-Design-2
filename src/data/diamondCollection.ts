export type CollectionCategory =
  | 'rings'
  | 'bracelets'
  | 'necklaces'
  | 'bangles'
  | 'earrings'
  | 'pendants'
  | 'chokers'
  | 'cuffs';

export type MetalOptionId = 'white-gold' | 'yellow-gold' | 'rose-gold' | 'platinum';

export interface MetalOption {
  id: MetalOptionId;
  label: string;
  swatchHex: string;
  metalColor: string;
}

export type GalleryAnglePreset = 'left-45' | 'right-45' | 'side' | 'rear' | 'top';

export interface ProductGallerySlide {
  id: string;
  label: string;
  caption: string;
  src: string;
  /** Real 3D studio angle captured from the product's GLB model when applicable */
  anglePreset?: GalleryAnglePreset;
}

export interface ProductAccordionData {
  jewelleryDetails: string[];
  diamondSpecifications: string[];
  metalSpecifications: string[];
  certification: string[];
  jewelleryCare: string[];
}

export interface DiamondCollectionProduct {
  id: string;
  slug: string;
  sku: string;
  collectionName: string;
  name: string;
  category: CollectionCategory;
  categoryLabel: string;
  shortDescription: string;
  editorialNarrative: string;
  craftNote: string;
  image: string;
  /** True when studio photo has a solid black/ivory background that should be keyed transparent */
  removeBackdrop?: boolean;
  /** Optional isolated transparent cutout specifically tailored for AI Virtual Try-On */
  tryOnImage?: string;
  modelImage: string;
  modelVideo?: string;
  modelUrl?: string;
  /** Optional 3D GLB used specifically for realistic 3D Virtual Try-On */
  tryOnModelUrl?: string;
  /** True when product should present the interactive 3D GLB viewer tab by default */
  enable3D?: boolean;
  /** Ordered multi-angle frame URLs for real photography 360° rotation */
  rotationFrames?: string[];
  defaultMetalId: MetalOptionId;
  availableMetals: MetalOption[];
  sizeType: 'ring' | 'bracelet' | 'bangle' | 'none';
  sizeOptions: string[];
  diamondShape: string;
  settingStyle: string;
  certificationInfo: string;
  availabilityInfo: string;
  finerDetails: {
    facetTitle: string;
    facetCaption: string;
    facetImage: string;
    craftTitle: string;
    craftCaption: string;
    craftImage: string;
  };
  accordions: ProductAccordionData;
  gallery: ProductGallerySlide[];
  complementarySlugs: string[];
  relatedSlugs: string[];
}

export const METAL_CATALOG: Record<MetalOptionId, MetalOption> = {
  'white-gold': {
    id: 'white-gold',
    label: '18K White Gold',
    swatchHex: '#ECE9E2',
    metalColor: '#F2EFE9',
  },
  'yellow-gold': {
    id: 'yellow-gold',
    label: '18K Yellow Gold',
    swatchHex: '#D6A647',
    metalColor: '#E6B752',
  },
  'rose-gold': {
    id: 'rose-gold',
    label: '18K Rose Gold',
    swatchHex: '#D68D75',
    metalColor: '#E1967E',
  },
  platinum: {
    id: 'platinum',
    label: 'Platinum 950',
    swatchHex: '#D6DCE3',
    metalColor: '#E4E9EF',
  },
};

function buildGallery(
  productImage: string,
  macroImage: string,
  craftImage: string,
  modelImage: string,
  productName: string
): ProductGallerySlide[] {
  return [
    {
      id: 'front',
      label: 'Front Product View',
      caption: `${productName} — Front Studio Presentation`,
      src: productImage,
    },
    {
      id: 'left-45',
      label: 'Left 45° View',
      caption: `${productName} — Left 45° Three-Quarter Angle`,
      src: productImage,
      anglePreset: 'left-45',
    },
    {
      id: 'right-45',
      label: 'Right 45° View',
      caption: `${productName} — Right 45° Three-Quarter Angle`,
      src: productImage,
      anglePreset: 'right-45',
    },
    {
      id: 'side',
      label: 'Side Profile',
      caption: `${productName} — Sculpted Side Gallery Profile`,
      src: productImage,
      anglePreset: 'side',
    },
    {
      id: 'rear',
      label: 'Rear View',
      caption: `${productName} — Inner Filigree & Clasp Architecture`,
      src: productImage,
      anglePreset: 'rear',
    },
    {
      id: 'top',
      label: 'Top View',
      caption: `${productName} — Overhead Facet Symmetry`,
      src: productImage,
      anglePreset: 'top',
    },
    {
      id: 'macro-diamond',
      label: 'Diamond Macro Close-Up',
      caption: 'Close-Up View of Matched Faceted Diamond Proportions',
      src: macroImage,
    },
    {
      id: 'craft-detail',
      label: 'Craftsmanship Close-Up',
      caption: 'Hand-Finished Goldsmith Setting & Filigree Artistry',
      src: craftImage,
    },
    {
      id: 'on-model',
      label: 'Model Wearing',
      caption: `${productName} — Editorial Portrait on Model`,
      src: modelImage,
    },
    {
      id: 'packaging',
      label: 'Luxury Packaging',
      caption: 'Heirloom Burgundy Velvet & Champagne Gold Presentation Box',
      src: '/assets/collection/luxury-packaging.jpg',
    },
  ];
}

export const PRODUCT_01_360_FRAMES: string[] = Array.from(
  { length: 86 },
  (_, i) => `/assets/products-1/product-01-360/frame-${String(i + 1).padStart(2, '0')}.jpg`
);

export const DIAMOND_COLLECTION_PRODUCTS: DiamondCollectionProduct[] = [
  {
    id: 'eternal-solitaire-diamond-ring',
    slug: 'eternal-solitaire-diamond-ring',
    sku: 'LAL-RG-001',
    collectionName: 'Solitaire Signature',
    name: 'Eternal Solitaire Diamond Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    shortDescription:
      'A luminous round-cut diamond centerpiece held in four sculpted cathedral prongs above a slender micro-pavé diamond shoulder band.',
    editorialNarrative:
      'Conceived as an heirloom of singular clarity, the Eternal Solitaire frames its centerpiece above an open gallery so daylight enters through every lower pavilion facet.',
    craftNote:
      'Precision-balanced cathedral shoulders taper smoothly to keep the solitaire poised and comfortable from morning through evening.',
    image: '/assets/Wearings/diamond-ring.png',
    modelImage: '/assets/collection/model-eternity-ring.jpg',
    modelVideo: '/assets/Wearings/diamond-ring.mp4',
    modelUrl: '/models/eternal-solitaire-diamond-ring.glb',
    defaultMetalId: 'white-gold',
    availableMetals: [
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['platinum'],
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'ring',
    sizeOptions: ['10', '12', '14', '16', '18', 'Custom Fit'],
    diamondShape: 'Round Brilliant Cut',
    settingStyle: 'Four-Prong Cathedral & Micro-Pavé',
    certificationInfo: 'Independent lab & hallmark verification provided per selected stone.',
    availabilityInfo: 'Made to order • Private showroom & bespoke consultation available',
    finerDetails: {
      facetTitle: 'Table Symmetry & Light Return',
      facetCaption:
        'Elevated gallery windows allow ambient light to travel cleanly across the crown and pavilion facets.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Mirror-Burnished Prong Basket',
      craftCaption:
        'Each tapered claw is hand-contoured and burnished under magnification for a snag-free finish.',
      craftImage: '/assets/craftsmanship/craftsmanship.png',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Cathedral solitaire ring with micro-pavé shoulders',
        'Design profile: Comfort-fit interior band with open light-return basket',
        'Finish: Configurable metal & bespoke sizing at consultation',
      ],
      diamondSpecifications: [
        'Center shape: Round Brilliant',
        'Side accents: Matched micro-pavé round diamonds',
        'Proportions & grading: Verified per piece at showroom viewing',
      ],
      metalSpecifications: [
        'Selectable precious metals: 18K White Gold, Platinum 950, 18K Yellow Gold, or 18K Rose Gold',
        'Surface finish: Hand-applied mirror lustre',
      ],
      certification: [
        'Assay hallmarking and diamond dossier verified upon final commissioning',
      ],
      jewelleryCare: [
        'Store individually inside the lined burgundy velvet box when not worn.',
        'Gently cleanse in lukewarm water with soft bristles and pat dry with lint-free cloth.',
      ],
    },
    gallery: buildGallery(
      '/assets/Wearings/diamond-ring.png',
      '/assets/materials/diamonds.jpg',
      '/assets/craftsmanship/craftsmanship.png',
      '/assets/collection/model-eternity-ring.jpg',
      'Eternal Solitaire Diamond Ring'
    ),
    complementarySlugs: [
      'radiance-diamond-drop-earrings',
      'infinite-brilliance-tennis-bracelet',
      'celestial-diamond-pendant',
    ],
    relatedSlugs: [
      'rose-gold-floral-halo-diamond-ring',
      'forever-diamond-eternity-ring',
      'infinite-brilliance-tennis-bracelet',
      'celestial-diamond-pendant',
    ],
  },
  {
    id: 'rose-gold-floral-halo-diamond-ring',
    slug: 'rose-gold-floral-halo-diamond-ring',
    sku: 'LAL-RG-017',
    collectionName: 'Celestial Rosettes',
    name: 'Rose Gold Triple-Pavé Floral Halo Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    shortDescription:
      'An 18K rose-gold statement ring showcasing a blooming floral diamond halo atop a sculptural triple-row micro-pavé band with pierced inner gallery.',
    editorialNarrative:
      'Crafted to sparkle from every angle, three luminous diamond ribbons converge toward a raised seven-stone floral rosette halo, finished with hand-pierced filigree along the inner shank.',
    craftNote:
      'Inspect all 86 studio-captured angles in full 360° rotation to appreciate the triple-tier pavé alignment and sculpted under-gallery.',
    image: '/assets/products-1/product-01-360/frame-22.jpg',
    modelImage: '/assets/collection/model-eternity-ring.jpg',
    tryOnModelUrl: '/assets/products-3d/rose-gold-diamond-ring.glb',
    rotationFrames: PRODUCT_01_360_FRAMES,
    defaultMetalId: 'rose-gold',
    availableMetals: [
      METAL_CATALOG['rose-gold'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['yellow-gold'],
    ],
    sizeType: 'ring',
    sizeOptions: ['10', '12', '14', '16', '18', 'Custom Fit'],
    diamondShape: 'Floral Cluster & Triple-Row Pavé',
    settingStyle: 'Raised Halo Rosette & Split Triple Shank',
    certificationInfo: 'Independent diamond grading & BIS hallmark verification provided per piece.',
    availabilityInfo: 'Interactive 360° Studio Edition • Private showroom viewing available',
    finerDetails: {
      facetTitle: 'Blooming Seven-Stone Floral Rosette',
      facetCaption:
        'A tightly clustered round diamond flower sits within a delicate micro-pavé halo for uninterrupted brilliance.',
      facetImage: '/assets/products-1/product-01-360/frame-43.jpg',
      craftTitle: 'Pierced Filigree Triple-Band Gallery',
      craftCaption:
        'Precision-carved heart and arch apertures line the inner rose-gold shank, allowing light to illuminate every pavé diamond.',
      craftImage: '/assets/products-1/product-01-360/frame-01.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Triple-row pavé diamond band crowned with a raised circular floral halo',
        'Inner gallery: Hand-pierced openwork filigree along the shank profile',
        '360° Showcase: Captured across 86 real studio angles',
      ],
      diamondSpecifications: [
        'Center motif: Multi-stone floral diamond rosette inside micro-pavé halo',
        'Band: Three graduated rows of calibrated round brilliant melee diamonds',
      ],
      metalSpecifications: [
        'Signature finish: 18K Rose Gold (also configurable in White Gold or Yellow Gold)',
        'Interior: High-polish comfort-fit curved shank',
      ],
      certification: [
        'BIS assay hallmark and independent gemological dossier supplied at commissioning',
      ],
      jewelleryCare: [
        'Store separately in its velvet ring slot to protect the raised floral halo.',
        'Clean gently with lukewarm water and a soft brush to preserve open-gallery sparkle.',
      ],
    },
    gallery: [
      {
        id: 'front',
        label: '3/4 Studio View',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — 3/4 Studio Angle',
        src: '/assets/products-1/product-01-360/frame-22.jpg',
      },
      {
        id: 'left-45',
        label: 'Profile 45° View',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — 45° Gallery View',
        src: '/assets/products-1/product-01-360/frame-12.jpg',
      },
      {
        id: 'right-45',
        label: 'Right 45° View',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — Right Three-Quarter Angle',
        src: '/assets/products-1/product-01-360/frame-65.jpg',
      },
      {
        id: 'side',
        label: 'Top Band Profile',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — Triple Pavé Row Alignment',
        src: '/assets/products-1/product-01-360/frame-43.jpg',
      },
      {
        id: 'rear',
        label: 'Inner Gallery View',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — Pierced Filigree Shank',
        src: '/assets/products-1/product-01-360/frame-01.jpg',
      },
      {
        id: 'top',
        label: 'Halo Crown View',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — Raised Halo Crown',
        src: '/assets/products-1/product-01-360/frame-54.jpg',
      },
      {
        id: 'macro-diamond',
        label: 'Diamond Macro Close-Up',
        caption: 'Close-Up of Triple-Row Pavé & Floral Halo Cluster',
        src: '/assets/products-1/product-01-360/frame-43.jpg',
      },
      {
        id: 'craft-detail',
        label: 'Craftsmanship Close-Up',
        caption: 'Sculpted Openwork Rose-Gold Shank Gallery',
        src: '/assets/products-1/product-01-360/frame-86.jpg',
      },
      {
        id: 'on-model',
        label: 'Model Wearing',
        caption: 'Rose Gold Triple-Pavé Floral Halo Ring — Editorial Portrait on Model',
        src: '/assets/collection/model-eternity-ring.jpg',
      },
      {
        id: 'packaging',
        label: 'Luxury Packaging',
        caption: 'Heirloom Burgundy Velvet & Champagne Gold Presentation Box',
        src: '/assets/collection/luxury-packaging.jpg',
      },
    ],
    complementarySlugs: [
      'radiance-diamond-drop-earrings',
      'infinite-brilliance-tennis-bracelet',
      'celestial-diamond-pendant',
    ],
    relatedSlugs: [
      'eternal-solitaire-diamond-ring',
      'forever-diamond-eternity-ring',
      'emerald-floral-gold-ring',
      'rose-gold-emerald-halo-ring',
    ],
  },
  {
    id: 'emerald-floral-gold-ring',
    slug: 'emerald-floral-gold-ring',
    sku: 'LAL-RG-018',
    collectionName: 'Royal Bridal Heritage',
    name: 'Emerald Floral Gold Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    shortDescription:
      'An 18K yellow-gold split-shoulder pavé ring crowned with an elevated floral cluster of marquise green emeralds and luminous white diamonds.',
    editorialNarrative:
      'Sculpted like a blooming garden crest, vibrant pear and marquise emeralds alternate with brilliant-cut diamonds in an open gallery basket that invites light from every facet.',
    craftNote:
      'Explore the full 3D model to inspect the tapered split-shank pavé shoulders and sculpted lotus prong basket from any angle.',
    image: '/assets/products-3d/emerald-floral-gold-ring.png',
    modelImage: '/assets/collection/model-eternity-ring.jpg',
    modelUrl: '/assets/products-3d/emerald-floral-gold-ring.glb',
    enable3D: true,
    defaultMetalId: 'yellow-gold',
    availableMetals: [
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'ring',
    sizeOptions: ['10', '12', '14', '16', '18', 'Custom Fit'],
    diamondShape: 'Marquise Emerald & Round Brilliant Floral',
    settingStyle: 'Elevated Floral Basket & Split Pavé Shank',
    certificationInfo: 'Gemological emerald origin & BIS hallmark verification provided per piece.',
    availabilityInfo: 'Interactive 3D Studio Model • Private showroom viewing available',
    finerDetails: {
      facetTitle: 'Alternating Emerald & Diamond Petals',
      facetCaption:
        'Deep verdant marquise emeralds radiate beside crisp white diamond petals around a luminous center crown.',
      facetImage: '/assets/materials/emeralds.jpg',
      craftTitle: 'Cathedral Split-Shank Pavé',
      craftCaption:
        'Slender 18K yellow-gold shoulders split gracefully beneath the floral gallery, lined with calibrated pavé stones.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Elevated floral emerald and diamond cluster ring on split pavé band',
        '3D Showcase: Full interactive GLB geometry with orbit, zoom, and angle presets',
      ],
      diamondSpecifications: [
        'Center & petals: Round brilliant centerpiece with alternating marquise emeralds & diamonds',
        'Band accents: Micro-pavé diamonds along the upper split shoulders',
      ],
      metalSpecifications: [
        'Signature finish: 18K Yellow Gold',
        'Gallery: Open-worked floral prong basket for natural light entry',
      ],
      certification: [
        'Independent emerald, diamond, and BIS hallmark dossier supplied at commissioning',
      ],
      jewelleryCare: [
        'Store separately in its velvet ring slot; wipe gently with soft chamois and avoid ultrasonic baths.',
      ],
    },
    gallery: buildGallery(
      '/assets/products-3d/emerald-floral-gold-ring.png',
      '/assets/materials/emeralds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-eternity-ring.jpg',
      'Emerald Floral Gold Ring'
    ),
    complementarySlugs: [
      'heritage-diamond-bangles',
      'pearl-blossom-diamond-jhumkas',
      'emerald-lotus-bridal-haar',
    ],
    relatedSlugs: [
      'rose-gold-emerald-halo-ring',
      'rose-gold-cathedral-halo-diamond-ring',
      'eternal-solitaire-diamond-ring',
      'rose-gold-floral-halo-diamond-ring',
    ],
  },
  {
    id: 'rose-gold-cathedral-halo-diamond-ring',
    slug: 'rose-gold-cathedral-halo-diamond-ring',
    sku: 'LAL-RG-019',
    collectionName: 'Celestial Rosettes',
    name: 'Rose Gold Cathedral Halo Diamond Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    shortDescription:
      'An 18K rose-gold triple-row pavé diamond ring crowned with a raised circular floral diamond halo over a sculpted cathedral gallery.',
    editorialNarrative:
      'Three luminous ribbons of hand-set diamonds sweep upward toward an elevated rosette crown, accented along both band flanks with delicate bezel-set diamond dots.',
    craftNote:
      'Rotate the live 3D model to examine the architectural cathedral gallery beneath the halo and the triple-tier pavé alignment.',
    image: '/assets/products-3d/rose-gold-diamond-ring.png',
    modelImage: '/assets/collection/model-eternity-ring.jpg',
    modelUrl: '/assets/products-3d/rose-gold-diamond-ring.glb',
    enable3D: true,
    defaultMetalId: 'rose-gold',
    availableMetals: [
      METAL_CATALOG['rose-gold'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['yellow-gold'],
    ],
    sizeType: 'ring',
    sizeOptions: ['10', '12', '14', '16', '18', 'Custom Fit'],
    diamondShape: 'Round Brilliant Rosette & Triple Pavé',
    settingStyle: 'Elevated Cathedral Halo & Bezel-Dotted Band',
    certificationInfo: 'Independent diamond grading & BIS hallmark verification provided per piece.',
    availabilityInfo: 'Interactive 3D Studio Model • Private showroom viewing available',
    finerDetails: {
      facetTitle: 'Elevated Cathedral Rosette Crown',
      facetCaption:
        'A sculpted four-strut rose-gold cathedral basket lifts the diamond halo cleanly above the triple-row shank.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Triple-Tier Pavé & Side Gallery Dots',
      craftCaption:
        'Three rows of brilliant-cut melee diamonds meet flush-set side profile diamonds for brilliance from every angle.',
      craftImage: '/assets/craftsmanship/craftsmanship.png',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Wide triple-row pavé band with elevated circular floral halo',
        '3D Showcase: Full interactive GLB geometry with orbit, zoom, and angle presets',
      ],
      diamondSpecifications: [
        'Crown: Round floral cluster inside micro-pavé circular halo',
        'Shank: Triple-row calibrated round diamonds with flush side accents',
      ],
      metalSpecifications: [
        'Signature finish: 18K Rose Gold',
        'Interior: Smooth comfort-fit inner band profile',
      ],
      certification: [
        'BIS assay hallmark and diamond dossier verified upon commissioning',
      ],
      jewelleryCare: [
        'Store individually inside a lined ring compartment and cleanse softly with warm water and soft brush.',
      ],
    },
    gallery: buildGallery(
      '/assets/products-3d/rose-gold-diamond-ring.png',
      '/assets/materials/diamonds.jpg',
      '/assets/craftsmanship/craftsmanship.png',
      '/assets/collection/model-eternity-ring.jpg',
      'Rose Gold Cathedral Halo Diamond Ring'
    ),
    complementarySlugs: [
      'radiance-diamond-drop-earrings',
      'infinite-brilliance-tennis-bracelet',
      'celestial-diamond-pendant',
    ],
    relatedSlugs: [
      'rose-gold-floral-halo-diamond-ring',
      'rose-gold-emerald-halo-ring',
      'emerald-floral-gold-ring',
      'eternal-solitaire-diamond-ring',
    ],
  },
  {
    id: 'rose-gold-emerald-halo-ring',
    slug: 'rose-gold-emerald-halo-ring',
    sku: 'LAL-RG-020',
    collectionName: 'Royal Bridal Heritage',
    name: 'Rose Gold Emerald Halo Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    shortDescription:
      'An 18K rose-gold split-shank cocktail ring centering a step-cut octagonal green emerald within a tiered double diamond pavé halo.',
    editorialNarrative:
      'Architectural step-cut clarity meets romantic rose-gold warmth as four sculpted claw prongs elevate a verdant emerald above an airy openwork double-halo gallery.',
    craftNote:
      'Inspect the 3D model from side and top presets to admire the tiered double diamond halo and pierced under-gallery.',
    image: '/assets/products-3d/rose-gold-emerald-halo-ring.png',
    modelImage: '/assets/collection/model-eternity-ring.jpg',
    modelUrl: '/assets/products-3d/rose-gold-emerald-halo-ring.glb',
    enable3D: true,
    defaultMetalId: 'rose-gold',
    availableMetals: [
      METAL_CATALOG['rose-gold'],
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
    ],
    sizeType: 'ring',
    sizeOptions: ['10', '12', '14', '16', '18', 'Custom Fit'],
    diamondShape: 'Octagon Step-Cut Emerald & Double Pavé Halo',
    settingStyle: 'Four-Prong Tiered Double Halo & Split Shank',
    certificationInfo: 'Gemological emerald origin & diamond dossier verified per piece.',
    availabilityInfo: 'Interactive 3D Studio Model • Private showroom viewing available',
    finerDetails: {
      facetTitle: 'Step-Cut Emerald & Tiered Halo',
      facetCaption:
        'A rich octagonal emerald sits poised inside twin stepped borders of round brilliant diamonds.',
      facetImage: '/assets/materials/emeralds.jpg',
      craftTitle: 'Openwork Architectural Basket',
      craftCaption:
        'Pierced rose-gold gallery struts support the broad rectangular double halo while keeping the ring balanced on the finger.',
      craftImage: '/assets/craftsmanship/craftsmanship.png',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Rectangular double-halo emerald cocktail ring with split rose-gold shank',
        '3D Showcase: Full interactive GLB geometry with orbit, zoom, and angle presets',
      ],
      diamondSpecifications: [
        'Centerpiece: Natural step-cut octagonal green emerald',
        'Halo: Inner and outer tiers of calibrated round brilliant diamonds',
      ],
      metalSpecifications: [
        'Signature finish: 18K Rose Gold',
        'Profile: Tapered split shoulders for poised balance',
      ],
      certification: [
        'Emerald origin report, diamond grading, and BIS hallmark delivered with piece',
      ],
      jewelleryCare: [
        'Clean gently with a soft lint-free cloth and lukewarm water; keep clear of ultrasonic cleaners.',
      ],
    },
    gallery: buildGallery(
      '/assets/products-3d/rose-gold-emerald-halo-ring.png',
      '/assets/materials/emeralds.jpg',
      '/assets/craftsmanship/craftsmanship.png',
      '/assets/collection/model-eternity-ring.jpg',
      'Rose Gold Emerald Halo Ring'
    ),
    complementarySlugs: [
      'heritage-diamond-bangles',
      'mughal-gold-diamond-emerald-necklace',
      'radiance-diamond-drop-earrings',
    ],
    relatedSlugs: [
      'emerald-floral-gold-ring',
      'rose-gold-cathedral-halo-diamond-ring',
      'forever-diamond-eternity-ring',
      'eternal-solitaire-diamond-ring',
    ],
  },
  {
    id: 'infinite-brilliance-tennis-bracelet',
    slug: 'infinite-brilliance-tennis-bracelet',
    sku: 'LAL-BR-002',
    collectionName: 'Celestial Rosettes',
    name: 'Infinite Brilliance Tennis Bracelet',
    category: 'bracelets',
    categoryLabel: 'Bracelets',
    shortDescription:
      'A continuous ribbon of floral diamond clusters articulated with precision-fitted gallery links and a concealed safety box clasp.',
    editorialNarrative:
      'Engineered to drape around the wrist like liquid light, twenty sculpted diamond rosettes flex effortlessly with every gesture.',
    craftNote:
      'Recessed underside galleries prevent twisting while maximizing scintillation across each matched cluster.',
    image: '/assets/Sparkling Diamond Floral Tennis Bracelet-3.png',
    modelImage: '/assets/collection/model-wrist-bracelet.jpg',
    modelVideo: '/assets/Wearings/bracelet.mp4',
    modelUrl: '/models/infinite-brilliance-tennis-bracelet.glb',
    defaultMetalId: 'white-gold',
    availableMetals: [
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['platinum'],
      METAL_CATALOG['yellow-gold'],
    ],
    sizeType: 'bracelet',
    sizeOptions: ['6.25"', '6.5"', '7.0"', '7.25"', 'Custom Length'],
    diamondShape: 'Round Brilliant Rosettes',
    settingStyle: 'Articulated Shared-Prong Cluster Links',
    certificationInfo: 'Independent diamond grading & hallmark documentation configurable per order.',
    availabilityInfo: 'Available for private viewing & custom wrist-length tailoring',
    finerDetails: {
      facetTitle: 'Continuous Floral Brilliance',
      facetCaption:
        'Each seven-stone rosette is calibrated in diameter so light travels seamlessly from link to link.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Fluid Box-Clasp Engineering',
      craftCaption:
        'Concealed tongue-and-groove clasp with twin safety latches blends invisibly into the floral rhythm.',
      craftImage: '/assets/materials/white-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Articulated floral-cluster tennis bracelet',
        'Closure: Integrated box clasp with dual figure-eight safety catches',
        'Wearing comfort: Low-profile wrist drape resistant to flipping',
      ],
      diamondSpecifications: [
        'Arrangement: Seven-stone floral cluster links',
        'Cut geometry: Round brilliant calibrated melee',
        'Matching: Uniform colour and clarity sorted by master gemologists',
      ],
      metalSpecifications: [
        'Available options: 18K White Gold, Platinum 950, or 18K Yellow Gold',
        'Inner gallery: Smooth-edge hand-polished links',
      ],
      certification: [
        'Bespoke verification certificate and hallmark credentials supplied at delivery',
      ],
      jewelleryCare: [
        'Lay flat inside the satin-lined compartment to preserve link articulation.',
        'Inspect clasp tension annually at any Lalithaa showroom.',
      ],
    },
    gallery: buildGallery(
      '/assets/Sparkling Diamond Floral Tennis Bracelet-3.png',
      '/assets/materials/diamonds.jpg',
      '/assets/materials/white-gold.jpg',
      '/assets/collection/model-wrist-bracelet.jpg',
      'Infinite Brilliance Tennis Bracelet'
    ),
    complementarySlugs: [
      'eternal-solitaire-diamond-ring',
      'radiance-diamond-drop-earrings',
      'celestial-diamond-pendant',
    ],
    relatedSlugs: [
      'aurora-diamond-cuff-bracelet',
      'heritage-diamond-bangles',
      'eternal-solitaire-diamond-ring',
      'radiance-diamond-drop-earrings',
    ],
  },
  {
    id: 'heritage-diamond-bangles',
    slug: 'heritage-diamond-bangles',
    sku: 'LAL-BG-004',
    collectionName: 'Royal Bridal Heritage',
    name: 'Heritage Diamond Bangles',
    category: 'bangles',
    categoryLabel: 'Bangles',
    shortDescription:
      'A matched pair of richly sculpted yellow-gold kadas woven with floral diamond medallions, filigree scrollwork, and twin pavé edges.',
    editorialNarrative:
      'Honoring heirloom goldsmithing passed through generations, each bangle pairs lacy inner filigree with crisp contemporary diamond symmetry.',
    craftNote:
      'Rounded interior comfort sleeves allow effortless stacking beside heirloom gold bangles and festive silks.',
    image: '/assets/Wearings/Bangles.png',
    tryOnImage: encodeURI('/assets/decorations/Ornate Diamond Floral Bangle-1.png'),
    modelImage: '/assets/collection/model-wrist-bracelet.jpg',
    modelVideo: '/assets/Wearings/Bangles.mp4',
    modelUrl: '/models/heritage-diamond-bangles.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'bangle',
    sizeOptions: ['2.2 Anna', '2.4 Anna', '2.6 Anna', '2.8 Anna', 'Custom Diameter'],
    diamondShape: 'Round Brilliant Medallions',
    settingStyle: 'Pierced Filigree & Twin Pavé Border',
    certificationInfo: 'Assay hallmark & diamond verification report configurable upon order.',
    availabilityInfo: 'Bespoke pair sizing • Private showroom preview',
    finerDetails: {
      facetTitle: '360° Floral Medallion Rhythm',
      facetCaption:
        'Diamond rosettes and pavé rails wrap seamlessly around the outer cylinder with zero visual break.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Heirloom Yellow-Gold Filigree',
      craftCaption:
        'Hand-burnished gold interiors and carved vine scrollwork give sculptural depth from every angle.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Offering: Matched pair of heritage diamond filigree bangles',
        'Design: Pierced vine lattice with raised floral medallions',
        'Wrist sizes: 2.2 to 2.8 Anna and bespoke sizing',
      ],
      diamondSpecifications: [
        'Cut: Calibrated round brilliant diamonds across rosettes & twin rails',
        'Light entry: Perforated inner gallery for back illumination',
      ],
      metalSpecifications: [
        'Available metals: 18K Yellow Gold, 18K White Gold, or 18K Rose Gold',
        'Profile: Comfort-rolled inner edge',
      ],
      certification: [
        'Hallmarked metal stamp and diamond quality documentation upon verification',
      ],
      jewelleryCare: [
        'Slide gently over the hand without twisting the filigree rails.',
        'Wrap individually in soft cloth pouches inside the storage box.',
      ],
    },
    gallery: buildGallery(
      '/assets/Wearings/Bangles.png',
      '/assets/materials/diamonds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-wrist-bracelet.jpg',
      'Heritage Diamond Bangles'
    ),
    complementarySlugs: [
      'royal-emerald-bridal-necklace',
      'pearl-blossom-diamond-jhumkas',
      'forever-diamond-eternity-ring',
    ],
    relatedSlugs: [
      'aurora-diamond-cuff-bracelet',
      'infinite-brilliance-tennis-bracelet',
      'royal-emerald-bridal-necklace',
      'imperial-diamond-choker',
    ],
  },
  {
    id: 'pearl-blossom-diamond-jhumkas',
    slug: 'pearl-blossom-diamond-jhumkas',
    sku: 'LAL-ER-005',
    collectionName: 'Temple Renaissance',
    name: 'Pearl Blossom Diamond Jhumkas',
    category: 'earrings',
    categoryLabel: 'Earrings',
    shortDescription:
      'Blossom-shaped diamond studs suspending intricately latticed jhumka domes finished with cascading lustrous pearl drops.',
    editorialNarrative:
      'Bridging classic South Indian temple bell silhouette with airy rose-gold filigree, each jhumka moves gracefully with delicate pearl chimes.',
    craftNote:
      'Weight-balanced ear posts and cushioned backs ensure poised wear across full wedding celebrations.',
    image: '/assets/Wearings/earings.png',
    modelImage: '/assets/collection/model-drop-earrings.jpg',
    modelVideo: '/assets/Wearings/earings.mp4',
    modelUrl: '/models/pearl-blossom-diamond-jhumkas.glb',
    defaultMetalId: 'rose-gold',
    availableMetals: [
      METAL_CATALOG['rose-gold'],
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Round & Marquise Blossom Studs',
    settingStyle: 'Articulated Filigree Dome & Pearl Fringes',
    certificationInfo: 'Hallmark & gemological verification dossier available per commission.',
    availabilityInfo: 'Available for private viewing & bespoke pearl pairing',
    finerDetails: {
      facetTitle: 'Six-Petal Blossom Illumination',
      facetCaption:
        'Marquise and round diamonds crown the earlobe stud with crisp floral brilliance.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Latticed Rose-Gold Bell Dome',
      craftCaption:
        'Open-worked filigree arches keep the jhumka remarkably featherlight despite heirloom proportions.',
      craftImage: '/assets/craftsmanship/craftsmanship.png',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Traditional floral diamond stud & bell jhumka pair',
        'Accent: Hand-strung luminous freshwater pearl fringes',
        'Backing: Secure post-and-push luxury ear clutch',
      ],
      diamondSpecifications: [
        'Stud motif: Six-petal floral diamond cluster',
        'Bell collar: Micro-pavé diamond ring circling the dome rim',
      ],
      metalSpecifications: [
        'Available metals: 18K Rose Gold, 18K Yellow Gold, or 18K White Gold',
        'Construction: Hollow pierced lattice for balanced weight',
      ],
      certification: [
        'Pearl, diamond, and hallmark inspection certificate available upon verification',
      ],
      jewelleryCare: [
        'Apply fragrance and hairspray prior to wearing to protect pearl lustre.',
        'Wipe pearls gently with a soft dry cotton cloth after wear.',
      ],
    },
    gallery: buildGallery(
      '/assets/Wearings/earings.png',
      '/assets/materials/diamonds.jpg',
      '/assets/craftsmanship/craftsmanship.png',
      '/assets/collection/model-drop-earrings.jpg',
      'Pearl Blossom Diamond Jhumkas'
    ),
    complementarySlugs: [
      'royal-emerald-bridal-necklace',
      'heritage-diamond-bangles',
      'imperial-diamond-choker',
    ],
    relatedSlugs: [
      'radiance-diamond-drop-earrings',
      'royal-emerald-bridal-necklace',
      'celestial-diamond-pendant',
      'heritage-diamond-bangles',
    ],
  },
  {
    id: 'celestial-diamond-pendant',
    slug: 'celestial-diamond-pendant',
    sku: 'LAL-PD-006',
    collectionName: 'Luminous Solitaires',
    name: 'Celestial Diamond Pendant',
    category: 'pendants',
    categoryLabel: 'Pendants',
    shortDescription:
      'A radiant sunburst halo pendant centered on a round brilliant solitaire with baguette rays and an articulated pear-cut diamond drop.',
    editorialNarrative:
      'Designed to rest effortlessly at the hollow of the throat, alternating tapered baguette rays and pavé petals frame a dazzling center diamond.',
    craftNote:
      'Concealed jump-ring bale lets the pendant glide smoothly along a diamond-cut chain without flipping.',
    image: '/assets/collection/pendant-studio.jpg',
    modelImage: '/assets/collection/model-diamond-pendant.jpg',
    modelUrl: '/models/celestial-diamond-pendant.glb',
    defaultMetalId: 'white-gold',
    availableMetals: [
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['platinum'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Round, Tapered Baguette & Pear Drop',
    settingStyle: 'Sunburst Halo & Articulated Drop',
    certificationInfo: 'Certified solitaire & halo dossier provided upon verification.',
    availabilityInfo: 'Made to order • Chain length configurable (16" or 18")',
    finerDetails: {
      facetTitle: 'Contrast of Baguette & Brilliant Cuts',
      facetCaption:
        'Crisp step-cut baguette rays radiate outward from the round centerpiece, catching architectural flashes of light.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Articulated Teardrop Suspension',
      craftCaption:
        'Precision hinged drop responds to every breath with gentle shimmering movement.',
      craftImage: '/assets/materials/white-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Sunburst halo pendant with suspended pear-cut drop',
        'Chain: Fine cable chain with adjustable length loop',
        'Occasion: Effortless transition from daytime silk to evening wear',
      ],
      diamondSpecifications: [
        'Center: Round brilliant diamond',
        'Halo: Tapered baguettes & pavé petal outer aura',
        'Drop: Three-prong pear-cut diamond solitaire',
      ],
      metalSpecifications: [
        'Selectable metals: 18K White Gold, Platinum 950, or 18K Rose Gold',
        'Chain clasp: Precision spring-ring lock',
      ],
      certification: [
        'Individual center diamond grading & metal hallmark confirmed at commissioning',
      ],
      jewelleryCare: [
        'Fasten clasp before storing to prevent fine chain tangles.',
        'Clean lightly with warm water and soft brush to keep rear gallery radiant.',
      ],
    },
    gallery: buildGallery(
      '/assets/collection/pendant-studio.jpg',
      '/assets/materials/diamonds.jpg',
      '/assets/materials/white-gold.jpg',
      '/assets/collection/model-diamond-pendant.jpg',
      'Celestial Diamond Pendant'
    ),
    complementarySlugs: [
      'radiance-diamond-drop-earrings',
      'infinite-brilliance-tennis-bracelet',
      'forever-diamond-eternity-ring',
    ],
    relatedSlugs: [
      'royal-emerald-bridal-necklace',
      'imperial-diamond-choker',
      'radiance-diamond-drop-earrings',
      'eternal-solitaire-diamond-ring',
    ],
  },
  {
    id: 'forever-diamond-eternity-ring',
    slug: 'forever-diamond-eternity-ring',
    sku: 'LAL-RG-007',
    collectionName: 'Solitaire Signature',
    name: 'Forever Diamond Eternity Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    shortDescription:
      'An unbroken 360-degree circle of calibrated round brilliant diamonds nestled inside low U-cut scalloped shared prongs.',
    editorialNarrative:
      'Symbolizing devotion without beginning or end, matched diamonds ring the entire circumference so brilliance shines from every angle of the hand.',
    craftNote:
      'Precision-carved U-shaped under-windows maximize light entry while keeping profile height sleek beside wedding bands.',
    image: '/assets/collection/eternity-ring-studio.jpg',
    modelImage: '/assets/collection/model-eternity-ring.jpg',
    modelUrl: '/models/forever-diamond-eternity-ring.glb',
    defaultMetalId: 'platinum',
    availableMetals: [
      METAL_CATALOG['platinum'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'ring',
    sizeOptions: ['10', '12', '14', '16', '18', 'Custom Fit'],
    diamondShape: 'Full-Circle Round Brilliant',
    settingStyle: 'Low-Profile U-Cut Shared Prongs',
    certificationInfo: 'Matched melee calibration & metal hallmark verified on commission.',
    availabilityInfo: 'Handcrafted to exact ring size • Private showroom preview',
    finerDetails: {
      facetTitle: '360° Matched Diamond Calibration',
      facetCaption:
        'Every stone around the band shares identical girdle diameter and table depth for seamless continuity.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Sculpted Scalloped Prong Gallery',
      craftCaption:
        'Open circular azures inside the platinum sleeve reflect light while maintaining smooth comfort on the skin.',
      craftImage: '/assets/materials/white-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Full-circle eternity ring band',
        'Stacking: Engineered to sit flush beside our Eternal Solitaire Ring',
        'Sizing note: Custom crafted to your exact ring size upon verification',
      ],
      diamondSpecifications: [
        'Stones: Full-circumference round brilliant diamonds',
        'Setting style: Low U-cut French scalloped prongs',
      ],
      metalSpecifications: [
        'Available metals: Platinum 950, 18K White Gold, 18K Yellow Gold, 18K Rose Gold',
        'Inner band: Perforated comfort-fit luxury gallery',
      ],
      certification: [
        'Certified diamond specifications and assay stamp provided at consultation',
      ],
      jewelleryCare: [
        'Avoid hard impact against stone counters to protect exposed outer girdles.',
        'Soak periodically in gentle warm cleanser to restore open-back sparkle.',
      ],
    },
    gallery: buildGallery(
      '/assets/collection/eternity-ring-studio.jpg',
      '/assets/materials/diamonds.jpg',
      '/assets/materials/white-gold.jpg',
      '/assets/collection/model-eternity-ring.jpg',
      'Forever Diamond Eternity Ring'
    ),
    complementarySlugs: [
      'eternal-solitaire-diamond-ring',
      'celestial-diamond-pendant',
      'infinite-brilliance-tennis-bracelet',
    ],
    relatedSlugs: [
      'eternal-solitaire-diamond-ring',
      'infinite-brilliance-tennis-bracelet',
      'celestial-diamond-pendant',
      'aurora-diamond-cuff-bracelet',
    ],
  },
  {
    id: 'radiance-diamond-drop-earrings',
    slug: 'radiance-diamond-drop-earrings',
    sku: 'LAL-ER-008',
    collectionName: 'Celestial Rosettes',
    name: 'Radiance Diamond Drop Earrings',
    category: 'earrings',
    categoryLabel: 'Earrings',
    shortDescription:
      'Radiant floral diamond ear studs suspending an articulated pear-cut diamond centerpiece framed inside a scalloped pavé halo.',
    editorialNarrative:
      'Designed to frame the jawline with fluid shimmer, each drop catches evening candlelight from both the six-petal blossom top and suspended pear cluster.',
    craftNote:
      'Double-articulated link keeps the drop suspended upright with effortless poise.',
    image: encodeURI('/assets/Ornate Diamond Floral Drop Earring-2.png'),
    modelImage: '/assets/collection/model-drop-earrings.jpg',
    modelUrl: '/models/radiance-diamond-drop-earrings.glb',
    defaultMetalId: 'white-gold',
    availableMetals: [
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['platinum'],
      METAL_CATALOG['yellow-gold'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Pear Brilliant & Floral Round Clusters',
    settingStyle: 'Articulated Blossom & Halo Drop',
    certificationInfo: 'Pair matching & diamond grading verified upon request.',
    availabilityInfo: 'Available for showroom preview & bespoke commissioning',
    finerDetails: {
      facetTitle: 'Mirrored Left-Right Drop Symmetry',
      facetCaption:
        'Each floral petal and pear halo stone is mirror-paired across left and right earrings for harmonious balance.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Hidden Featherweight Gallery',
      craftCaption:
        'Delicate pierced backing reduces mass while amplifying ambient reflections.',
      craftImage: '/assets/materials/white-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Floral blossom stud with pear-cut halo drop',
        'Movement: Free-swinging center link for lively brilliance',
        'Closure: Secure luxury screw-back or push-post option',
      ],
      diamondSpecifications: [
        'Drop center: Faceted pear-shaped diamond cluster',
        'Halo & stud: Matched round and marquise diamond petals',
      ],
      metalSpecifications: [
        'Selectable finishes: 18K White Gold, Platinum 950, or 18K Yellow Gold',
      ],
      certification: [
        'Diamond & hallmark documentation verified during private consultation',
      ],
      jewelleryCare: [
        'Store in partitioned velvet slots so earring drops cannot rub.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/Ornate Diamond Floral Drop Earring-2.png'),
      '/assets/materials/diamonds.jpg',
      '/assets/materials/white-gold.jpg',
      '/assets/collection/model-drop-earrings.jpg',
      'Radiance Diamond Drop Earrings'
    ),
    complementarySlugs: [
      'imperial-diamond-choker',
      'eternal-solitaire-diamond-ring',
      'infinite-brilliance-tennis-bracelet',
    ],
    relatedSlugs: [
      'pearl-blossom-diamond-jhumkas',
      'celestial-diamond-pendant',
      'imperial-diamond-choker',
      'infinite-brilliance-tennis-bracelet',
    ],
  },
  {
    id: 'imperial-diamond-choker',
    slug: 'imperial-diamond-choker',
    sku: 'LAL-CH-009',
    collectionName: 'Royal Bridal Heritage',
    name: 'Imperial Diamond Choker',
    category: 'chokers',
    categoryLabel: 'Chokers',
    shortDescription:
      'A regal high-collar architectural choker woven from interlocking diamond lattice arches, marquise blooms, and graduated pear-cut drops.',
    editorialNarrative:
      'Crafted as a showpiece bridal collar, airy floral jaali metalwork drapes smoothly around the neck and sparkles brilliantly under celebratory lights.',
    craftNote:
      'Flexible hidden hinge joints allow the architectural collar to hug the neckline comfortably without rigidity.',
    image: '/assets/collection/imperial-choker-studio.jpg',
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/imperial-diamond-choker.glb',
    defaultMetalId: 'white-gold',
    availableMetals: [
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['platinum'],
      METAL_CATALOG['yellow-gold'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Marquise, Pear & Round Jaali Lattice',
    settingStyle: 'Bridal Articulated Collar & Fringe Drops',
    certificationInfo: 'Full bridal gemological verification dossier available per commission.',
    availabilityInfo: 'Private bridal suite viewing • Bespoke fit tailored',
    finerDetails: {
      facetTitle: 'Graduated Pear Fringe Curtain',
      facetCaption:
        'Twenty-seven individually articulated pear diamond drops swing softly along the lower collar edge.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Architectural Floral Jaali Framework',
      craftCaption:
        'Hand-soldered white-gold arches unite marquise blooms into a flexible lace-like bridal collar.',
      craftImage: '/assets/craftsmanship/craftsmanship.png',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Wide high-collar diamond lattice bridal choker',
        'Articulation: Multi-segment concealed hinges for supple neck contour',
        'Adjustment: Custom silk dori or precious metal extension links',
      ],
      diamondSpecifications: [
        'Cuts: Marquise blooms, round pavé arches, and graduated pear drops',
        'Selection: Color-coordinated bridal diamond parcel',
      ],
      metalSpecifications: [
        'Available metals: 18K White Gold, Platinum 950, or 18K Yellow Gold',
      ],
      certification: [
        'Complete bridal assay and diamond grading certificate upon commissioning',
      ],
      jewelleryCare: [
        'Lay completely flat in the bespoke bridal tray without folding the fringe drops.',
      ],
    },
    gallery: buildGallery(
      '/assets/collection/imperial-choker-studio.jpg',
      '/assets/materials/diamonds.jpg',
      '/assets/craftsmanship/craftsmanship.png',
      '/assets/collection/model-necklace-collar.jpg',
      'Imperial Diamond Choker'
    ),
    complementarySlugs: [
      'radiance-diamond-drop-earrings',
      'aurora-diamond-cuff-bracelet',
      'eternal-solitaire-diamond-ring',
    ],
    relatedSlugs: [
      'royal-emerald-bridal-necklace',
      'aurora-diamond-cuff-bracelet',
      'radiance-diamond-drop-earrings',
      'celestial-diamond-pendant',
    ],
  },
  {
    id: 'aurora-diamond-cuff-bracelet',
    slug: 'aurora-diamond-cuff-bracelet',
    sku: 'LAL-CF-010',
    collectionName: 'Temple Renaissance',
    name: 'Aurora Diamond Cuff Bracelet',
    category: 'cuffs',
    categoryLabel: 'Cuffs',
    shortDescription:
      'A bold open-cuff bracelet uniting twin pavé diamond borders, sculpted floral clusters, and crisp baguette dividers across a luminous wrist arc.',
    editorialNarrative:
      'Balancing architectural confidence with delicate Indian floral ornament, the Aurora Cuff slides effortlessly onto the wrist as a standalone statement piece.',
    craftNote:
      'Pierced inner filigree mirrors the floral lattice overhead while keeping the cuff airy and cool against the skin.',
    image: encodeURI('/assets/decorations/Ornate Diamond Floral Cuff Bracelet-4.png'),
    modelImage: '/assets/collection/model-wrist-bracelet.jpg',
    modelUrl: '/models/aurora-diamond-cuff-bracelet.glb',
    defaultMetalId: 'white-gold',
    availableMetals: [
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'bracelet',
    sizeOptions: ['Small (5.8"–6.2")', 'Medium (6.3"–6.7")', 'Large (6.8"–7.2")', 'Custom Cuff'],
    diamondShape: 'Marquise, Baguette & Round Pavé',
    settingStyle: 'Open Sculptural Floral Cuff',
    certificationInfo: 'Gemological report & hallmark credentials supplied upon verification.',
    availabilityInfo: 'Available for private consultation & bespoke cuff shaping',
    finerDetails: {
      facetTitle: 'Marquise & Baguette Interplay',
      facetCaption:
        'Crisp geometric baguettes punctuate soft floral diamond clusters for high-contrast evening sparkle.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Spring-Tension Open Ergonomics',
      craftCaption:
        'Calibrated inner thickness glides smoothly over the wrist bone without pinching.',
      craftImage: '/assets/materials/white-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Architectural open diamond cuff bracelet',
        'Inner detail: Signature Lalithaa pierced floral filigree',
        'Fit: Custom wrist shaping available in Small, Medium, Large',
      ],
      diamondSpecifications: [
        'Motif stones: Marquise petals, emerald-cut baguettes & pavé borders',
        'Finish: Uniform crown alignment under magnification',
      ],
      metalSpecifications: [
        'Selectable metals: 18K White Gold, 18K Yellow Gold, or 18K Rose Gold',
      ],
      certification: [
        'Hallmark & diamond verification provided upon final inspection',
      ],
      jewelleryCare: [
        'Place onto the side of the wrist gently rather than bending the open ends.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/decorations/Ornate Diamond Floral Cuff Bracelet-4.png'),
      '/assets/materials/diamonds.jpg',
      '/assets/materials/white-gold.jpg',
      '/assets/collection/model-wrist-bracelet.jpg',
      'Aurora Diamond Cuff Bracelet'
    ),
    complementarySlugs: [
      'imperial-diamond-choker',
      'radiance-diamond-drop-earrings',
      'forever-diamond-eternity-ring',
    ],
    relatedSlugs: [
      'infinite-brilliance-tennis-bracelet',
      'heritage-diamond-bangles',
      'imperial-diamond-choker',
      'radiance-diamond-drop-earrings',
    ],
  },
  {
    id: 'dual-tone-graduated-diamond-collar',
    slug: 'dual-tone-graduated-diamond-collar',
    sku: 'LAL-NK-011',
    collectionName: 'Luminous Solitaires',
    name: 'Dual-Tone Graduated Diamond Collar Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    shortDescription:
      'Graduated round brilliant diamonds individually cradled in warm yellow-gold baskets and crisp white-gold four-prong collets.',
    editorialNarrative:
      'Designed as an effortless statement collar, progressively scaled solitaires build radiant volume toward the center while articulating fluidly along the collarbone.',
    craftNote:
      'Dual-tone gallery collets pair effortlessly with both yellow-gold bangles and platinum solitaires.',
    image: encodeURI('/assets/products/Dual-Tone Graduated Diamond Collar Necklace.png'),
    removeBackdrop: true,
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/imperial-diamond-choker.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['platinum'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Graduated Round Brilliant',
    settingStyle: 'Dual-Tone Four-Prong Rivier Collets',
    certificationInfo: 'Independent diamond grading & dual-metal hallmark verified upon order.',
    availabilityInfo: 'Available for private showroom viewing & bespoke collar sizing',
    finerDetails: {
      facetTitle: 'Progressive Solitaire Graduation',
      facetCaption:
        'Precision-sorted round brilliant diamonds step smoothly in diameter from nape clasp to centerpiece.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Dual-Tone Gold Basketwork',
      craftCaption:
        'Mirror-polished white-gold prongs elevate each stone above sculpted 18K yellow-gold collets.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Classic rivier graduated diamond collar necklace',
        'Finish: Two-tone yellow gold baskets with white gold prongs',
        'Closure: Integrated box clasp with concealed safety catch',
      ],
      diamondSpecifications: [
        'Cuts: Matched round brilliant stones graduated cleanly',
        'Alignment: Balanced table angle to prevent outward flipping',
      ],
      metalSpecifications: [
        'Metals: Dual-tone 18K Yellow & White Gold options',
      ],
      certification: [
        'Complete diamond dossier and hallmark verified at commissioning',
      ],
      jewelleryCare: [
        'Store coiled flat inside its custom satin-lined velvet tray.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/products/Dual-Tone Graduated Diamond Collar Necklace.png'),
      '/assets/materials/diamonds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-necklace-collar.jpg',
      'Dual-Tone Graduated Diamond Collar Necklace'
    ),
    complementarySlugs: [
      'eternal-solitaire-diamond-ring',
      'infinite-brilliance-tennis-bracelet',
      'radiance-diamond-drop-earrings',
    ],
    relatedSlugs: [
      'crescent-gold-diamond-necklace',
      'royal-emerald-bridal-necklace',
      'imperial-diamond-choker',
      'celestial-diamond-pendant',
    ],
  },
  {
    id: 'emerald-lotus-bridal-haar',
    slug: 'emerald-lotus-bridal-haar',
    sku: 'LAL-NK-012',
    collectionName: 'Temple Renaissance',
    name: 'Emerald Lotus Bridal Haar',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    shortDescription:
      'Grand Indian temple lotus motifs and sculpted peacock arches pavé-set with diamonds and crowned with vivid green emerald drops.',
    editorialNarrative:
      'Merging classical South Indian temple carving with contemporary micro-pavé artistry, blooming gold lotuses and emerald drops cascade gracefully over bridal kanjeevarams.',
    craftNote:
      'Hand-chased gold lotus petals and articulated emerald drops move gently with every step.',
    image: encodeURI('/assets/products/Emerald Lotus Bridal Haar.png'),
    removeBackdrop: true,
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/royal-emerald-bridal-necklace.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [METAL_CATALOG['yellow-gold']],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Round Brilliant Lotus Pavé',
    settingStyle: 'Sculpted Temple Relief & Emerald Drops',
    certificationInfo: 'Gemological emerald origin & diamond verification provided per commission.',
    availabilityInfo: 'Made to commission • Private bridal suite viewing',
    finerDetails: {
      facetTitle: 'Lush Faceted Emerald Fringe',
      facetCaption:
        'Matched oval, cushion, and drop-cut green emeralds illuminate the sculpted gold lotus centrepiece.',
      facetImage: '/assets/materials/emeralds.jpg',
      craftTitle: 'Carved Temple Peacock & Lotus Artistry',
      craftCaption:
        'Micro-granulated gold relief frames every pavé-set lotus petal along the bridal haar.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Royal bridal lotus and peacock diamond haar',
        'Gemstone drops: Natural green emerald beads with diamond caps',
      ],
      diamondSpecifications: [
        'Setting: Calibrated round diamonds pavé-set across lotus blossoms',
      ],
      metalSpecifications: [
        'Metal: Antique-luster 18K / 22K Yellow Gold finish options',
      ],
      certification: [
        'Certified emerald & diamond grading credentials upon commissioning',
      ],
      jewelleryCare: [
        'Wipe softly with dry chamois after wear; keep clear of ultrasonic baths.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/products/Emerald Lotus Bridal Haar.png'),
      '/assets/materials/emeralds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-necklace-collar.jpg',
      'Emerald Lotus Bridal Haar'
    ),
    complementarySlugs: [
      'heritage-diamond-bangles',
      'pearl-blossom-diamond-jhumkas',
      'ornate-ruby-polki-gold-choker',
    ],
    relatedSlugs: [
      'ornate-emerald-diamond-bridal-necklace',
      'mughal-gold-diamond-emerald-necklace',
      'royal-emerald-bridal-necklace',
      'heritage-diamond-bangles',
    ],
  },
  {
    id: 'crescent-gold-diamond-necklace',
    slug: 'crescent-gold-diamond-necklace',
    sku: 'LAL-NK-013',
    collectionName: 'Luminous Solitaires',
    name: 'Luxurious Gold and Diamond Crescent Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    shortDescription:
      'A sleek sculpted yellow-gold rigid crescent collar anchored with alternating step-cut baguettes, cushion, and round diamonds.',
    editorialNarrative:
      'Minimalist architecture meets heirloom gold warmth in a geometric crescent rhythm built for modern reception glamour and layered bridal styling.',
    craftNote:
      'Architectural bar collets alternate optical flashes between crisp baguette facets and brilliant rounds.',
    image: encodeURI('/assets/products/Luxurious Gold and Diamond Crescent Necklace.png'),
    removeBackdrop: true,
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/imperial-diamond-choker.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
      METAL_CATALOG['rose-gold'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Emerald Baguette, Cushion & Round',
    settingStyle: 'Architectural Crescent Collar',
    certificationInfo: 'Mixed-cut diamond dossier & hallmark verified per piece.',
    availabilityInfo: 'Available for bespoke consultation & showroom preview',
    finerDetails: {
      facetTitle: 'Multi-Shape Geometric Rhythm',
      facetCaption:
        'Mirror-bright emerald baguettes alternate with soft cushion and round diamonds toward the central solitaire.',
      facetImage: '/assets/materials/diamonds.jpg',
      craftTitle: 'Sleek Rigid Hasli Silhouette',
      craftCaption:
        'Mirror-finished 18K gold collar contour rests effortlessly along the clavicle without snagging.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Contemporary sculpted crescent diamond hasli collar',
        'Opening: Concealed hinged tension clasp at rear',
      ],
      diamondSpecifications: [
        'Cut variety: Round brilliant centerpiece flanked by cushions and baguettes',
      ],
      metalSpecifications: [
        'Metals: 18K Yellow Gold, 18K White Gold, or 18K Rose Gold',
      ],
      certification: [
        'Full gemological and assay hallmark documentation supplied on verification',
      ],
      jewelleryCare: [
        'Buff polished gold arc with soft microfiber cloth after wearing.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/products/Luxurious Gold and Diamond Crescent Necklace.png'),
      '/assets/materials/diamonds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-necklace-collar.jpg',
      'Luxurious Gold and Diamond Crescent Necklace'
    ),
    complementarySlugs: [
      'aurora-diamond-cuff-bracelet',
      'forever-diamond-eternity-ring',
      'radiance-diamond-drop-earrings',
    ],
    relatedSlugs: [
      'dual-tone-graduated-diamond-collar',
      'celestial-diamond-pendant',
      'imperial-diamond-choker',
      'aurora-diamond-cuff-bracelet',
    ],
  },
  {
    id: 'mughal-gold-diamond-emerald-necklace',
    slug: 'mughal-gold-diamond-emerald-necklace',
    sku: 'LAL-NK-014',
    collectionName: 'Royal Bridal Heritage',
    name: 'Mughal Gold Diamond Emerald Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    shortDescription:
      'Dual cascading floral diamond strands uniting at a regal step-cut green emerald pendant haloed by pear and round diamonds.',
    editorialNarrative:
      'Inspired by royal court treasuries, twin floral vine strands sweep smoothly into a luminous octagon-cut emerald centerpiece framed in sculptural gold petals.',
    craftNote:
      'Double-strand articulation lays flat and symmetrical over brocade and silk ensembles.',
    image: encodeURI('/assets/products/Mughal Gold Diamond Emerald Necklace.png'),
    removeBackdrop: true,
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/royal-emerald-bridal-necklace.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [
      METAL_CATALOG['yellow-gold'],
      METAL_CATALOG['white-gold'],
    ],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Octagon Emerald & Marquise Floral',
    settingStyle: 'Double-Strand Vine & Detachable-Style Halo Pendant',
    certificationInfo: 'Gemological emerald and diamond report verified upon request.',
    availabilityInfo: 'Private showroom & bridal concierge consultation',
    finerDetails: {
      facetTitle: 'Royal Step-Cut Emerald Centerpiece',
      facetCaption:
        'Deep forest-green octagon emerald displays clean architectural hall-of-mirrors reflections.',
      facetImage: '/assets/materials/emeralds.jpg',
      craftTitle: 'Twin Floral Diamond Strands',
      craftCaption:
        'Interlocking diamond rosettes and solitaire collets form a fluid double-layered drape.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Two-strand floral diamond necklace with emerald drop pendant',
        'Centerpiece: Step-cut green emerald inside double diamond halo',
      ],
      diamondSpecifications: [
        'Accents: Marquise blossom petals, pear tips, and round brilliant strands',
      ],
      metalSpecifications: [
        'Metals: 18K Yellow Gold or 18K White Gold',
      ],
      certification: [
        'Certified emerald origin & diamond dossier provided upon order verification',
      ],
      jewelleryCare: [
        'Store flat in compartmentalized case; protect emerald from thermal shock.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/products/Mughal Gold Diamond Emerald Necklace.png'),
      '/assets/materials/emeralds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-necklace-collar.jpg',
      'Mughal Gold Diamond Emerald Necklace'
    ),
    complementarySlugs: [
      'heritage-diamond-bangles',
      'pearl-blossom-diamond-jhumkas',
      'eternal-solitaire-diamond-ring',
    ],
    relatedSlugs: [
      'ornate-emerald-diamond-bridal-necklace',
      'emerald-lotus-bridal-haar',
      'royal-emerald-bridal-necklace',
      'imperial-diamond-choker',
    ],
  },
  {
    id: 'ornate-emerald-diamond-bridal-necklace',
    slug: 'ornate-emerald-diamond-bridal-necklace',
    sku: 'LAL-NK-015',
    collectionName: 'Royal Bridal Heritage',
    name: 'Ornate Emerald and Diamond Bridal Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    shortDescription:
      'An opulent gold bridal collar inlaid with step-cut emeralds, marquise diamond scrollwork, and pear emerald halo drops.',
    editorialNarrative:
      'Crafted as a centerpiece heirloom for grand wedding ceremonies, rhythmic emerald squares along the neckline culminate in nine luminous teardrop halo drops.',
    craftNote:
      'Articulated side collars and individual emerald drops follow natural movement effortlessly.',
    image: encodeURI('/assets/products/Ornate Emerald and Diamond Bridal Necklace.png'),
    removeBackdrop: true,
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/royal-emerald-bridal-necklace.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [METAL_CATALOG['yellow-gold']],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Marquise, Pear & Round with Step Emeralds',
    settingStyle: 'Articulated Bridal Collar & Halo Emerald Drops',
    certificationInfo: 'Complete bridal emerald and diamond verification upon commissioning.',
    availabilityInfo: 'Made to commission • Private showroom appointment',
    finerDetails: {
      facetTitle: 'Nine Graduated Emerald Teardrop Drops',
      facetCaption:
        'Each pear-cut emerald drop swings inside its own bespoke diamond cluster cap.',
      facetImage: '/assets/materials/emeralds.jpg',
      craftTitle: 'Scrollwork Floral Collar Inlay',
      craftCaption:
        'Gold filigree paisleys and marquise diamonds create rich layered depth.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Opulent emerald & diamond bridal necklace',
        'Gemstones: Calibrated cushion/octagon & pear green emeralds',
      ],
      diamondSpecifications: [
        'Diamond shapes: Marquise floral scrollwork & round brilliant borders',
      ],
      metalSpecifications: [
        'Precious metal: 18K Yellow Gold bridal alloy',
      ],
      certification: [
        'Individual emerald & diamond report supplied at verification',
      ],
      jewelleryCare: [
        'Keep draped flat inside bridal storage tray; clean gently without soaking.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/products/Ornate Emerald and Diamond Bridal Necklace.png'),
      '/assets/materials/emeralds.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-necklace-collar.jpg',
      'Ornate Emerald and Diamond Bridal Necklace'
    ),
    complementarySlugs: [
      'heritage-diamond-bangles',
      'pearl-blossom-diamond-jhumkas',
      'eternal-solitaire-diamond-ring',
    ],
    relatedSlugs: [
      'emerald-lotus-bridal-haar',
      'mughal-gold-diamond-emerald-necklace',
      'royal-emerald-bridal-necklace',
      'ornate-ruby-polki-gold-choker',
    ],
  },
  {
    id: 'ornate-ruby-polki-gold-choker',
    slug: 'ornate-ruby-polki-gold-choker',
    sku: 'LAL-CH-016',
    collectionName: 'Temple Renaissance',
    name: 'Ornate Ruby Polki Gold Choker',
    category: 'chokers',
    categoryLabel: 'Chokers',
    shortDescription:
      'A regal sculpted yellow-gold bridal choker set with vivid crimson rubies, uncut polki-cut diamonds, peacock motifs, and pearl fringes.',
    editorialNarrative:
      'Celebrating classic South Indian bridal grandeur, twin carved gold peacocks guard a blooming ruby mandala finished with a curtain of luminous pearl drops.',
    craftNote:
      'Curved neck-hugging architecture sits serenely along the collarbone with custom silk dori ties.',
    image: encodeURI('/assets/products/Ornate Ruby Polki Gold Choker.png'),
    removeBackdrop: true,
    modelImage: '/assets/collection/model-necklace-collar.jpg',
    modelUrl: '/models/imperial-diamond-choker.glb',
    defaultMetalId: 'yellow-gold',
    availableMetals: [METAL_CATALOG['yellow-gold']],
    sizeType: 'none',
    sizeOptions: [],
    diamondShape: 'Uncut Polki Diamonds & Oval Rubies',
    settingStyle: 'Hand-Kundan Polki & Pearl Drop Fringe',
    certificationInfo: 'Gemological ruby, polki diamond & pearl verification per commission.',
    availabilityInfo: 'Bespoke bridal heirloom • Private viewing available',
    finerDetails: {
      facetTitle: 'Crimson Rubies & Luminous Polki',
      facetCaption:
        'Vivid oval cabochon and faceted rubies contrast richly against warm foil-backed polki diamonds.',
      facetImage: '/assets/materials/rubies.jpg',
      craftTitle: 'Carved Peacock & Pearl Cap Filigree',
      craftCaption:
        'Sculpted gold peacock motifs and beaded pearl caps add royal celebratory heritage.',
      craftImage: '/assets/materials/yellow-gold.jpg',
    },
    accordions: {
      jewelleryDetails: [
        'Silhouette: Royal bridal ruby-polki gold choker with pearl drops',
        'Handcraft: Carved temple peacock motifs & floral ruby center',
      ],
      diamondSpecifications: [
        'Gemstones: Polki-cut natural diamonds paired with deep crimson rubies & pearls',
      ],
      metalSpecifications: [
        'Metal: Warm yellow gold heritage craftsmanship',
      ],
      certification: [
        'Verified gemstone and hallmark certificate delivered with piece',
      ],
      jewelleryCare: [
        'Keep away from perfume sprays to preserve delicate pearl drop lustre.',
      ],
    },
    gallery: buildGallery(
      encodeURI('/assets/products/Ornate Ruby Polki Gold Choker.png'),
      '/assets/materials/rubies.jpg',
      '/assets/materials/yellow-gold.jpg',
      '/assets/collection/model-necklace-collar.jpg',
      'Ornate Ruby Polki Gold Choker'
    ),
    complementarySlugs: [
      'pearl-blossom-diamond-jhumkas',
      'heritage-diamond-bangles',
      'eternal-solitaire-diamond-ring',
    ],
    relatedSlugs: [
      'imperial-diamond-choker',
      'emerald-lotus-bridal-haar',
      'ornate-emerald-diamond-bridal-necklace',
      'pearl-blossom-diamond-jhumkas',
    ],
  },
];

export const COLLECTION_FILTER_CATEGORIES: { id: 'all' | CollectionCategory; label: string }[] = [
  { id: 'all', label: 'All Creations' },
  { id: 'rings', label: 'Rings' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'necklaces', label: 'Necklaces' },
  { id: 'chokers', label: 'Chokers' },
  { id: 'pendants', label: 'Pendants' },
  { id: 'bracelets', label: 'Bracelets' },
  { id: 'bangles', label: 'Bangles' },
  { id: 'cuffs', label: 'Cuffs' },
];
