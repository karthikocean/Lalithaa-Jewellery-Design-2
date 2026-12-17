import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, MessageSquare, X } from 'lucide-react';

interface ShowroomConciergeModalProps {
  mode: 'enquiry' | 'viewing' | null;
  productName: string;
  sku: string;
  selectedMetalLabel: string;
  selectedSize: string | null;
  onClose: () => void;
}

export const ShowroomConciergeModal: React.FC<ShowroomConciergeModalProps> = ({
  mode,
  productName,
  sku,
  selectedMetalLabel,
  selectedSize,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={resetAndClose}
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'viewing' ? 'Book a Private Viewing' : 'Enquire About This Jewellery'}
        className="fixed inset-0 z-50 bg-[#211817]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.28 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg bg-[#FAF5EB] border border-[#C9A46A]/65 p-6 sm:p-8 shadow-2xl"
        >
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close concierge dialog"
            className="absolute top-4 right-4 text-[#5A4A46] hover:text-[#740D2B] cursor-pointer"
          >
            <X size={20} />
          </button>

          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 size={38} className="mx-auto text-[#740D2B]" />
              <h3 className="font-display text-2xl font-semibold text-[#490619]">
                {mode === 'viewing' ? 'Private Viewing Requested' : 'Concierge Enquiry Received'}
              </h3>
              <p className="text-sm text-[#5A4A46] leading-relaxed max-w-sm mx-auto">
                Our jewellery specialists have received your note for <strong className="text-[#490619]">{productName}</strong> ({selectedMetalLabel}
                {selectedSize ? `, Size ${selectedSize}` : ''}) and will connect shortly.
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-2 px-7 py-2.5 bg-[#740D2B] text-[#FAF5EB] text-xs uppercase tracking-[0.18em] cursor-pointer hover:bg-[#5E0A22]"
              >
                Return to Jewellery
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#740D2B] font-semibold">
                {mode === 'viewing' ? <Calendar size={14} /> : <MessageSquare size={14} />}
                <span>
                  {mode === 'viewing' ? 'PRIVATE SHOWROOM CONSULTATION' : 'BESPOKE JEWELLERY ENQUIRY'}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-[1.7rem] font-semibold text-[#490619] leading-snug">
                {mode === 'viewing' ? 'Book a Private Viewing' : 'Enquire About This Jewellery'}
              </h3>

              <div className="p-3 bg-[#F4EAD8]/70 border border-[#C9A46A]/45 text-xs text-[#490619] space-y-0.5">
                <p className="font-semibold">{productName}</p>
                <p className="text-[#5A4A46]">
                  SKU: {sku} • Metal: {selectedMetalLabel}
                  {selectedSize ? ` • Size: ${selectedSize}` : ''}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Full Name"
                  className="luxury-input px-3.5 py-2.5 text-xs"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number"
                  className="luxury-input px-3.5 py-2.5 text-xs"
                />
              </div>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address (Optional)"
                className="luxury-input w-full px-3.5 py-2.5 text-xs"
              />

              {mode === 'viewing' && (
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  aria-label="Preferred viewing date"
                  className="luxury-input w-full px-3.5 py-2.5 text-xs"
                />
              )}

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred metal finish, custom sizing note, or bridal styling questions..."
                className="luxury-input w-full px-3.5 py-2.5 text-xs resize-none"
              />

              <button
                type="submit"
                className="w-full py-3 bg-[#740D2B] text-[#FAF5EB] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#5E0A22] transition-colors cursor-pointer"
              >
                {mode === 'viewing' ? 'Confirm Viewing Request' : 'Submit Concierge Enquiry'}
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
