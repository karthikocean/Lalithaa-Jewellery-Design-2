import React, { useState } from 'react';
import { MapPin, Phone, Mail, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { JEWELLERY_CATEGORIES, type JewelleryCategorySlug } from '../../data/jewellery';

interface FooterProps {
  onScrollToSection: (sectionId: string) => void;
  onSelectCategory: (category: JewelleryCategorySlug) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onScrollToSection,
  onSelectCategory,
}) => {
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer
      className="relative text-[#FFF9F0] overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #750B28 0%, #5B061D 62%, #490619 100%)',
      }}
    >
      {/* Top subtle gold hairline */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#C49A55]/60 to-transparent" />

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-6 items-start">
          {/* Brand Logo */}
          <div className="lg:col-span-3 flex flex-col items-start">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onScrollToSection('home');
              }}
              aria-label="Lalithaa Jewellery Top"
            >
              <BrandLogo variant="ivory" />
            </a>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-medium text-[#FFF9F0] tracking-wide mb-3.5">
              Quick Links
            </h3>
            <ul className="space-y-2 text-[13.5px] text-[#F8F1E7]/85 font-light">
              {[
                { label: 'Home', id: 'home' },
                { label: 'About Us', id: 'about' },
                { label: 'Products', id: 'products' },
                { label: 'Craftsmanship', id: 'craftsmanship' },
                { label: 'Contact', id: 'enquiry' },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onScrollToSection(item.id);
                    }}
                    className="hover:text-[#DFC085] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Collections */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-medium text-[#FFF9F0] tracking-wide mb-3.5">
              Our Collections
            </h3>
            <ul className="space-y-2 text-[13.5px] text-[#F8F1E7]/85 font-light">
              {JEWELLERY_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-[#DFC085] transition-colors cursor-pointer text-left"
                  >
                    {cat.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit Our Store (verified-safe showroom guidance, avoiding unverified placeholder contact claims) */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-medium text-[#FFF9F0] tracking-wide mb-3.5">
              Visit Our Store
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#F8F1E7]/85 font-light">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-[#C49A55] shrink-0 mt-0.5" />
                <span>Flagship Showrooms — Directory shared upon consultation</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={15} className="text-[#C49A55] shrink-0 mt-0.5" />
                <button
                  type="button"
                  onClick={() => onScrollToSection('enquiry')}
                  className="text-left hover:text-[#DFC085] transition-colors cursor-pointer"
                >
                  Request a callback via Custom Enquiry
                </button>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="text-[#C49A55] shrink-0 mt-0.5" />
                <button
                  type="button"
                  onClick={() => onScrollToSection('enquiry')}
                  className="text-left hover:text-[#DFC085] transition-colors cursor-pointer"
                >
                  Concierge enquiries handled online
                </button>
              </li>
            </ul>
          </div>

          {/* Follow Us */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-medium text-[#FFF9F0] tracking-wide mb-3.5">
              Follow Us
            </h3>
            <div className="flex items-center gap-3.5 text-[#F8F1E7]/90">
              <a
                href="#enquiry"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection('enquiry');
                }}
                aria-label="Instagram"
                className="p-1.5 rounded-full border border-[#C49A55]/35 hover:border-[#DFC085] hover:text-[#DFC085] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="#enquiry"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection('enquiry');
                }}
                aria-label="Facebook"
                className="p-1.5 rounded-full border border-[#C49A55]/35 hover:border-[#DFC085] hover:text-[#DFC085] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="#enquiry"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection('enquiry');
                }}
                aria-label="YouTube"
                className="p-1.5 rounded-full border border-[#C49A55]/35 hover:border-[#DFC085] hover:text-[#DFC085] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3v6z" />
                </svg>
              </a>
              <a
                href="#enquiry"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection('enquiry');
                }}
                aria-label="LinkedIn"
                className="p-1.5 rounded-full border border-[#C49A55]/35 hover:border-[#DFC085] hover:text-[#DFC085] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 pt-5 border-t border-[#C49A55]/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#F8F1E7]/75">
          <p>© 2026 Lalithaa Jewellery. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="hover:text-[#DFC085] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-[#C49A55]/50">|</span>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="hover:text-[#DFC085] transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 bg-[#211817]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={policyModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        >
          <div className="bg-[#FFF9F0] text-[#211817] max-w-lg w-full p-6 sm:p-8 border border-[#C49A55]/60 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              aria-label="Close legal dialog"
              className="absolute top-4 right-4 text-[#5A4A46] hover:text-[#800D2B] cursor-pointer"
            >
              <X size={20} />
            </button>
            <h4 className="font-display text-2xl font-semibold text-[#490619] mb-3">
              {policyModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </h4>
            <div className="gold-rule mb-4" />
            <p className="text-sm text-[#5A4A46] leading-relaxed">
              {policyModal === 'privacy'
                ? 'Information submitted through custom jewellery enquiry forms is used solely by Lalithaa Jewellery specialists to respond to your bespoke design request and schedule showroom consultations.'
                : 'Jewellery designs showcased on this digital experience represent curated heritage collections. Availability, bespoke customization timelines, and showroom consultation details are confirmed directly with our jewellery specialists.'}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
};
