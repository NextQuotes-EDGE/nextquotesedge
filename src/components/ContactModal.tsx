import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ContactForm from './ContactForm.tsx';
import { useContactModal } from '../lib/ContactModalContext.tsx';

export default function ContactModal() {
  const { isOpen, close } = useContactModal();

  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={close}
          role="presentation"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[520px] lg:w-[580px] h-dvh bg-[#0B0F19]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Contact form"
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-white/10">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-brand-light mb-1">
                  Project Inquiry
                </div>
                <h2 className="text-2xl font-bold text-white">Tell Us About Your Project</h2>
                <p className="text-sm text-gray-400 mt-1">
                  Share your architecture goals, timeline, and scope so we can hit the ground running.
                </p>
              </div>
              <button
                onClick={close}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                aria-label="Close contact form"
                id="close-contact-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
              <ContactForm />
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
