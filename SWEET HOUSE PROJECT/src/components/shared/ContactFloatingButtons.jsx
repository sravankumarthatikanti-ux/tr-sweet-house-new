import React from 'react';
import { useLocation } from 'react-router-dom';
import { Phone, MessageCircle } from 'lucide-react';
import { useContact } from '../../context/ContactContext';

export const ContactFloatingButtons = () => {
  const { openContact } = useContact();
  const location = useLocation();

  // Hide on admin portal routes
  const isAdminRoute = location.pathname.startsWith('/admin');
  if (isAdminRoute) return null;

  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-45 select-none">
      
      {/* 1. FLOATING CONTACT PANEL TOGGLE */}
      <button
        onClick={openContact}
        className="w-12 h-12 rounded-full bg-brand-maroon hover:bg-brand-gold text-brand-cream hover:text-brand-maroon border-2 border-brand-gold flex items-center justify-center shadow-lg hover:shadow-gold-luxury hover:scale-115 active:scale-90 transform transition-all duration-300 cursor-pointer relative group"
        aria-label="Open contact and shop information panel"
      >
        {/* Pulsing ring halo */}
        <span className="absolute inset-0 -m-1 rounded-full border border-brand-gold/45 animate-ping pointer-events-none opacity-75"></span>
        <Phone size={18} className="group-hover:rotate-12 transition-transform duration-300" />
      </button>

      {/* 2. FLOATING WHATSAPP DIRECT CHAT BUTTON */}
      <a
        href="https://wa.me/919848210861?text=Hello%20T.R.%20Jagadesh%20Sweet%20House%2C%20I%20would%20like%20to%20know%20more%20about%20your%20sweets."
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#128C7E] text-white flex items-center justify-center shadow-lg hover:scale-115 active:scale-90 transform transition-all duration-300 cursor-pointer relative group"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={20} fill="currentColor" className="group-hover:scale-110 transition-transform duration-300" />
      </a>
      
    </div>
  );
};

export default ContactFloatingButtons;
