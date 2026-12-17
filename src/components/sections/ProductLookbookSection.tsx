import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BrandLoader } from '../common/BrandLoader';
import PaperCurlCarousel, {
  type PaperCurlItem,
} from '@/components/ui/paper-curl-carousel';
import { JEWELLERY_PRODUCTS, type JewelleryProduct } from '../../data/jewellery';
import { getTransparentCutoutUrl } from '../../utils/tryOnCutout';

interface ProductLookbookSectionProps {
  wishlistIds?: string[];
  onOpenProductPage?: (product: JewelleryProduct) => void;
  onQuickInspect?: (product: JewelleryProduct) => void;
  onToggleWishlist?: (productId: string) => void;
  onEnquireProduct?: (product: JewelleryProduct) => void;
}

interface MaterialShowcaseItem {
  id: string;
  shortLabel: string;
  title: string;
  categoryLabel: string;
  image: string;
  description: string;
  craftNote: string;
  originTag: string;
  usedInLabel: string;
}

const LOOKBOOK_PRODUCT_IDS = [
  'emerald-lotus-bridal-haar',
  'mughal-gold-diamond-emerald-necklace',
  'ornate-ruby-polki-gold-choker',
  'dual-tone-graduated-diamond-collar',
  'floral-diamond-earrings',
  'celestial-diamond-bridal-set',
];

const LOOKBOOK_PRODUCTS: JewelleryProduct[] = LOOKBOOK_PRODUCT_IDS.map((id) =>
  JEWELLERY_PRODUCTS.find((p) => p.id === id)
).filter((p): p is JewelleryProduct => Boolean(p));

const MATERIALS_USED: MaterialShowcaseItem[] = [
  {
    id: 'mat-diamonds',
    shortLabel: 'Diamonds',
    title: 'Natural Cut Diamonds',
    categoryLabel: 'Signature Gemstone',
    image: '/assets/materials/diamonds.jpg',
    description:
      'Brilliant round, marquise, and pear-cut diamonds curated for balanced symmetry, crisp facet geometry, and lively light return across every petal cluster.',
    craftNote:
      'Each diamond is paired by table proportion and pavilion depth before hand-setting.',
    originTag: 'Precision Faceted',
    usedInLabel: 'All Diamond Suites',
  },
  {
    id: 'mat-yellow-gold',
    shortLabel: 'Yellow Gold',
    title: 'Warm Yellow Gold',
    categoryLabel: 'Precious Metal',
    image: '/assets/materials/yellow-gold.jpg',
    description:
      'Rich, luminous yellow gold shaped into split shanks, sculpted bezel collets, and hand-twisted filigree accents that frame bright white diamonds with heirloom warmth.',
    craftNote:
      'Hand-burnished gallery interiors ensure mirror smoothness against the skin.',
    originTag: 'Hand-Forged Alloy',
    usedInLabel: 'Halo Rings & Festive Sets',
  },
  {
    id: 'mat-white-gold',
    shortLabel: 'White Gold',
    title: 'Polished White Gold',
    categoryLabel: 'Precious Metal',
    image: '/assets/materials/white-gold.jpg',
    description:
      'Cool mirror-polished white gold engineered into pierced floral galleries, micro-pavé prongs, and articulated bracelet clasps that vanish beneath the brilliance of diamonds.',
    craftNote:
      'Delicate open-work inner filigree allows ambient light to illuminate every stone.',
    originTag: 'Rhodium Finished',
    usedInLabel: 'Bangles, Necklaces & Drops',
  },
  {
    id: 'mat-rubies',
    shortLabel: 'Rubies',
    title: 'Crimson Faceted Rubies',
    categoryLabel: 'Regal Gemstone',
    image: '/assets/materials/rubies.jpg',
    description:
      'Deep crimson oval and pear-cut rubies selected for vivid saturation and fiery brilliance, paired with marquise diamond petals in our signature festive bridal suites.',
    craftNote:
      'Matched in hue across necklace drops, chandelier earrings, and floral rings.',
    originTag: 'Vivid Crimson Cut',
    usedInLabel: 'Ruby & Diamond Line',
  },
  {
    id: 'mat-emeralds',
    shortLabel: 'Emeralds',
    title: 'Royal Green Emeralds',
    categoryLabel: 'Bespoke Gemstone',
    image: '/assets/materials/emeralds.jpg',
    description:
      'Verdant pear and step-cut emeralds chosen for rich natural tone and luminous clarity, reserved for custom bridal commissions and heritage centrepiece drops.',
    craftNote:
      'Seated in protective custom-fitted diamond halos to showcase their vivid depth.',
    originTag: 'Step & Pear Cut',
    usedInLabel: 'Custom Bridal Commissions',
  },
];

type CatalogueEntry =
  | {
      kind: 'product';
      title: string;
      categoryLabel: string;
      image: string;
      description: string;
      craftNote: string;
      spec1Title: string;
      spec1Value: string;
      spec2Title: string;
      spec2Value: string;
      removeBackdrop?: boolean;
      isPhotoPlate: false;
    }
  | {
      kind: 'material';
      title: string;
      categoryLabel: string;
      image: string;
      description: string;
      craftNote: string;
      spec1Title: string;
      spec1Value: string;
      spec2Title: string;
      spec2Value: string;
      removeBackdrop?: boolean;
      isPhotoPlate: true;
    };

const CATALOGUE_ENTRIES: CatalogueEntry[] = [
  ...LOOKBOOK_PRODUCTS.map((p) => ({
    kind: 'product' as const,
    title: p.name,
    categoryLabel: p.categoryLabel,
    image: p.image,
    description: p.description,
    craftNote: p.craftNote,
    spec1Title: 'METAL FINISH',
    spec1Value:
      p.accentTone === 'yellow-gold' ? 'Warm Yellow Gold' : 'Polished White Gold',
    spec2Title: 'VIEWING & COMMISSION',
    spec2Value: 'Showroom & Bespoke',
    removeBackdrop: p.removeBackdrop,
    isPhotoPlate: false as const,
  })),
  ...MATERIALS_USED.map((m) => ({
    kind: 'material' as const,
    title: m.title,
    categoryLabel: m.categoryLabel,
    image: m.image,
    description: m.description,
    craftNote: m.craftNote,
    spec1Title: 'CRAFT PROFILE',
    spec1Value: m.originTag,
    spec2Title: 'FEATURED IN',
    spec2Value: m.usedInLabel,
    isPhotoPlate: true as const,
  })),
];

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function buildFullSpreadSheets(
  entries: CatalogueEntry[],
  isCompactViewport: boolean
): Promise<PaperCurlItem[]> {
  const W = isCompactViewport ? 960 : 1920;
  const H = isCompactViewport ? 1120 : 880;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return entries.map((e) => ({
      src: e.image,
      title: e.title,
      caption: e.categoryLabel,
      alt: e.title,
    }));
  }

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  // Preload all unique entry images in parallel (converting black studio backdrops to transparent cutouts)
  const uniquePairs = Array.from(
    new Map(
      entries.map((e) => [`${e.image}|${Boolean(e.removeBackdrop)}`, { src: e.image, removeBackdrop: Boolean(e.removeBackdrop) }])
    ).entries()
  );
  const imageCache = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    uniquePairs.map(async ([key, { src, removeBackdrop }]) => {
      try {
        const resolvedSrc = removeBackdrop ? await getTransparentCutoutUrl(src) : src;
        imageCache.set(key, await loadImg(resolvedSrc));
      } catch {
        imageCache.set(key, null);
      }
    })
  );

  const sheets: PaperCurlItem[] = [];

  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx];
    const cachedImg = imageCache.get(`${entry.image}|${Boolean(entry.removeBackdrop)}`) ?? null;

    // Theme-matched warm cream paper surface (merges into paper-surface-alt without boxed border)
    const pageBg = ctx.createLinearGradient(0, 0, W, H);
    pageBg.addColorStop(0, '#F5ECE0');
    pageBg.addColorStop(0.5, '#F9F2E7');
    pageBg.addColorStop(1, '#EFE3D1');
    ctx.fillStyle = pageBg;
    ctx.fillRect(0, 0, W, H);

    // Subtle top & bottom gold hairline dividers (unboxed edge-to-edge editorial flow)
    const hRule = ctx.createLinearGradient(0, 0, W, 0);
    hRule.addColorStop(0, 'rgba(196, 154, 85, 0.05)');
    hRule.addColorStop(0.5, 'rgba(196, 154, 85, 0.45)');
    hRule.addColorStop(1, 'rgba(196, 154, 85, 0.05)');
    ctx.fillStyle = hRule;
    ctx.fillRect(0, 18, W, 1.5);
    ctx.fillRect(0, H - 19.5, W, 1.5);

    if (!isCompactViewport) {
      const halfW = W / 2;
      const padV = 50;
      const plateX = 68;
      const plateW = halfW - 96;
      const plateH = H - padV * 2;

      const velvet = ctx.createRadialGradient(
        plateX + plateW * 0.5,
        padV + plateH * 0.45,
        40,
        plateX + plateW * 0.5,
        padV + plateH * 0.5,
        plateW * 0.82
      );
      velvet.addColorStop(0, '#7E0C2B');
      velvet.addColorStop(0.58, '#53051A');
      velvet.addColorStop(1, '#31020E');
      ctx.fillStyle = velvet;
      ctx.fillRect(plateX, padV, plateW, plateH);

      if (entry.isPhotoPlate) {
        if (cachedImg) {
          const img = cachedImg;
          const inset = 22;
          const imgX = plateX + inset;
          const imgY = padV + inset;
          const imgW = plateW - inset * 2;
          const imgH = plateH - inset * 2;
          const scale = Math.max(imgW / img.width, imgH / img.height);
          const sw = imgW / scale;
          const sh = imgH / scale;
          ctx.drawImage(
            img,
            (img.width - sw) / 2,
            (img.height - sh) / 2,
            sw,
            sh,
            imgX,
            imgY,
            imgW,
            imgH
          );

          const vig = ctx.createLinearGradient(0, imgY, 0, imgY + 130);
          vig.addColorStop(0, 'rgba(42, 3, 14, 0.72)');
          vig.addColorStop(1, 'rgba(42, 3, 14, 0)');
          ctx.fillStyle = vig;
          ctx.fillRect(imgX, imgY, imgW, 130);
        }
      } else {
        const spot = ctx.createRadialGradient(
          plateX + plateW * 0.5,
          H * 0.52,
          24,
          plateX + plateW * 0.5,
          H * 0.52,
          320
        );
        spot.addColorStop(0, 'rgba(255, 249, 240, 0.28)');
        spot.addColorStop(0.55, 'rgba(196, 154, 85, 0.1)');
        spot.addColorStop(1, 'rgba(59, 3, 18, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(plateX, padV, plateW, plateH);

        if (cachedImg) {
          const img = cachedImg;
          const maxW = (plateW - 80) * 0.82;
          const maxH = (plateH - 150) * 0.86;
          const scale = Math.min(maxW / img.width, maxH / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          const dx = plateX + (plateW - dw) / 2;
          const dy = padV + 78 + (plateH - 100 - dh) / 2;

          ctx.save();
          ctx.shadowColor = 'rgba(15, 2, 6, 0.58)';
          ctx.shadowBlur = 28;
          ctx.shadowOffsetY = 14;
          ctx.drawImage(img, dx, dy, dw, dh);
          ctx.restore();
        }
      }

      ctx.strokeStyle = 'rgba(223, 192, 133, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(plateX + 16, padV + 16, plateW - 32, plateH - 32);

      ctx.fillStyle = '#DFC085';
      ctx.font = '600 17px Poppins, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(
        `${entry.isPhotoPlate ? 'MATERIAL' : 'PLATE'} ${String(idx + 1).padStart(
          2,
          '0'
        )}  •  ${entry.categoryLabel.toUpperCase()}`,
        plateX + 42,
        padV + 38
      );

      ctx.fillStyle = 'rgba(255, 249, 240, 0.65)';
      ctx.font = 'italic 20px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('Lalithaa Jewellery', plateX + plateW - 42, padV + 35);
      ctx.textAlign = 'left';

      // Center book-gutter spine shadow
      const gutter = ctx.createLinearGradient(halfW - 26, 0, halfW + 26, 0);
      gutter.addColorStop(0, 'rgba(73, 6, 25, 0)');
      gutter.addColorStop(0.5, 'rgba(73, 6, 25, 0.12)');
      gutter.addColorStop(1, 'rgba(73, 6, 25, 0)');
      ctx.fillStyle = gutter;
      ctx.fillRect(halfW - 26, 20, 52, H - 40);

      // Right spread page: compact upper copy, leaving clean middle band for Material Thumbnails
      const rx = halfW + 58;
      const maxTextW = halfW - 134;

      ctx.fillStyle = '#800D2B';
      ctx.font = '600 16px Poppins, sans-serif';
      ctx.fillText(
        `${entry.categoryLabel.toUpperCase()}  •  ${String(idx + 1).padStart(
          2,
          '0'
        )} / ${String(entries.length).padStart(2, '0')}`,
        rx,
        padV + 22
      );
      ctx.fillStyle = '#C49A55';
      ctx.fillRect(rx, padV + 50, 96, 2);

      ctx.fillStyle = '#490619';
      ctx.font = '600 46px "Cormorant Garamond", Georgia, serif';
      const titleLines = wrapLines(ctx, entry.title, maxTextW);
      let cursorY = padV + 70;
      for (const line of titleLines.slice(0, 2)) {
        ctx.fillText(line, rx, cursorY);
        cursorY += 52;
      }

      cursorY += 6;
      const ruleGrad = ctx.createLinearGradient(rx, cursorY, rx + maxTextW, cursorY);
      ruleGrad.addColorStop(0, '#C49A55');
      ruleGrad.addColorStop(1, 'rgba(196, 154, 85, 0.12)');
      ctx.fillStyle = ruleGrad;
      ctx.fillRect(rx, cursorY, maxTextW, 1.5);
      cursorY += 20;

      ctx.fillStyle = '#211817';
      ctx.font = '400 20px Poppins, sans-serif';
      const descLines = wrapLines(ctx, entry.description, maxTextW);
      for (const line of descLines.slice(0, 3)) {
        ctx.fillText(line, rx, cursorY);
        cursorY += 30;
      }

      cursorY += 8;
      ctx.fillStyle = '#5A4A46';
      ctx.font = 'italic 19px Georgia, serif';
      const craftLines = wrapLines(ctx, entry.craftNote, maxTextW);
      for (const line of craftLines.slice(0, 2)) {
        ctx.fillText(line, rx, cursorY);
        cursorY += 26;
      }

      // Bottom 2 Specification Panels (Theme-tinted, no white boxed fill)
      const boxY = H - padV - 138;
      const boxW = (maxTextW - 24) / 2;
      const boxH = 84;

      ctx.fillStyle = 'rgba(196, 154, 85, 0.08)';
      ctx.fillRect(rx, boxY, boxW, boxH);
      ctx.strokeStyle = 'rgba(196, 154, 85, 0.42)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx, boxY, boxW, boxH);
      ctx.fillStyle = '#800D2B';
      ctx.font = '600 13px Poppins, sans-serif';
      ctx.fillText(entry.spec1Title, rx + 20, boxY + 16);
      ctx.fillStyle = '#490619';
      ctx.font = '600 21px Georgia, serif';
      ctx.fillText(entry.spec1Value, rx + 20, boxY + 42);

      const box2X = rx + boxW + 24;
      ctx.fillStyle = 'rgba(196, 154, 85, 0.08)';
      ctx.fillRect(box2X, boxY, boxW, boxH);
      ctx.strokeStyle = 'rgba(196, 154, 85, 0.42)';
      ctx.strokeRect(box2X, boxY, boxW, boxH);
      ctx.fillStyle = '#800D2B';
      ctx.font = '600 13px Poppins, sans-serif';
      ctx.fillText(entry.spec2Title, box2X + 20, boxY + 16);
      ctx.fillStyle = '#490619';
      ctx.font = '600 21px Georgia, serif';
      ctx.fillText(entry.spec2Value, box2X + 20, boxY + 42);

      ctx.fillStyle = '#800D2B';
      ctx.font = '500 14px Poppins, sans-serif';
      ctx.fillText('✦  Drag any page edge or corner to turn the sheet', rx, H - padV - 30);
    } else {
      const topH = 540;
      const velvet = ctx.createLinearGradient(36, 36, W - 36, topH);
      velvet.addColorStop(0, '#780C29');
      velvet.addColorStop(1, '#3B0312');
      ctx.fillStyle = velvet;
      ctx.fillRect(36, 36, W - 72, topH - 36);

      if (cachedImg) {
        const img = cachedImg;
        if (entry.isPhotoPlate) {
          const imgW = W - 96;
          const imgH = topH - 60;
          const scale = Math.max(imgW / img.width, imgH / img.height);
          const sw = imgW / scale;
          const sh = imgH / scale;
          ctx.drawImage(
            img,
            (img.width - sw) / 2,
            (img.height - sh) / 2,
            sw,
            sh,
            48,
            48,
            imgW,
            imgH
          );
        } else {
          const maxW = W - 180;
          const maxH = topH - 130;
          const scale = Math.min(maxW / img.width, maxH / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, (W - dw) / 2, 48 + (topH - 60 - dh) / 2, dw, dh);
        }
      }

      ctx.strokeStyle = 'rgba(223, 192, 133, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(48, 48, W - 96, topH - 60);

      const tx = 64;
      const maxW = W - 128;
      let ty = topH + 38;

      ctx.fillStyle = '#800D2B';
      ctx.font = '600 20px Poppins, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(
        `${entry.isPhotoPlate ? 'MATERIAL' : 'PLATE'} ${String(idx + 1).padStart(
          2,
          '0'
        )}  •  ${entry.categoryLabel.toUpperCase()}`,
        tx,
        ty
      );
      ty += 40;

      ctx.fillStyle = '#490619';
      ctx.font = '600 44px Georgia, serif';
      for (const line of wrapLines(ctx, entry.title, maxW).slice(0, 2)) {
        ctx.fillText(line, tx, ty);
        ty += 52;
      }

      ty += 12;
      ctx.fillStyle = '#211817';
      ctx.font = '400 24px Poppins, sans-serif';
      for (const line of wrapLines(ctx, entry.description, maxW).slice(0, 4)) {
        ctx.fillText(line, tx, ty);
        ty += 36;
      }

      ty += 14;
      ctx.fillStyle = '#5A4A46';
      ctx.font = 'italic 22px Georgia, serif';
      for (const line of wrapLines(ctx, entry.craftNote, maxW).slice(0, 2)) {
        ctx.fillText(line, tx, ty);
        ty += 32;
      }

      ctx.fillStyle = '#800D2B';
      ctx.font = '500 18px Poppins, sans-serif';
      ctx.fillText(`${entry.spec1Value}  •  ${entry.spec2Value}`, tx, H - 80);
    }

    sheets.push({
      src: canvas.toDataURL('image/webp', 0.86),
      title: entry.title,
      caption: `${entry.categoryLabel} — ${entry.spec1Value}`,
      alt: entry.title,
    });
  }

  return sheets;
}

export const ProductLookbookSection: React.FC<ProductLookbookSectionProps> = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);
  const [sheetsReady, setSheetsReady] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [sheets, setSheets] = useState<PaperCurlItem[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || nearViewport) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    if (!nearViewport) return;
    let active = true;
    setSheetsReady(false);
    buildFullSpreadSheets(CATALOGUE_ENTRIES, isCompact).then((built) => {
      if (active && built.length > 0) {
        setSheets(built);
        setSheetsReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, [isCompact, nearViewport]);

  const materialStartIndex = LOOKBOOK_PRODUCTS.length;
  const isShowingMaterial = activeIndex >= materialStartIndex;

  return (
    <section
      id="product-lookbook"
      ref={sectionRef}
      className="relative overflow-hidden paper-surface-alt pt-14 sm:pt-18 pb-6 sm:pb-8 border-b border-[#C49A55]/25"
    >
      {/* Section Heading */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 text-center mb-6 sm:mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="h-[1px] w-8 bg-[#C49A55]" />
          <span className="font-body text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#490619] font-medium">
            CURATED LOOKBOOK
          </span>
          <span className="h-[1px] w-8 bg-[#C49A55]" />
        </div>

        <h2 className="leading-none">
          <span className="font-display text-[2.5rem] sm:text-[3.3rem] font-semibold text-[#490619]">
            Product{' '}
          </span>
          <span className="font-script text-[3rem] sm:text-[3.95rem] text-[#800D2B] font-normal">
            Catalogue
          </span>
        </h2>

        <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] text-[#5A4A46] max-w-xl mx-auto">
          Drag any corner or edge of the sheet to turn pages, or select a crafted material below to inspect it up close.
        </p>
      </div>

      {/* Exact-Aspect Catalogue Stage Aligned to 1400px Site Container (Zero Aspect Crop / Drift) */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        {!sheetsReady ? (
          <div
            className={`w-full flex items-center justify-center border-y border-[#C49A55]/25 bg-[#F5ECE0] ${
              isCompact ? 'aspect-[960/1120]' : 'aspect-[1920/880]'
            }`}
          >
            <BrandLoader label="Preparing Curated Catalogue" />
          </div>
        ) : (
          <div className="relative w-full">
            <PaperCurlCarousel
              key={isCompact ? 'compact' : 'wide'}
              items={sheets}
              index={activeIndex}
              onIndexChange={setActiveIndex}
              stageAspectRatio={isCompact ? '960 / 1120' : '1920 / 880'}
              paper="#EFE3D0"
              controlsPlacement="none"
              loop
              rail
            />

            {/* Interactive Materials Selector Aligned to Exact Right-Page Coordinates */}
            <div
              aria-label="Materials used in jewellery"
              onPointerDown={(e) => e.stopPropagation()}
              className="hidden md:flex flex-col justify-center md:absolute md:left-[53%] md:right-[4%] md:top-[calc((100%-60px)*0.50)] z-20 pointer-events-auto"
            >
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.2em] text-[#800D2B] font-semibold">
              <Sparkles size={11} className="text-[#C49A55]" />
              <span>Materials Used — Click to Inspect</span>
            </span>
            {isShowingMaterial && (
              <button
                type="button"
                onClick={() => setActiveIndex(0)}
                className="text-[11px] font-medium text-[#800D2B] hover:underline cursor-pointer"
              >
                ← Back to Jewels
              </button>
            )}
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            {MATERIALS_USED.map((mat, mIdx) => {
              const sheetIndex = materialStartIndex + mIdx;
              const isActive = activeIndex === sheetIndex;

              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setActiveIndex(sheetIndex)}
                  aria-label={`View ${mat.title} in catalogue`}
                  className={`group flex flex-col items-center text-center p-1.5 border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#800D2B] ${
                    isActive
                      ? 'bg-[#800D2B] border-[#800D2B] text-[#FFF9F0] shadow-md -translate-y-0.5'
                      : 'bg-[#C49A55]/[0.08] border-[#C49A55]/45 text-[#490619] hover:bg-[#800D2B]/[0.08] hover:border-[#800D2B] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="w-full aspect-square max-w-[68px] overflow-hidden border border-[#C49A55]/35">
                    <img
                      src={mat.image}
                      alt={mat.shortLabel}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <span
                    className={`mt-1 text-[10.5px] font-medium leading-tight truncate w-full ${
                      isActive ? 'text-[#DFC085]' : 'text-[#490619]'
                    }`}
                  >
                    {mat.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Materials Strip (visible below stage on <768px) */}
        <div className="md:hidden px-4 py-3.5 border-t border-[#C49A55]/25">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#800D2B] font-semibold">
              <Sparkles size={11} className="text-[#C49A55]" />
              <span>Materials Used</span>
            </span>
            {isShowingMaterial && (
              <button
                type="button"
                onClick={() => setActiveIndex(0)}
                className="text-[11px] font-medium text-[#800D2B] hover:underline cursor-pointer"
              >
                ← Back to Jewels
              </button>
            )}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {MATERIALS_USED.map((mat, mIdx) => {
              const sheetIndex = materialStartIndex + mIdx;
              const isActive = activeIndex === sheetIndex;

              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setActiveIndex(sheetIndex)}
                  className={`flex flex-col items-center p-1 border text-center cursor-pointer ${
                    isActive
                      ? 'bg-[#800D2B] border-[#800D2B] text-[#FFF9F0]'
                      : 'bg-[#C49A55]/[0.08] border-[#C49A55]/45 text-[#490619]'
                  }`}
                >
                  <img
                    src={mat.image}
                    alt={mat.shortLabel}
                    className="w-full aspect-square object-cover"
                  />
                  <span className="mt-1 text-[9.5px] font-medium truncate w-full">
                    {mat.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
          </div>
        )}
      </div>
    </section>
  );
};
