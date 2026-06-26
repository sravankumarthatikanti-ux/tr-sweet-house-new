import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Phone, MapPin, Copy, Check, Clock, 
  Sparkles, ExternalLink, MessageCircle, User 
} from 'lucide-react';
import { useContact } from '../../context/ContactContext';

export const ContactPanel = () => {
  const { isOpen, closeContact } = useContact();
  const [copiedState, setCopiedState] = useState({ owner: false, worker: false });
  const [shopStatus, setShopStatus] = useState({ isOpen: false, timeString: '' });
  const panelRef = useRef(null);

  // Calculate IST shop status (8:00 AM - 9:00 PM)
  const calculateShopStatus = () => {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    // IST is UTC +5:30
    const istTime = new Date(utc + (3600000 * 5.5));
    const hours = istTime.getHours();
    const minutes = istTime.getMinutes();
    
    // Check if open
    const open = hours >= 8 && hours < 21;
    
    // Format current IST time for visual clarity
    const formatted = istTime.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    
    setShopStatus({ isOpen: open, timeString: formatted });
  };

  useEffect(() => {
    if (isOpen) {
      calculateShopStatus();
      // Update status every minute
      const timer = setInterval(calculateShopStatus, 60000);
      return () => clearInterval(timer);
    }
  }, [isOpen]);

  // Handle ESC key close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeContact();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeContact]);

  // Copy to clipboard helper
  const handleCopy = (number, key) => {
    navigator.clipboard.writeText(number);
    setCopiedState(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedState(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeContact}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            aria-hidden="true"
          />

          {/* Slide-out Drawer */}
          <motion.div
            ref={panelRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="relative w-full max-w-md bg-brand-cream border-l-2 border-brand-gold h-full shadow-2xl flex flex-col justify-between overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Contact and Shop Details"
          >
            {/* Repeating Mandala Watermark */}
            <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-mandala"></div>

            {/* HEADER AREA */}
            <div className="relative z-10 p-6 border-b border-brand-gold/15 bg-brand-maroon-dark text-brand-cream">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-gold/15 text-brand-gold flex items-center justify-center border border-brand-gold/30">
                    <Sparkles size={16} />
                  </div>
                  <h2 className="font-playfair font-black text-xl tracking-wider text-brand-gold">
                    Connect With Us
                  </h2>
                </div>
                <button
                  onClick={closeContact}
                  className="p-1.5 rounded-full border border-brand-cream/15 hover:bg-brand-cream hover:text-brand-maroon transition duration-300 cursor-pointer"
                  aria-label="Close panel"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Shop Status Banner */}
              <div className="mt-6 p-3 rounded-2xl bg-black/20 border border-brand-gold/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-brand-gold" />
                  <span className="font-sans font-light">Hours: 8:00 AM – 9:00 PM IST</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px]">
                  {shopStatus.isOpen ? (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                      <span className="text-emerald-400">Available Now</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      <span className="text-rose-400">Closed</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* BODY CONTENT */}
            <div className="relative z-10 flex-1 p-6 space-y-6 overflow-y-auto">
              
              {/* Shop Info Section */}
              <div className="bg-white rounded-3xl p-5 border border-brand-gold/15 shadow-2xs space-y-3.5 hover:shadow-xs transition duration-300">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-gold">
                  Shop Identity
                </span>
                <div className="space-y-1">
                  <h3 className="font-playfair font-black text-lg text-brand-maroon leading-tight">
                    T.R. Jagadesh Sweet House
                  </h3>
                  <p className="text-xs text-brand-chocolate/75 font-sans font-light flex items-center gap-1.5">
                    <User size={13} className="text-brand-gold" />
                    <span>Owner: <strong>T. Rajender</strong></span>
                  </p>
                </div>
              </div>

              {/* Location Google Maps Section */}
              <div className="bg-white rounded-3xl p-5 border border-brand-gold/15 shadow-2xs space-y-4 hover:shadow-xs transition duration-300">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-gold">
                    Visit Our Location
                  </span>
                  <p className="text-xs text-brand-chocolate/75 font-light leading-relaxed font-sans mt-1">
                    Experience Mysore's legendary, slow-simmered pure ghee confections. Step inside our heritage shop for fresh daily batches.
                  </p>
                </div>

                <a
                  href="https://maps.app.goo.gl/xY7k4j2faqkaBWoc6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-cream rounded-2xl font-bold text-xs uppercase tracking-widest shadow transition duration-300 flex items-center justify-center gap-2 cursor-pointer border border-brand-gold/25"
                >
                  <MapPin size={14} />
                  <span>📍 View Shop Location</span>
                  <ExternalLink size={11} className="opacity-70" />
                </a>
              </div>

              {/* Direct Calling / Contact details */}
              <div className="bg-white rounded-3xl p-5 border border-brand-gold/15 shadow-2xs space-y-4 hover:shadow-xs transition duration-300">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-gold">
                  Direct Line Contacts
                </span>
                
                {/* Contact Cards */}
                <div className="space-y-3">
                  
                  {/* Owner Number */}
                  <div className="p-3.5 rounded-2xl bg-brand-cream/15 border border-brand-gold/10 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-brand-maroon text-xs uppercase tracking-wider">Owner / Customer Care</h4>
                      <a href="tel:+919848210861" className="font-sans font-extrabold text-sm text-brand-chocolate hover:text-brand-gold transition duration-200 mt-1 block">
                        +91 98482 10861
                      </a>
                    </div>
                    <button
                      onClick={() => handleCopy('+919848210861', 'owner')}
                      className="p-2 rounded-xl bg-white hover:bg-brand-cream border border-brand-gold/15 text-brand-chocolate/75 hover:text-brand-maroon transition cursor-pointer"
                      title="Copy Number"
                    >
                      {copiedState.owner ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                  </div>

                  {/* Worker Number */}
                  <div className="p-3.5 rounded-2xl bg-brand-cream/15 border border-brand-gold/10 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-brand-maroon text-xs uppercase tracking-wider">Worker Line</h4>
                      <a href="tel:+919030461040" className="font-sans font-extrabold text-sm text-brand-chocolate hover:text-brand-gold transition duration-200 mt-1 block">
                        +91 90304 61040
                      </a>
                    </div>
                    <button
                      onClick={() => handleCopy('+919030461040', 'worker')}
                      className="p-2 rounded-xl bg-white hover:bg-brand-cream border border-brand-gold/15 text-brand-chocolate/75 hover:text-brand-maroon transition cursor-pointer"
                      title="Copy Number"
                    >
                      {copiedState.worker ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                  </div>

                </div>
              </div>

              {/* Quick Action Dialers */}
              <div className="grid grid-cols-3 gap-2.5">
                <a
                  href="tel:+919848210861"
                  className="py-3 px-1 rounded-2xl border border-brand-gold/20 hover:border-brand-gold bg-white hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon text-center transition duration-300 shadow-2xs flex flex-col items-center gap-1 cursor-pointer font-bold text-[9px] uppercase tracking-wider"
                >
                  <Phone size={14} />
                  <span>Call Owner</span>
                </a>
                <a
                  href="tel:+919848210861"
                  className="py-3 px-1 rounded-2xl border border-brand-gold/20 hover:border-brand-gold bg-white hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon text-center transition duration-300 shadow-2xs flex flex-col items-center gap-1 cursor-pointer font-bold text-[9px] uppercase tracking-wider"
                >
                  <User size={14} />
                  <span>Care Line</span>
                </a>
                <a
                  href="tel:+919030461040"
                  className="py-3 px-1 rounded-2xl border border-brand-gold/20 hover:border-brand-gold bg-white hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon text-center transition duration-300 shadow-2xs flex flex-col items-center gap-1 cursor-pointer font-bold text-[9px] uppercase tracking-wider"
                >
                  <Phone size={14} />
                  <span>Call Worker</span>
                </a>
              </div>

            </div>

            {/* FOOTER ACTIONS AREA */}
            <div className="relative z-10 p-6 border-t border-brand-gold/15 bg-white space-y-4">
              
              {/* Premium WhatsApp Button */}
              <a
                href="https://wa.me/919848210861?text=Hello%20T.R.%20Jagadesh%20Sweet%20House%2C%20I%20would%20like%20to%20know%20more%20about%20your%20sweets."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-md hover:shadow-lg hover:scale-102 active:scale-98 transform transition duration-300 flex items-center justify-center gap-2 cursor-pointer border border-[#25D366]/20"
              >
                <MessageCircle size={16} fill="currentColor" />
                <span>Chat on WhatsApp</span>
              </a>

              {/* Close Panel Button */}
              <button
                onClick={closeContact}
                className="w-full py-3.5 bg-brand-cream border border-brand-gold/20 hover:border-brand-gold text-brand-maroon rounded-2xl font-bold text-xs uppercase tracking-widest transition duration-300 cursor-pointer"
              >
                Return to Shop
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ContactPanel;
