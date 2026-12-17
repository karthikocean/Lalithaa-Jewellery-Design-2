import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { HeroSection } from '../components/hero/HeroSection';
import { CutoutImg } from '../components/common/CutoutImg';
import { JewelleryCard } from '../components/jewellery/JewelleryCard';
import { JewelleryModal } from '../components/jewellery/JewelleryModal';
import { ProductViewPage } from '../components/jewellery/ProductViewPage';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { AboutSection } from '../components/sections/AboutSection';
import { AtelierVideoBannerSection } from '../components/sections/AtelierVideoBannerSection';
import { CategoriesSection } from '../components/sections/CategoriesSection';
import { CraftsmanshipProcessSection } from '../components/sections/CraftsmanshipProcessSection';
import { CraftsmanshipSection } from '../components/sections/CraftsmanshipSection';
import { EnquirySection } from '../components/sections/EnquirySection';
import { JewelShowcaseSection } from '../components/sections/JewelShowcaseSection';
import { ProductLookbookSection } from '../components/sections/ProductLookbookSection';
import { ProductsSection } from '../components/sections/ProductsSection';
import { WearingExperienceSection } from '../components/sections/WearingExperienceSection';
import {
  JEWELLERY_CATEGORIES,
  JEWELLERY_PRODUCTS,
  type JewelleryCategorySlug,
  type JewelleryProduct,
} from '../data/jewellery';
import { DIAMOND_COLLECTION_PRODUCTS } from '../data/diamondCollection';
import { navigateTo } from '../utils/navigation';

export const Home: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<JewelleryProduct | null>(null);
  const [activeProductPage, setActiveProductPage] = useState<JewelleryProduct | null>(null);
  const [activeCategoryModal, setActiveCategoryModal] =
    useState<JewelleryCategorySlug | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [bagIds, setBagIds] = useState<string[]>([]);
  const [drawerMode, setDrawerMode] = useState<'wishlist' | 'bag' | null>(null);
  const [enquiryNote, setEnquiryNote] = useState('');

  const scrollToSection = (sectionId: string) => {
    const targetId = sectionId === 'categories' ? 'categories' : sectionId;
    if (activeProductPage) {
      setActiveProductPage(null);
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectProductById = (productId: string) => {
    const found = JEWELLERY_PRODUCTS.find((p) => p.id === productId);
    if (found) setSelectedProduct(found);
  };

  const handleOpenProductPage = (product: JewelleryProduct) => {
    setSelectedProduct(null);
    setActiveCategoryModal(null);
    setDrawerMode(null);
    const matched = DIAMOND_COLLECTION_PRODUCTS.find(
      (cp) =>
        cp.id === product.id ||
        cp.name.toLowerCase() === product.name.toLowerCase() ||
        cp.category === product.category
    );
    navigateTo(`/products/${matched ? matched.slug : DIAMOND_COLLECTION_PRODUCTS[0].slug}`);
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToBag = (productId: string) => {
    setBagIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleEnquireProduct = (product: JewelleryProduct) => {
    setSelectedProduct(null);
    setDrawerMode(null);
    setEnquiryNote(`Enquiry regarding: ${product.name}`);
    scrollToSection('enquiry');
  };

  const categoryProducts = useMemo(() => {
    if (!activeCategoryModal) return [];
    if (activeCategoryModal === 'sets') {
      return JEWELLERY_PRODUCTS.filter(
        (p) =>
          p.category === 'sets' ||
          p.category === 'necklaces' ||
          p.category === 'earrings'
      );
    }
    return JEWELLERY_PRODUCTS.filter((p) => p.category === activeCategoryModal);
  }, [activeCategoryModal]);

  const activeCategoryMeta = JEWELLERY_CATEGORIES.find(
    (c) => c.id === activeCategoryModal
  );

  const drawerProducts = useMemo(() => {
    const ids = drawerMode === 'wishlist' ? wishlistIds : bagIds;
    return JEWELLERY_PRODUCTS.filter((p) => ids.includes(p.id));
  }, [bagIds, drawerMode, wishlistIds]);

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Header
        wishlistIds={wishlistIds}
        bagIds={bagIds}
        onSelectCategory={(category) => setActiveCategoryModal(category)}
        onSelectProduct={(product) => handleOpenProductPage(product)}
        onScrollToSection={scrollToSection}
        onToggleWishlistDrawer={() =>
          setDrawerMode((prev) => (prev === 'wishlist' ? null : 'wishlist'))
        }
        onToggleBagDrawer={() =>
          setDrawerMode((prev) => (prev === 'bag' ? null : 'bag'))
        }
      />

      <main className="flex-1">
        {activeProductPage ? (
          <ProductViewPage
            product={activeProductPage}
            wishlistIds={wishlistIds}
            bagIds={bagIds}
            onBack={() => setActiveProductPage(null)}
            onSelectProduct={handleOpenProductPage}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onEnquireProduct={handleEnquireProduct}
          />
        ) : (
          <>
            <HeroSection
              onSelectProductById={handleSelectProductById}
              onExploreClick={() => navigateTo('/collections/diamond-jewellery')}
            />
            <AboutSection onEnquireClick={() => scrollToSection('enquiry')} />
            <AtelierVideoBannerSection
              onExploreClick={() => navigateTo('/collections/diamond-jewellery')}
            />
            <CategoriesSection
              onSelectCategory={(category) => {
                const targetCat = category === 'sets' ? 'all' : category;
                navigateTo(
                  targetCat === 'all'
                    ? '/collections/diamond-jewellery'
                    : `/collections/diamond-jewellery?category=${targetCat}`
                );
              }}
            />
            <WearingExperienceSection
              onEnquireItem={(title) => {
                setEnquiryNote(`Enquiry regarding: ${title}`);
                scrollToSection('enquiry');
              }}
            />
            <JewelShowcaseSection onSelectProduct={handleOpenProductPage} />
            <ProductLookbookSection />
            <ProductsSection
              wishlistIds={wishlistIds}
              bagIds={bagIds}
              onOpenProductPage={handleOpenProductPage}
              onQuickInspect={(product) => setSelectedProduct(product)}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
            />
            <CraftsmanshipSection onEnquireClick={() => scrollToSection('enquiry')} />
            <CraftsmanshipProcessSection
              onEnquireClick={() => scrollToSection('enquiry')}
            />
            <EnquirySection preselectedProductNote={enquiryNote} />
          </>
        )}
      </main>

      <Footer
        onScrollToSection={scrollToSection}
        onSelectCategory={(category) => setActiveCategoryModal(category)}
      />

      {/* Interactive Product Detail & 3D/360/Zoom Viewer Modal */}
      <JewelleryModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        isInBag={selectedProduct ? bagIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
        onEnquireProduct={handleEnquireProduct}
        onOpenFullPage={handleOpenProductPage}
      />

      {/* Category Collection Modal */}
      <AnimatePresence>
        {activeCategoryModal && activeCategoryMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#211817]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setActiveCategoryModal(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeCategoryMeta.title} Collection`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFF9F0] border border-[#C49A55]/70 max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setActiveCategoryModal(null)}
                aria-label="Close collection dialog"
                className="absolute top-4 right-4 text-[#5A4A46] hover:text-[#800D2B] cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="mb-5">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#800D2B] font-medium">
                  THE DIAMOND COLLECTION
                </span>
                <h3 className="font-display text-3xl font-semibold text-[#490619] mt-0.5">
                  {activeCategoryMeta.title}
                </h3>
                <p className="text-xs text-[#5A4A46] mt-1">{activeCategoryMeta.subtitle}</p>
              </div>

              <div className="gold-rule mb-5" />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryProducts.map((product) => (
                  <JewelleryCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onInspect={(p) => handleOpenProductPage(p)}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wishlist / Enquiry Bag Side Drawer */}
      <AnimatePresence>
        {drawerMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#211817]/55 backdrop-blur-xs flex justify-end"
            onClick={() => setDrawerMode(null)}
            role="dialog"
            aria-modal="true"
            aria-label={drawerMode === 'wishlist' ? 'Saved Wishlist' : 'Enquiry Selection'}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#FFF9F0] border-l border-[#C49A55]/60 h-full flex flex-col justify-between p-6 shadow-2xl"
            >
              <div className="flex flex-col min-h-0 flex-1">
                <div className="flex items-center justify-between pb-4 border-b border-[#C49A55]/35">
                  <div className="flex items-center gap-2">
                    {drawerMode === 'wishlist' ? (
                      <Heart size={18} className="text-[#800D2B]" />
                    ) : (
                      <ShoppingBag size={18} className="text-[#800D2B]" />
                    )}
                    <h3 className="font-display text-2xl font-semibold text-[#490619]">
                      {drawerMode === 'wishlist' ? 'Your Wishlist' : 'Selected Pieces'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerMode(null)}
                    aria-label="Close drawer"
                    className="text-[#5A4A46] hover:text-[#800D2B] cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto py-4 space-y-3">
                  {drawerProducts.length === 0 ? (
                    <div className="text-center py-12 px-4">
                      <p className="font-display text-xl text-[#490619] mb-1">
                        No pieces selected yet
                      </p>
                      <p className="text-xs text-[#5A4A46] leading-relaxed">
                        Click any gold hotspot on our diamond collection or explore categories to save pieces here.
                      </p>
                    </div>
                  ) : (
                    drawerProducts.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 bg-[#F8F1E7]/65 border border-[#C49A55]/35"
                      >
                        <CutoutImg
                          src={item.image}
                          removeBackdrop={item.removeBackdrop}
                          alt={item.name}
                          className="w-16 h-16 object-contain shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-base font-semibold text-[#490619] truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] uppercase tracking-wider text-[#800D2B]">
                            {item.categoryLabel}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleOpenProductPage(item)}
                            className="mt-1 text-xs underline text-[#490619] hover:text-[#800D2B] cursor-pointer"
                          >
                            View Product Page
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            drawerMode === 'wishlist'
                              ? handleToggleWishlist(item.id)
                              : handleAddToBag(item.id)
                          }
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-[#5A4A46] hover:text-[#800D2B] cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {drawerProducts.length > 0 && (
                <div className="pt-4 border-t border-[#C49A55]/35">
                  <button
                    type="button"
                    onClick={() => {
                      const names = drawerProducts.map((p) => p.name).join(', ');
                      setEnquiryNote(`Enquiry regarding: ${names}`);
                      setDrawerMode(null);
                      scrollToSection('enquiry');
                    }}
                    className="btn-burgundy w-full rounded-full py-3 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Enquire About Selected Pieces</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
