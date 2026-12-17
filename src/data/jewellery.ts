import { PRODUCT_01_360_FRAMES } from './diamondCollection';

export type JewelleryCategorySlug =
  | 'rings'
  | 'earrings'
  | 'necklaces'
  | 'bracelets'
  | 'sets';

export interface JewelleryProduct {
  id: string;
  name: string;
  category: JewelleryCategorySlug;
  categoryLabel: string;
  image: string;
  description: string;
  craftNote: string;
  /** Optional genuine GLB/GLTF 3D model URL when available */
  modelUrl?: string;
  /** Optional ordered 36 or 72 frame image URLs for true multi-angle 360° viewing */
  rotationFrames?: string[];
  accentTone?: 'white-gold' | 'yellow-gold';
  removeBackdrop?: boolean;
}

export interface JewelleryCategoryItem {
  id: JewelleryCategorySlug;
  title: string;
  image: string;
  subtitle: string;
  featuredProductId: string;
}

export const JEWELLERY_PRODUCTS: JewelleryProduct[] = [
  {
    id: 'floral-diamond-necklace',
    name: 'Floral Diamond Necklace with Teardrop Pendant',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: '/assets/categories/diamond-necklace.png',
    description:
      'An ornate floral vine silhouette meticulously set with brilliant-cut and pear-shaped diamonds, culminating in a luminous halo teardrop drop at the collarbone.',
    craftNote:
      'Hand-articulated floral links designed to drape gracefully along the neckline for bridal and celebratory occasions.',
    accentTone: 'white-gold',
  },
  {
    id: 'floral-diamond-earrings',
    name: 'Floral Diamond Drop Earrings',
    category: 'earrings',
    categoryLabel: 'Earrings',
    image: '/assets/categories/diamond-earring.png',
    description:
      'Radiant six-petal diamond floral studs suspending a sculpted pear-shaped diamond cluster framed by a delicate pavé halo.',
    craftNote:
      'Balanced drop geometry catches ambient light with every turn while remaining comfortable for evening-long wear.',
    accentTone: 'white-gold',
  },
  {
    id: 'diamond-tennis-bracelet',
    name: 'Diamond Tennis Bracelet',
    category: 'bracelets',
    categoryLabel: 'Bracelets',
    image: '/assets/categories/diamond-bracelet.png',
    description:
      'A continuous ribbon of floral diamond clusters linked with precision-fitted gallery clasps for fluid movement around the wrist.',
    craftNote:
      'Each floral rosette is individually seated for uniform brilliance and a seamless, snag-free profile.',
    accentTone: 'white-gold',
  },
  {
    id: 'ornate-diamond-floral-bangle',
    name: 'Ornate Diamond Floral Pavé Bangle',
    category: 'bracelets',
    categoryLabel: 'Bracelets',
    image: encodeURI('/assets/decorations/Ornate Diamond Floral Bangle-1.png'),
    description:
      'A sculpted white-gold bangle encrusted with pear-cut diamond floral medallions, baguette dividers, and micro-pavé borders.',
    craftNote:
      'Open-filigree inner floral gallery allows natural light return from every angle.',
    accentTone: 'white-gold',
  },
  {
    id: 'emerald-floral-gold-ring',
    name: 'Emerald Floral Gold Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: '/assets/products-3d/emerald-floral-gold-ring.png',
    description:
      'An 18K yellow-gold split-shoulder pavé ring crowned with an elevated floral cluster of marquise green emeralds and luminous white diamonds.',
    craftNote:
      'Explore the live 3D GLB model from every angle to inspect the floral emerald crown and split pavé shoulders.',
    modelUrl: '/assets/products-3d/emerald-floral-gold-ring.glb',
    accentTone: 'yellow-gold',
  },
  {
    id: 'rose-gold-cathedral-halo-diamond-ring',
    name: 'Rose Gold Cathedral Halo Diamond Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: '/assets/products-3d/rose-gold-diamond-ring.png',
    description:
      'An 18K rose-gold triple-row pavé diamond ring crowned with a raised circular floral diamond halo over a sculpted cathedral gallery.',
    craftNote:
      'Rotate the interactive 3D model to inspect the triple-tier pavé alignment and bezel-dotted side gallery.',
    modelUrl: '/assets/products-3d/rose-gold-diamond-ring.glb',
    accentTone: 'yellow-gold',
  },
  {
    id: 'rose-gold-emerald-halo-ring',
    name: 'Rose Gold Emerald Halo Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: '/assets/products-3d/rose-gold-emerald-halo-ring.png',
    description:
      'An 18K rose-gold split-shank cocktail ring centering a step-cut octagonal green emerald within a tiered double diamond pavé halo.',
    craftNote:
      'Inspect the 3D GLB model from top and side angles to admire the double halo and openwork gallery.',
    modelUrl: '/assets/products-3d/rose-gold-emerald-halo-ring.glb',
    accentTone: 'yellow-gold',
  },
  {
    id: 'rose-gold-floral-halo-diamond-ring',
    name: 'Rose Gold Triple-Pavé Floral Halo Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: '/assets/products-1/product-01-360/frame-22.jpg',
    description:
      'An 18K rose-gold statement ring showcasing a blooming floral diamond halo atop a sculptural triple-row micro-pavé band with pierced inner gallery.',
    craftNote:
      'Spin through all 86 studio-captured frames to inspect every facet and inner filigree aperture in 360°.',
    rotationFrames: PRODUCT_01_360_FRAMES,
    accentTone: 'yellow-gold',
  },
  {
    id: 'diamond-halo-ring',
    name: 'Diamond Halo Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: '/assets/categories/diamond-halo-ring.png',
    description:
      'A classic round solitaire centerpiece encircled by a scalloped diamond halo over a warm split-shank gold band lined with micro-pavé accents.',
    craftNote:
      'Elevated four-prong setting allows maximum light return across the crown and pavilion facets.',
    accentTone: 'yellow-gold',
  },
  {
    id: 'floral-diamond-ring',
    name: 'Floral Diamond Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: '/assets/categories/diamond-floral-ring.png',
    description:
      'A blooming lotus-inspired gold setting adorned with diamond-studded petals framing a luminous central round diamond along dual pavé shoulders.',
    craftNote:
      'Sculpted petal gallery pairs heritage floral artistry with contemporary split-band poise.',
    accentTone: 'yellow-gold',
  },
  {
    id: 'celestial-diamond-bridal-set',
    name: 'Celestial Bridal Diamond Suite',
    category: 'sets',
    categoryLabel: 'Sets',
    image: '/assets/categories/diamond-set.png',
    description:
      'A coordinated bridal ensemble pairing our floral diamond vine necklace, teardrop drop earring, and blooming floral diamond ring.',
    craftNote:
      'Harmonized diamond cut proportions across every piece for milestone wedding celebrations.',
    accentTone: 'white-gold',
  },
  {
    id: 'ruby-diamond-floral-necklace',
    name: 'Ruby and Diamond Floral Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/hero/Ruby and Diamond Floral Necklace-1.png'),
    description:
      'A festive gold floral collar blending marquise-cut diamonds with deep crimson ruby petals and a pear-shaped ruby teardrop pendant.',
    craftNote:
      'Articulated floral clusters crafted to contour gracefully along the collarbone.',
    accentTone: 'yellow-gold',
  },
  {
    id: 'ruby-diamond-floral-earrings',
    name: 'Ruby Diamond Floral Drop Earrings',
    category: 'earrings',
    categoryLabel: 'Earrings',
    image: encodeURI('/assets/hero/Ruby Diamond Floral Drop Earrings-2.png'),
    description:
      'Radiant diamond-petal floral studs centered with crimson rubies, suspending matching pear-cut ruby and diamond drops.',
    craftNote:
      'Balanced floral geometry designed for luminous evening brilliance.',
    accentTone: 'yellow-gold',
  },
  {
    id: 'golden-ruby-flower-ring',
    name: 'Golden Ruby Flower Cluster Ring',
    category: 'rings',
    categoryLabel: 'Rings',
    image: encodeURI('/assets/hero/Golden Ruby Flower Cluster Ring-3.png'),
    description:
      'A blooming floral diamond cluster surrounding a vibrant central round ruby over a warm yellow-gold pavé band.',
    craftNote:
      'Sculpted lotus-cluster prongs elevate the centerpiece to capture warm ambient reflections.',
    accentTone: 'yellow-gold',
  },
  {
    id: 'ruby-diamond-floral-bracelet',
    name: 'Ruby and Diamond Floral Bracelet',
    category: 'bracelets',
    categoryLabel: 'Bracelets',
    image: encodeURI('/assets/hero/Ruby and Diamond Floral Bracelet-4.png'),
    description:
      'Alternating diamond floral rosettes and oval crimson rubies linked along a sculpted yellow-gold wrist silhouette.',
    craftNote:
      'Flexible articulated links provide fluid movement and radiant wrist presence.',
    accentTone: 'yellow-gold',
  },
  {
    id: 'dual-tone-graduated-diamond-collar',
    name: 'Dual-Tone Graduated Diamond Collar Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/products/Dual-Tone Graduated Diamond Collar Necklace.png'),
    description:
      'Graduated round brilliant diamonds individually seated in warm yellow-gold baskets and crisp white-gold four-prong collets.',
    craftNote:
      'Dual-tone gallery collets pair effortlessly with both yellow-gold bangles and platinum solitaires.',
    accentTone: 'yellow-gold',
    removeBackdrop: true,
  },
  {
    id: 'emerald-lotus-bridal-haar',
    name: 'Emerald Lotus Bridal Haar',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/products/Emerald Lotus Bridal Haar.png'),
    description:
      'Grand Indian temple lotus motifs and sculpted peacock arches pavé-set with diamonds and crowned with vivid green emerald drops.',
    craftNote:
      'Hand-chased gold lotus petals and articulated emerald drops move gently with bridal silks.',
    accentTone: 'yellow-gold',
    removeBackdrop: true,
  },
  {
    id: 'crescent-gold-diamond-necklace',
    name: 'Luxurious Gold and Diamond Crescent Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/products/Luxurious Gold and Diamond Crescent Necklace.png'),
    description:
      'A sleek sculpted yellow-gold crescent collar anchored with alternating step-cut baguettes, cushion, and round diamonds.',
    craftNote:
      'Architectural bar collets alternate optical flashes between crisp baguettes and brilliant rounds.',
    accentTone: 'yellow-gold',
    removeBackdrop: true,
  },
  {
    id: 'mughal-gold-diamond-emerald-necklace',
    name: 'Mughal Gold Diamond Emerald Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/products/Mughal Gold Diamond Emerald Necklace.png'),
    description:
      'Dual cascading floral diamond strands uniting at a regal step-cut green emerald pendant haloed by pear and round diamonds.',
    craftNote:
      'Twin floral vine strands lay flat and symmetrical over celebratory ensembles.',
    accentTone: 'yellow-gold',
    removeBackdrop: true,
  },
  {
    id: 'ornate-emerald-diamond-bridal-necklace',
    name: 'Ornate Emerald and Diamond Bridal Necklace',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/products/Ornate Emerald and Diamond Bridal Necklace.png'),
    description:
      'An opulent gold bridal collar inlaid with step-cut emeralds, marquise diamond scrollwork, and pear emerald halo drops.',
    craftNote:
      'Articulated side collars and nine individual emerald drops follow natural movement effortlessly.',
    accentTone: 'yellow-gold',
    removeBackdrop: true,
  },
  {
    id: 'ornate-ruby-polki-gold-choker',
    name: 'Ornate Ruby Polki Gold Choker',
    category: 'necklaces',
    categoryLabel: 'Necklaces',
    image: encodeURI('/assets/products/Ornate Ruby Polki Gold Choker.png'),
    description:
      'A regal sculpted yellow-gold bridal choker set with vivid crimson rubies, uncut polki diamonds, peacock motifs, and pearl fringes.',
    craftNote:
      'Curved neck-hugging architecture rests serenely along the collarbone.',
    accentTone: 'yellow-gold',
    removeBackdrop: true,
  },
];

export interface CraftsmanshipStage {
  id: 'design' | 'craft' | 'set' | 'finish';
  stepNumber: number;
  title: string;
  subtitle: string;
  detail: string;
  image: string;
}

export const CRAFTSMANSHIP_STAGES: CraftsmanshipStage[] = [
  {
    id: 'design',
    stepNumber: 1,
    title: 'Design',
    subtitle: 'Concept & detailed hand sketch',
    detail:
      'Every emerald and diamond floral bangle begins as a detailed hand-drawn architectural sketch balancing vine symmetry, center collet geometry, and wrist drape.',
    image: '/assets/craftsmanship/timeline-01-design.jpg',
  },
  {
    id: 'craft',
    stepNumber: 2,
    title: 'Craft',
    subtitle: 'Intricate metalwork and filigree',
    detail:
      'Master goldsmiths hand-sculpt the 22K gold filigree leaf lattice and openwork halo gallery so light enters through every petal before gemstones are set.',
    image: '/assets/craftsmanship/timeline-02-craft.jpg',
  },
  {
    id: 'set',
    stepNumber: 3,
    title: 'Set',
    subtitle: 'Precision hand-set diamonds & emerald',
    detail:
      'A vivid octagonal emerald center stone is framed by marquise and micro-pavé diamonds individually seated under magnification for radiant fire.',
    image: '/assets/craftsmanship/timeline-03-set.jpg',
  },
  {
    id: 'finish',
    stepNumber: 4,
    title: 'Finish',
    subtitle: 'Mirror polish & heirloom lustre',
    detail:
      'Careful hand-burnishing, mirror polishing, and final heirloom inspection reveal luminous depth and brilliance resting on royal burgundy velvet.',
    image: '/assets/craftsmanship/timeline-04-finish.jpg',
  },
];

export const JEWELLERY_CATEGORIES: JewelleryCategoryItem[] = [
  {
    id: 'rings',
    title: 'Rings',
    image: '/assets/categories/diamond-halo-ring.png',
    subtitle: 'A symbol of eternal brilliance.',
    featuredProductId: 'diamond-halo-ring',
  },
  {
    id: 'earrings',
    title: 'Earrings',
    image: '/assets/categories/diamond-earring.png',
    subtitle: 'Sparkle in every detail.',
    featuredProductId: 'floral-diamond-earrings',
  },
  {
    id: 'necklaces',
    title: 'Necklaces',
    image: '/assets/categories/diamond-necklace.png',
    subtitle: 'Timeless grace for festive and special moments.',
    featuredProductId: 'floral-diamond-necklace',
  },
  {
    id: 'bracelets',
    title: 'Bracelets',
    image: '/assets/categories/diamond-bracelet.png',
    subtitle: 'Elegant designs for everyday luxury.',
    featuredProductId: 'diamond-tennis-bracelet',
  },
  {
    id: 'sets',
    title: 'Sets',
    image: '/assets/categories/diamond-set.png',
    subtitle: 'Complete bridal looks with a royal touch.',
    featuredProductId: 'celestial-diamond-bridal-set',
  },
];
