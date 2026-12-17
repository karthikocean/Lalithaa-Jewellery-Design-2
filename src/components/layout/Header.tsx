import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandLogo } from '../common/BrandLogo';
import { navigateTo } from '../../utils/navigation';
import {
  JEWELLERY_CATEGORIES,
  type JewelleryCategorySlug,
  type JewelleryProduct,
} from '../../data/jewellery';

interface HeaderProps {
  wishlistIds?: string[];
  bagIds?: string[];
  onSelectCategory?: (category: JewelleryCategorySlug) => void;
  onSelectProduct?: (product: JewelleryProduct) => void;
  onScrollToSection: (sectionId: string) => void;
  onToggleWishlistDrawer?: () => void;
  onToggleBagDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onScrollToSection,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setActiveNav(sectionId);
    setMobileMenuOpen(false);
    setProductsOpen(false);
    onScrollToSection(sectionId);
  };

  const isCollectionRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/collections/') ||
      window.location.pathname.startsWith('/products/'));

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF3E8]/96 backdrop-blur-md shadow-[0_6px_26px_-14px_rgba(73,6,25,0.22)] border-b border-[#C49A55]/35'
            : 'bg-[#FAF3E8]/96 border-b border-[#C49A55]/25'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 h-[76px] grid grid-cols-3 items-center gap-4">
        {/* Left Navigation Group (Desktop) / Balance Spacer (Mobile) */}
        <nav
          aria-label="Primary Left Navigation"
          className="flex items-center justify-start gap-6 xl:gap-8 text-[15px] font-body font-normal text-[#211817]"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            data-active={!isCollectionRoute && activeNav === 'home'}
            className="hidden lg:inline-block nav-link-underline py-1 hover:text-[#800D2B] transition-colors"
          >
            Home
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('about');
            }}
            data-active={!isCollectionRoute && activeNav === 'about'}
            className="hidden lg:inline-block nav-link-underline py-1 hover:text-[#800D2B] transition-colors"
          >
            About
          </a>

          {/* Products Navigation & Quick Collection Menu */}
          <div
            ref={dropdownRef}
            className="relative hidden lg:block"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setProductsOpen(false);
                setActiveNav('categories');
                navigateTo('/collections/diamond-jewellery');
              }}
              aria-expanded={productsOpen}
              aria-haspopup="true"
              data-active={isCollectionRoute || activeNav === 'categories'}
              className="nav-link-underline py-1 inline-flex items-center gap-1 hover:text-[#800D2B] transition-colors cursor-pointer"
            >
              <span>Products</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${
                  productsOpen ? 'rotate-180 text-[#800D2B]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {productsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-0 top-full pt-3 w-[320px] z-50"
                >
                  <div className="bg-[#FFF9F0] border border-[#C49A55]/50 shadow-[0_18px_40px_-14px_rgba(73,6,25,0.28)] py-3 px-2">
                    <div className="px-3 pb-2 mb-1 border-b border-[#C49A55]/25 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#800D2B] font-medium">
                        Diamond Collections
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setProductsOpen(false);
                          setActiveNav('categories');
                          navigateTo('/collections/diamond-jewellery');
                        }}
                        className="text-[11px] text-[#490619] hover:text-[#800D2B] underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>
                    {JEWELLERY_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setProductsOpen(false);
                          setActiveNav('categories');
                          navigateTo(
                            cat.id === 'sets'
                              ? '/collections/diamond-jewellery'
                              : `/collections/diamond-jewellery?category=${cat.id}`
                          );
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-[#F8F1E7] transition-colors group cursor-pointer"
                      >
                        <img
                          src={cat.image}
                          alt={cat.title}
                          className="w-9 h-9 object-contain shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-display text-[17px] font-semibold text-[#490619] group-hover:text-[#800D2B] leading-tight">
                            {cat.title}
                          </div>
                          <div className="text-[11.5px] text-[#5A4A46] truncate">
                            {cat.subtitle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Center: Brand Logo */}
        <div className="flex items-center justify-center shrink-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            aria-label="Lalithaa Jewellery Home"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] rounded"
          >
            <BrandLogo variant="burgundy" className="scale-[0.76] sm:scale-[0.82] origin-center" />
          </a>
        </div>

        {/* Right: Craftsmanship Link, Enquiry CTA & Mobile Menu Toggle */}
        <div className="flex items-center justify-end gap-6 xl:gap-7 shrink-0 text-[15px] font-body font-normal text-[#211817]">
          <a
            href="#craftsmanship"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('craftsmanship');
            }}
            data-active={!isCollectionRoute && activeNav === 'craftsmanship'}
            className="hidden lg:inline-block nav-link-underline py-1 hover:text-[#800D2B] transition-colors"
          >
            Craftsmanship
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('enquiry')}
            className="hidden sm:inline-flex items-center gap-2 btn-burgundy rounded-full px-5 py-2 text-[13.5px] font-medium tracking-wide cursor-pointer"
          >
            <span>Enquiry Now</span>
            <ArrowRight size={14} />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden p-1.5 text-[#490619] hover:text-[#800D2B] cursor-pointer"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-[#C49A55]/30 bg-[#FFF9F0] overflow-hidden"
          >
            <div className="px-5 py-4 flex flex-col gap-3 text-[15px]">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="text-left py-1.5 text-[#211817] hover:text-[#800D2B] border-b border-[#C49A55]/15"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className="text-left py-1.5 text-[#211817] hover:text-[#800D2B] border-b border-[#C49A55]/15"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveNav('categories');
                  navigateTo('/collections/diamond-jewellery');
                }}
                className="text-left py-1.5 text-[#211817] hover:text-[#800D2B] border-b border-[#C49A55]/15"
              >
                Products
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('craftsmanship')}
                className="text-left py-1.5 text-[#211817] hover:text-[#800D2B]"
              >
                Craftsmanship
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('enquiry')}
                className="btn-burgundy rounded-full py-2.5 px-5 text-sm font-medium inline-flex items-center justify-center gap-2 mt-1"
              >
                <span>Enquiry Now</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </header>
      <div className="h-[76px] w-full shrink-0" aria-hidden="true" />
    </>
  );
};
