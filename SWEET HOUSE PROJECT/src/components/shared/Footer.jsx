import React from 'react';
import { Link } from 'react-router-dom';
import { Share2, Camera, Send, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useContact } from '../../context/ContactContext';

export const Footer = () => {
  const { settings } = useSettings();
  const { openContact } = useContact();
  const currentYear = new Date().getFullYear();

  const handleSmoothScroll = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative bg-brand-maroon-dark text-brand-cream border-t-4 border-brand-gold overflow-hidden">
      {/* Repeating vector mandala background overlay */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-mandala"></div>
      {/* Decorative gold vector line at the top */}
      <div className="h-1 bg-gradient-to-r from-transparent via-brand-gold to-transparent w-full"></div>

      <div className="max-w-7xl mx-auto px-4 py-16 md:py-20 relative z-10 grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-12">
        
        {/* Brand Column */}
        <div className="flex flex-col space-y-5">
          <div className="flex flex-col">
            <h3 className="font-playfair font-black text-2xl tracking-widest text-brand-gold uppercase">
              TR SWEET HOUSE
            </h3>
            <span className="text-[10px] uppercase tracking-widest text-brand-gold-soft font-bold mt-0.5">
              Royal Heritage Sweets
            </span>
          </div>
          <p className="text-xs font-light text-brand-cream/75 leading-relaxed font-sans">
            Crafting royal Indian sweetness and traditional heritage desserts since 1924. Prepared with 100% pure cow ghee, premium nuts, and centuries-old recipes.
          </p>
          
          {/* Social Links with Elegant Gold Rings */}
          <div className="flex items-center gap-3.5 pt-2">
            <a 
              href={settings?.socialLinks?.facebook || "https://facebook.com"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-brand-cream/5 flex items-center justify-center border border-brand-gold/30 text-brand-gold-soft hover:bg-brand-gold hover:text-brand-maroon transform hover:-translate-y-1 transition-all duration-300 shadow-sm"
              title="Share on Facebook"
            >
              <Share2 size={15} />
            </a>
            <a 
              href={settings?.socialLinks?.instagram || "https://instagram.com"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-brand-cream/5 flex items-center justify-center border border-brand-gold/30 text-brand-gold-soft hover:bg-brand-gold hover:text-brand-maroon transform hover:-translate-y-1 transition-all duration-300 shadow-sm"
              title="Follow on Instagram"
            >
              <Camera size={15} />
            </a>
            <a 
              href={settings?.socialLinks?.twitter || "https://twitter.com"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-brand-cream/5 flex items-center justify-center border border-brand-gold/30 text-brand-gold-soft hover:bg-brand-gold hover:text-brand-maroon transform hover:-translate-y-1 transition-all duration-300 shadow-sm"
              title="Message on Twitter"
            >
              <Send size={15} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col space-y-4">
          <h4 className="font-playfair font-bold text-base text-brand-gold tracking-wider uppercase border-b border-brand-gold/15 pb-2">
            Quick Links
          </h4>
          <ul className="space-y-3 text-xs font-medium text-brand-cream/80 font-sans">
            <li>
              <Link to="/" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Home
              </Link>
            </li>
            <li>
              <Link to="/products" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Sweet Catalog
              </Link>
            </li>
            <li>
              <Link to="/box-builder" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Custom Box Builder
              </Link>
            </li>
            <li>
              <Link to="/bulk-order" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Wedding & Bulk Orders
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Our Story
              </Link>
            </li>
            <li>
              <button 
                onClick={openContact}
                className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5 cursor-pointer outline-none bg-transparent border-none text-left"
              >
                <span className="text-brand-gold text-[10px]">♦</span> Contact Shop
              </button>
            </li>
          </ul>
        </div>

        {/* Legal / Information */}
        <div className="flex flex-col space-y-4">
          <h4 className="font-playfair font-bold text-base text-brand-gold tracking-wider uppercase border-b border-brand-gold/15 pb-2">
            Information
          </h4>
          <ul className="space-y-3 text-xs font-medium text-brand-cream/80 font-sans">
            <li>
              <Link to="/faq" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> FAQs
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5">
                <span className="text-brand-gold text-[10px]">♦</span> Terms & Conditions
              </Link>
            </li>
            <li>
              <a 
                href="#reviews" 
                onClick={(e) => { e.preventDefault(); handleSmoothScroll('reviews'); }}
                className="hover:text-brand-gold-soft hover:pl-1 transition-all duration-300 flex items-center gap-1.5"
              >
                <span className="text-brand-gold text-[10px]">♦</span> Customer Reviews
              </a>
            </li>
          </ul>
        </div>

        {/* Contact Info Column */}
        <div className="flex flex-col space-y-4">
          <h4 className="font-playfair font-bold text-base text-brand-gold tracking-wider uppercase border-b border-brand-gold/15 pb-2">
            Visit Our Shop
          </h4>
          <ul className="space-y-3.5 text-xs font-light text-brand-cream/85 font-sans">
            <li className="flex items-start gap-3.5">
              <MapPin size={16} className="text-brand-gold shrink-0 mt-0.5" />
              <span className="leading-relaxed">{settings?.address || "123, Royal Palace Road, Mysore, KA"}</span>
            </li>
            <li className="flex items-center gap-3.5">
              <Phone size={14} className="text-brand-gold shrink-0" />
              <span>{settings?.phoneNumber || "+91 98765 43210"}</span>
            </li>
            <li className="flex items-center gap-3.5">
              <Mail size={14} className="text-brand-gold shrink-0" />
              <span>contact@trsweethouse.com</span>
            </li>
            <li className="flex items-center gap-3.5">
              <Clock size={14} className="text-brand-gold shrink-0" />
              <span>{settings?.openingHours || "9:00 AM - 10:00 PM (Daily)"}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="bg-black/35 border-t border-brand-gold/15 py-6 text-center text-[11px] font-medium text-brand-cream/60 tracking-wider font-sans">
        <p>&copy; {currentYear} TR SWEET HOUSE. ALL RIGHTS RESERVED. CRAFTED FOR SWEET CONNOISSEURS.</p>
      </div>
    </footer>
  );
};

export default Footer;
