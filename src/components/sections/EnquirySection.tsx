import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Gem,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  User,
  Video,
} from 'lucide-react';
import { ScrollReveal } from '../animations/ScrollReveal';
import { BrandLogo } from '../common/BrandLogo';
import { GoldBotanicalLeaves } from '../decorations/GoldBotanicals';

interface EnquirySectionProps {
  preselectedProductNote?: string;
}

type ConsultationMode = 'showroom' | 'video' | 'callback';

interface FormState {
  name: string;
  mobile: string;
  email: string;
  category: string;
  consultationMode: ConsultationMode;
  requirement: string;
}

interface FormErrors {
  name?: string;
  mobile?: string;
  email?: string;
  requirement?: string;
}

const CATEGORY_QUICK_OPTIONS = [
  'Bridal Necklace',
  'Diamond Ring',
  'Drop Earrings',
  'Tennis Bracelet',
  'Complete Bridal Set',
  'Custom Design',
];

const CONSULTATION_MODES: { id: ConsultationMode; label: string; icon: typeof Calendar }[] = [
  { id: 'showroom', label: 'Showroom Visit', icon: Calendar },
  { id: 'video', label: 'Video Preview', icon: Video },
  { id: 'callback', label: 'Expert Callback', icon: Phone },
];

async function submitCustomEnquiry(payload: FormState): Promise<void> {
  const endpoint = import.meta.env.VITE_ENQUIRY_API_URL as string | undefined;
  if (endpoint) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Submission failed with status ${res.status}`);
    }
    return;
  }

  await new Promise((resolve) => window.setTimeout(resolve, 650));
}

export const EnquirySection: React.FC<EnquirySectionProps> = ({
  preselectedProductNote = '',
}) => {
  const [form, setForm] = useState<FormState>({
    name: '',
    mobile: '',
    email: '',
    category: 'Custom Design',
    consultationMode: 'showroom',
    requirement: preselectedProductNote,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (preselectedProductNote) {
      setForm((prev) => ({
        ...prev,
        requirement: preselectedProductNote,
      }));
      setStatus('idle');
    }
  }, [preselectedProductNote]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const digits = form.mobile.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      nextErrors.mobile = 'Please enter a valid mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.requirement.trim() || form.requirement.trim().length < 5) {
      nextErrors.requirement = 'Please share your jewellery design or appointment details.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setStatus('submitting');
    setErrorMessage('');
    try {
      await submitCustomEnquiry(form);
      setStatus('success');
      setForm({
        name: '',
        mobile: '',
        email: '',
        category: 'Custom Design',
        consultationMode: 'showroom',
        requirement: '',
      });
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.'
      );
    }
  };

  return (
    <section
      id="enquiry"
      className="relative overflow-hidden paper-surface py-16 sm:py-22"
    >
      {/* Subtle Top-Right & Bottom-Left Botanical Watermarks */}
      <GoldBotanicalLeaves className="hidden lg:block absolute -right-4 top-6 w-40 opacity-45" />
      <GoldBotanicalLeaves className="hidden lg:block absolute -left-8 bottom-4 w-36 opacity-35 rotate-180" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Top Centered Editorial Heading */}
        <ScrollReveal className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#C49A55]" />
            <span className="font-body text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#490619] font-medium">
              CONTACT &amp; BESPOKE ATELIER
            </span>
            <span className="h-[1px] w-8 bg-[#C49A55]" />
          </div>

          <h2 className="leading-tight text-[#490619]">
            <span className="font-display text-[2.25rem] sm:text-[3rem] font-semibold">
              Have a{' '}
            </span>
            <span className="font-script text-[2.85rem] sm:text-[3.75rem] text-[#800D2B] font-normal px-1">
              Custom Design
            </span>
            <span className="font-display text-[2.25rem] sm:text-[3rem] font-semibold">
              {' '}
              in Mind?
            </span>
          </h2>

          <p className="mt-2.5 text-[14px] sm:text-[15px] text-[#5A4A46] leading-relaxed">
            Connect with Lalithaa Jewellery specialists for private showroom viewings,
            bridal styling, or custom-crafted diamond &amp; gemstone heirlooms.
          </p>
        </ScrollReveal>

        {/* Redesigned Luxury Split Contact Experience */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 shadow-[0_24px_60px_-24px_rgba(73,6,25,0.28)] border border-[#C49A55]/55 overflow-hidden bg-[#FFFDF9]">
          {/* Left Panel: Deep Burgundy Atelier Concierge Card */}
          <div
            className="lg:col-span-5 relative p-7 sm:p-10 text-[#FFF9F0] flex flex-col justify-between overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, #750B28 0%, #58061C 58%, #420415 100%)',
            }}
          >
            {/* Subtle Gold Corner Frame */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 border border-[#C49A55]/25"
            />

            <div className="relative z-10">
              <BrandLogo variant="ivory" className="scale-90 origin-left mb-6" />

              <h3 className="font-display text-2xl sm:text-[1.85rem] font-semibold text-[#FFF9F0] leading-snug">
                Private Bridal &amp; Bespoke Concierge
              </h3>

              <p className="mt-2.5 text-[13.5px] text-[#F8F1E7]/85 leading-relaxed font-light">
                Every milestone deserves personal attention. Share the piece or occasion you
                have in mind and our dedicated specialists will arrange a tailored viewing.
              </p>

              <div className="my-6 h-[1px] bg-gradient-to-r from-[#C49A55]/60 via-[#C49A55]/25 to-transparent" />

              {/* Concierge Highlights */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="p-2 border border-[#C49A55]/45 bg-[#FFF9F0]/5 text-[#DFC085] shrink-0">
                    <Gem size={16} />
                  </span>
                  <div>
                    <h4 className="font-display text-lg font-medium text-[#FFF9F0]">
                      Bespoke Sketch &amp; Stone Curation
                    </h4>
                    <p className="text-xs text-[#F8F1E7]/75 leading-relaxed">
                      Customize diamond settings, ruby floral accents, or coordinated bridal sets.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="p-2 border border-[#C49A55]/45 bg-[#FFF9F0]/5 text-[#DFC085] shrink-0">
                    <Calendar size={16} />
                  </span>
                  <div>
                    <h4 className="font-display text-lg font-medium text-[#FFF9F0]">
                      Priority Showroom Appointments
                    </h4>
                    <p className="text-xs text-[#F8F1E7]/75 leading-relaxed">
                      Showroom location and private suite scheduling shared upon confirmation.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="p-2 border border-[#C49A55]/45 bg-[#FFF9F0]/5 text-[#DFC085] shrink-0">
                    <Clock size={16} />
                  </span>
                  <div>
                    <h4 className="font-display text-lg font-medium text-[#FFF9F0]">
                      Dedicated Follow-Up
                    </h4>
                    <p className="text-xs text-[#F8F1E7]/75 leading-relaxed">
                      Receive design guidance directly via your preferred callback or email channel.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle Emerald Jewellery Accent Preview Strip */}
            <div className="relative z-10 mt-8 pt-5 border-t border-[#C49A55]/30 flex items-center gap-4">
              <img
                src="/assets/enquiry/emerald-enquiry.png"
                alt="Bespoke diamond and emerald bridal jewellery suite"
                loading="lazy"
                className="w-20 h-20 object-contain shrink-0 bg-[#FFF9F0]/95 p-1.5 border border-[#C49A55]/60"
              />
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.22em] text-[#DFC085] flex items-center gap-1">
                  <Sparkles size={11} />
                  <span>Atelier Showcase</span>
                </span>
                <p className="font-display text-base text-[#FFF9F0] mt-0.5 leading-snug">
                  Custom Bridal &amp; Heirloom Commissions
                </p>
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive Bespoke Contact Form */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 bg-[#FFFDF9] relative">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Preferred Consultation Type */}
              <div>
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[#800D2B] font-medium mb-2.5">
                  1. Preferred Consultation
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {CONSULTATION_MODES.map((mode) => {
                    const Icon = mode.icon;
                    const active = form.consultationMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, consultationMode: mode.id }))
                        }
                        className={`py-2.5 px-3 border text-xs font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#800D2B] text-[#FFF9F0] border-[#800D2B] shadow-xs'
                            : 'bg-[#FAF3E8]/70 text-[#490619] border-[#C49A55]/45 hover:border-[#800D2B]/60'
                        }`}
                      >
                        <Icon size={14} />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Category Interest Pills */}
              <div>
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[#800D2B] font-medium mb-2.5">
                  2. Jewellery Interest
                </span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_QUICK_OPTIONS.map((cat) => {
                    const selected = form.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, category: cat }))}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#490619] text-[#FFF9F0] border-[#490619]'
                            : 'bg-[#FFF9F0] text-[#490619] border-[#C49A55]/55 hover:border-[#800D2B]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact Fields */}
              <div className="pt-1">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[#800D2B] font-medium mb-2.5">
                  3. Your Details
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-3.5">
                  {/* Your Name */}
                  <div>
                    <div className="relative">
                      <User
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#490619]/75 pointer-events-none"
                      />
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, name: e.target.value }));
                          setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Your Name"
                        aria-label="Your Name"
                        className="luxury-input w-full pl-9 pr-3 py-2.5 text-[13px] rounded-sm"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-[11px] text-[#800D2B]">{errors.name}</p>
                    )}
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <div className="relative">
                      <Phone
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#490619]/75 pointer-events-none"
                      />
                      <input
                        type="tel"
                        name="mobile"
                        value={form.mobile}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, mobile: e.target.value }));
                          setErrors((p) => ({ ...p, mobile: undefined }));
                        }}
                        placeholder="Mobile Number"
                        aria-label="Mobile Number"
                        className="luxury-input w-full pl-9 pr-3 py-2.5 text-[13px] rounded-sm"
                      />
                    </div>
                    {errors.mobile && (
                      <p className="mt-1 text-[11px] text-[#800D2B]">{errors.mobile}</p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <div className="relative">
                      <Mail
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#490619]/75 pointer-events-none"
                      />
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, email: e.target.value }));
                          setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="Email Address"
                        aria-label="Email Address"
                        className="luxury-input w-full pl-9 pr-3 py-2.5 text-[13px] rounded-sm"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-[11px] text-[#800D2B]">{errors.email}</p>
                    )}
                  </div>
                </div>

                {/* Requirement Message */}
                <div>
                  <div className="relative">
                    <MessageSquare
                      size={15}
                      className="absolute left-3 top-3.5 text-[#490619]/75 pointer-events-none"
                    />
                    <textarea
                      name="requirement"
                      rows={3}
                      value={form.requirement}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, requirement: e.target.value }));
                        setErrors((p) => ({ ...p, requirement: undefined }));
                      }}
                      placeholder="Tell us about your occasion, design preferences, or preferred time for a consultation..."
                      aria-label="Your Requirement"
                      className="luxury-input w-full pl-9 pr-3 py-2.5 text-[13px] rounded-sm resize-none"
                    />
                  </div>
                  {errors.requirement && (
                    <p className="mt-1 text-[11px] text-[#800D2B]">{errors.requirement}</p>
                  )}
                </div>
              </div>

              {/* Status Feedback */}
              {status === 'success' && (
                <div className="p-3.5 bg-[#FAF3E8] border border-[#C49A55] text-[#490619] text-xs flex items-center gap-2.5">
                  <CheckCircle2 size={17} className="text-[#800D2B] shrink-0" />
                  <span>
                    Thank you! Your custom jewellery &amp; consultation request has been received.
                    A Lalithaa Jewellery specialist will reach out shortly.
                  </span>
                </div>
              )}

              {status === 'error' && (
                <div className="p-3.5 bg-[#800D2B]/10 border border-[#800D2B] text-[#800D2B] text-xs flex items-center gap-2.5">
                  <AlertCircle size={17} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[11.5px] text-[#5A4A46]">
                  Private appointments &amp; bespoke quotes are handled confidentially.
                </p>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-burgundy rounded-full px-8 py-3 text-[13.5px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shrink-0"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Sending Enquiry...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Enquiry</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
