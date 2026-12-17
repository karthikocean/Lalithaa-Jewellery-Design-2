import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gem,
  Heart,
  MessageCircle,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  DIAMOND_COLLECTION_PRODUCTS,
  type DiamondCollectionProduct,
  type MetalOption,
} from '../data/diamondCollection';
import {
  DiamondProductViewer,
  type DetailViewMode,
} from '../components/collection/DiamondProductViewer';
import { CutoutImg } from '../components/common/CutoutImg';
import { ShowroomConciergeModal } from '../components/collection/ShowroomConciergeModal';
import { navigateTo } from '../utils/navigation';

gsap.registerPlugin(ScrollTrigger);

interface ProductDetailPageProps {
  slug: string;
  initialView?: DetailViewMode;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
  initialView,
  wishlistIds,
  onToggleWishlist,
}) => {
  const product: DiamondCollectionProduct = useMemo(() => {
    return (
      DIAMOND_COLLECTION_PRODUCTS.find((p) => p.slug === slug) ??
      DIAMOND_COLLECTION_PRODUCTS[0]
    );
  }, [slug]);

  const resolvedDefaultView: DetailViewMode =
    initialView ??
    (product.enable3D && product.modelUrl
      ? '3d'
      : product.rotationFrames && product.rotationFrames.length > 0
      ? '360'
      : 'model');

  const [viewMode, setViewMode] = useState<DetailViewMode>(resolvedDefaultView);
  const [selectedMetal, setSelectedMetal] = useState<MetalOption>(
    () =>
      product.availableMetals.find((m) => m.id === product.defaultMetalId) ??
      product.availableMetals[0]
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(
    () => product.sizeOptions[1] ?? product.sizeOptions[0] ?? null
  );
  const [openAccordion, setOpenAccordion] = useState<string>('jewellery');
  const [conciergeModal, setConciergeModal] = useState<'enquiry' | 'viewing' | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const parallaxImgRef = useRef<HTMLDivElement>(null);
  const relatedTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewMode(resolvedDefaultView);
    const defaultMetal =
      product.availableMetals.find((m) => m.id === product.defaultMetalId) ??
      product.availableMetals[0];
    setSelectedMetal(defaultMetal);
    setSelectedSize(product.sizeOptions[1] ?? product.sizeOptions[0] ?? null);
    setOpenAccordion('jewellery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product, resolvedDefaultView]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.detail-enter', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
      });

      if (parallaxImgRef.current) {
        gsap.fromTo(
          parallaxImgRef.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: parallaxImgRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.finer-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, [product.id]);

  const isWishlisted = wishlistIds.includes(product.id);

  const complementaryProducts = useMemo(
    () =>
      product.complementarySlugs
        .map((s) => DIAMOND_COLLECTION_PRODUCTS.find((p) => p.slug === s))
        .filter((p): p is DiamondCollectionProduct => Boolean(p))
        .slice(0, 3),
    [product.complementarySlugs]
  );

  const relatedProducts = useMemo(
    () =>
      product.relatedSlugs
        .map((s) => DIAMOND_COLLECTION_PRODUCTS.find((p) => p.slug === s))
        .filter((p): p is DiamondCollectionProduct => Boolean(p))
        .slice(0, 4),
    [product.relatedSlugs]
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — Lalithaa Jewellery`,
          text: product.shortDescription,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    } catch {
      setShareCopied(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello Lalithaa Jewellery, I would like to enquire about the ${product.name} (SKU: ${product.sku}, ${selectedMetal.label}${
      selectedSize ? `, Size: ${selectedSize}` : ''
    }).`
  );

  const accordionSections = [
    { id: 'jewellery', title: 'Jewellery Details', items: product.accordions.jewelleryDetails },
    { id: 'diamond', title: 'Diamond Specifications', items: product.accordions.diamondSpecifications },
    { id: 'metal', title: 'Metal Specifications', items: product.accordions.metalSpecifications },
    { id: 'certification', title: 'Certification', items: product.accordions.certification },
    { id: 'care', title: 'Jewellery Care', items: product.accordions.jewelleryCare },
  ];

  const scrollRelatedTrack = (dir: -1 | 1) => {
    const el = relatedTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div ref={pageRef} className="w-full overflow-x-clip bg-[#FAF5EB] text-[#211817] min-h-screen">
      {/* Main Split-Screen Editorial Product Showcase */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-8 pb-16 sm:pb-20">
        {/* Desktop Composition: Left 58% / Right 42% (Contained cleanly inside 1400px container) */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
          {/* LEFT 58%: Interactive Product Experience */}
          <div className="detail-enter w-full lg:w-[58%] min-w-0 lg:sticky lg:top-[96px]">
            <DiamondProductViewer
              product={product}
              selectedMetal={selectedMetal}
              mode={viewMode}
              onModeChange={setViewMode}
            />
          </div>

          {/* RIGHT 42%: Product Information & Concierge Options */}
          <div className="detail-enter w-full lg:w-[42%] min-w-0 space-y-6">
            {/* Breadcrumb Navigation */}
            <nav aria-label="Breadcrumb" className="text-[11.5px] text-[#5A4A46] flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="hover:text-[#740D2B] cursor-pointer"
              >
                Home
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => navigateTo('/collections/diamond-jewellery')}
                className="hover:text-[#740D2B] cursor-pointer"
              >
                Diamond Collection
              </button>
              <span>/</span>
              <span className="text-[#740D2B]">{product.categoryLabel}</span>
              <span>/</span>
              <span className="text-[#490619] font-medium truncate max-w-[180px]">
                {product.name}
              </span>
            </nav>

            {/* Collection Name, Product Name & SKU */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="text-[11px] uppercase tracking-[0.26em] text-[#740D2B] font-semibold">
                  {product.collectionName}
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#5A4A46]">
                  SKU: {product.sku}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-[2.45rem] font-semibold text-[#490619] leading-tight">
                {product.name}
              </h1>

              <div className="mt-4 h-[1px] bg-gradient-to-r from-[#C9A46A] via-[#C9A46A]/45 to-transparent" />

              <p className="mt-4 text-[15px] text-[#211817]/90 leading-relaxed">
                {product.shortDescription}
              </p>

              <p className="mt-3 text-sm text-[#5A4A46] italic font-serif-italic leading-relaxed">
                {product.editorialNarrative}
              </p>
            </div>

            {/* Metal Selection with Circular Colour Swatches */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.2em] text-[#490619] font-semibold">
                  Precious Metal
                </span>
                <span className="text-[#740D2B] font-medium">{selectedMetal.label}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {product.availableMetals.map((metal) => {
                  const active = selectedMetal.id === metal.id;
                  return (
                    <button
                      key={metal.id}
                      type="button"
                      onClick={() => setSelectedMetal(metal)}
                      aria-label={`Select ${metal.label}`}
                      aria-pressed={active}
                      className={`group flex items-center gap-2.5 px-3 py-1.5 border transition-all cursor-pointer ${
                        active
                          ? 'border-[#740D2B] bg-[#740D2B]/[0.06]'
                          : 'border-[#C9A46A]/50 hover:border-[#740D2B]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border border-[#211817]/25 transition-transform ${
                          active ? 'scale-110 ring-2 ring-[#740D2B] ring-offset-2 ring-offset-[#FAF5EB]' : ''
                        }`}
                        style={{ backgroundColor: metal.swatchHex }}
                      />
                      <span className="text-xs text-[#490619]">{metal.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Applicable Ring / Bracelet / Bangle Size Selection */}
            {product.sizeType !== 'none' && product.sizeOptions.length > 0 && (
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.2em] text-[#490619] font-semibold">
                    {product.sizeType === 'ring'
                      ? 'Ring Size'
                      : product.sizeType === 'bangle'
                      ? 'Bangle Size'
                      : 'Bracelet Fit'}
                  </span>
                  <span className="text-[#5A4A46]">Complimentary sizing consultation</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizeOptions.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#740D2B] text-[#FAF5EB] border-[#740D2B]'
                            : 'bg-[#FAF5EB] text-[#490619] border-[#C9A46A]/50 hover:border-[#740D2B]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Diamond Shape, Setting, Certification & Availability Specifications */}
            <div className="border-y border-[#C9A46A]/35 py-4 space-y-3 text-xs sm:text-[13px]">
              <div className="flex items-start gap-2.5">
                <Gem size={15} className="text-[#740D2B] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5A4A46]">Diamond Shape &amp; Setting: </span>
                  <span className="text-[#490619] font-medium">
                    {product.diamondShape} — {product.settingStyle}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Award size={15} className="text-[#740D2B] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5A4A46]">Certification: </span>
                  <span className="text-[#490619]">{product.certificationInfo}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <ShieldCheck size={15} className="text-[#740D2B] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5A4A46]">Availability: </span>
                  <span className="text-[#490619]">{product.availabilityInfo}</span>
                </div>
              </div>
            </div>

            {/* Primary & Secondary CTAs + Concierge Actions */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => setConciergeModal('enquiry')}
                className="w-full py-3.5 px-6 bg-[#740D2B] text-[#FAF5EB] border border-[#C9A46A]/45 text-xs sm:text-[13px] uppercase tracking-[0.2em] font-medium inline-flex items-center justify-center gap-2.5 hover:bg-[#5E0A22] transition-colors cursor-pointer"
              >
                <span>Enquire About This Jewellery</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={() => setConciergeModal('viewing')}
                className="w-full py-3 px-6 bg-transparent text-[#740D2B] border border-[#740D2B]/75 text-xs sm:text-[13px] uppercase tracking-[0.2em] font-medium hover:bg-[#740D2B]/8 transition-colors cursor-pointer"
              >
                Book a Private Viewing
              </button>

              {/* WhatsApp Enquiry, Wishlist, Share */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <a
                  href={`https://wa.me/?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 border border-[#C9A46A]/55 text-[#490619] hover:border-[#740D2B] hover:text-[#740D2B] text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  className={`py-2.5 px-3 border text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#740D2B]/10 border-[#740D2B] text-[#740D2B]'
                      : 'border-[#C9A46A]/55 text-[#490619] hover:border-[#740D2B]'
                  }`}
                >
                  <Heart size={14} className={isWishlisted ? 'fill-current' : ''} />
                  <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="py-2.5 px-3 border border-[#C9A46A]/55 text-[#490619] hover:border-[#740D2B] hover:text-[#740D2B] text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {shareCopied ? <Check size={14} /> : <Share2 size={14} />}
                  <span>{shareCopied ? 'Copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD 1: Experience the Elegance — Full-Width Cinematic Lifestyle Section */}
      <section className="relative w-full overflow-hidden border-y border-[#C9A46A]/35 bg-[#F4EAD8]">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#C9A46A]" />
                <span className="text-[11px] uppercase tracking-[0.26em] text-[#740D2B] font-semibold">
                  ON-SKIN HARMONY
                </span>
              </div>

              <h2 className="leading-[0.98]">
                <span className="block font-display text-4xl sm:text-5xl font-semibold text-[#490619]">
                  Experience the
                </span>
                <span className="block font-serif-italic italic text-4xl sm:text-5xl text-[#740D2B] font-normal mt-1">
                  Elegance
                </span>
              </h2>

              <p className="text-sm sm:text-[15.5px] text-[#211817]/90 leading-relaxed">
                {product.craftNote}
              </p>

              <p className="text-xs uppercase tracking-[0.2em] text-[#740D2B] pt-2">
                {product.collectionName} • {selectedMetal.label}
              </p>
            </div>

            <div className="lg:col-span-7 overflow-hidden border border-[#C9A46A]/45 bg-[#FAF5EB]">
              <div ref={parallaxImgRef} className="w-full h-[360px] sm:h-[480px] will-change-transform">
                {product.modelVideo ? (
                  <video
                    src={product.modelVideo}
                    poster={product.modelImage}
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label={`${product.name} editorial motion preview`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={product.modelImage}
                    alt={`${product.name} editorial lifestyle portrait`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD 2: The Finer Details — Two-Column Editorial Close-Up */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-22 border-b border-[#C9A46A]/30">
        <div className="text-center mb-10 sm:mb-12">
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#740D2B] font-semibold">
            ARTISAN MACRO STUDIES
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-[2.75rem] font-semibold text-[#490619]">
            The Finer <span className="font-serif-italic italic text-[#740D2B] font-normal">Details</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <article className="finer-reveal space-y-4">
            <div className="aspect-[16/11] overflow-hidden border border-[#C9A46A]/45 bg-[#F4EAD8]">
              <img
                src={product.finerDetails.facetImage}
                alt={product.finerDetails.facetTitle}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#490619]">
              {product.finerDetails.facetTitle}
            </h3>
            <p className="text-sm text-[#5A4A46] leading-relaxed">
              {product.finerDetails.facetCaption}
            </p>
          </article>

          <article className="finer-reveal space-y-4">
            <div className="aspect-[16/11] overflow-hidden border border-[#C9A46A]/45 bg-[#F4EAD8]">
              <img
                src={product.finerDetails.craftImage}
                alt={product.finerDetails.craftTitle}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#490619]">
              {product.finerDetails.craftTitle}
            </h3>
            <p className="text-sm text-[#5A4A46] leading-relaxed">
              {product.finerDetails.craftCaption}
            </p>
          </article>
        </div>
      </section>

      {/* BELOW THE FOLD 3: Product Specifications Accordions */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="text-center mb-10">
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#740D2B] font-semibold">
            SHOWROOM DOSSIER
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-[2.55rem] font-semibold text-[#490619]">
            Product <span className="font-serif-italic italic text-[#740D2B] font-normal">Specifications</span>
          </h2>
        </div>

        <div className="border-t border-[#C9A46A]/45 divide-y divide-[#C9A46A]/45">
          {accordionSections.map((sec) => {
            const isOpen = openAccordion === sec.id;
            return (
              <div key={sec.id}>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(isOpen ? '' : sec.id)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between text-left cursor-pointer group"
                >
                  <span className="font-display text-xl sm:text-2xl font-semibold text-[#490619] group-hover:text-[#740D2B] transition-colors">
                    {sec.title}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[#740D2B] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="pb-6 pr-6 space-y-2">
                    {sec.items.map((line, i) => (
                      <p key={i} className="text-sm text-[#5A4A46] leading-relaxed">
                        • {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* BELOW THE FOLD 4: Complete the Look */}
      <section className="border-t border-[#C9A46A]/35 bg-[#F7F0E3]/65 py-16 sm:py-20">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#740D2B] font-semibold">
                CURATED PAIRING
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-[2.6rem] font-semibold text-[#490619]">
                Complete the <span className="font-serif-italic italic text-[#740D2B] font-normal">Look</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/collections/diamond-jewellery')}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#740D2B] font-medium hover:underline cursor-pointer"
            >
              <span>View Full Collection</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {complementaryProducts.map((comp) => (
              <article
                key={comp.id}
                onClick={() => navigateTo(`/products/${comp.slug}`)}
                className="group bg-[#FAF5EB] border border-[#C9A46A]/45 hover:border-[#740D2B] transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[4/4.2] bg-[#F4EAD8]/55 overflow-hidden border-b border-[#C9A46A]/30">
                  <CutoutImg
                    src={comp.image}
                    removeBackdrop={comp.removeBackdrop}
                    alt={comp.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-contain p-6 transition-all duration-700 group-hover:opacity-0 group-hover:scale-105"
                  />
                  <img
                    src={comp.modelImage}
                    alt={`${comp.name} worn by model`}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105"
                  />
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#740D2B]">
                      {comp.collectionName}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[#490619] group-hover:text-[#740D2B] transition-colors">
                      {comp.name}
                    </h3>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#740D2B] font-medium">
                    <span>Explore Piece</span>
                    <ArrowRight size={12} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD 5: You May Also Love — 4-Product Horizontal Carousel */}
      <section className="border-t border-[#C9A46A]/35 py-16 sm:py-20 bg-[#FAF5EB]">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#740D2B] font-semibold">
                EXQUISITE SUGGESTIONS
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-[2.5rem] font-semibold text-[#490619]">
                You May Also <span className="font-serif-italic italic text-[#740D2B] font-normal">Love</span>
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRelatedTrack(-1)}
                aria-label="Scroll related jewellery left"
                className="w-9 h-9 border border-[#C9A46A]/65 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollRelatedTrack(1)}
                aria-label="Scroll related jewellery right"
                className="w-9 h-9 border border-[#C9A46A]/65 text-[#490619] hover:bg-[#740D2B] hover:text-[#FAF5EB] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div
            ref={relatedTrackRef}
            className="flex gap-5 max-w-full overflow-x-auto snap-x snap-mandatory pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {relatedProducts.map((rel) => (
              <article
                key={rel.id}
                onClick={() => navigateTo(`/products/${rel.slug}`)}
                className="group snap-start shrink-0 w-[260px] sm:w-[46%] md:w-[31%] lg:w-[calc(25%-15px)] bg-[#FAF5EB] border border-[#C9A46A]/45 hover:border-[#740D2B] transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[4/4.2] bg-[#F7F0E3] overflow-hidden border-b border-[#C9A46A]/30">
                  <CutoutImg
                    src={rel.image}
                    removeBackdrop={rel.removeBackdrop}
                    alt={rel.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-contain p-5 transition-all duration-700 group-hover:opacity-0 group-hover:scale-105"
                  />
                  <img
                    src={rel.modelImage}
                    alt={`${rel.name} on model`}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#740D2B]">
                      {rel.collectionName}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#490619] group-hover:text-[#740D2B] transition-colors">
                      {rel.name}
                    </h3>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#740D2B]">
                    <span>Explore Jewellery</span>
                    <ArrowRight size={12} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ShowroomConciergeModal
        mode={conciergeModal}
        productName={product.name}
        sku={product.sku}
        selectedMetalLabel={selectedMetal.label}
        selectedSize={selectedSize}
        onClose={() => setConciergeModal(null)}
      />
    </div>
  );
};
