import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingCart, User, LogOut, ArrowUp, Sparkles, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import SearchModal from './SearchModal';
import { useContact } from '../../context/ContactContext';

export const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const { cartItems } = useCart();
  const { settings } = useSettings();
  const { openContact } = useContact();
  
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Cart count
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Track scroll for sticky style & scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer for Active Section Highlighting
  useEffect(() => {
    if (location.pathname !== '/') return;

    const sections = [
      'hero', 'allsweets', 'categories', 'dryfruits', 'boxbuilder', 'bulk'
    ];

    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -60% 0px', // Trigger when section occupies center of screen
      threshold: 0
    };

    const observers = [];

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        }, observerOptions);
        
        observer.observe(el);
        observers.push({ observer, el });
      }
    });

    return () => {
      observers.forEach(({ observer, el }) => observer.unobserve(el));
    };
  }, [location.pathname]);

  // Handle navigation & smooth scrolling
  const handleNavClick = (link) => {
    setIsOpen(false);
    
    if (link.action === 'contact') {
      openContact();
    } else if (link.path) {
      navigate(link.path);
    } else if (link.section) {
      const sectionId = link.section;
      if (location.pathname === '/') {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        // Navigate to homepage with hash
        navigate(`/#${sectionId}`);
        // Wait for navigation and scroll
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 300);
      }
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (e) {
      console.error(e);
    }
  };

  // Nav links definitions - EXACTLY 7 items in the requested order
  const navLinks = [
    { label: 'Home', section: 'hero' },
    { label: 'All Sweets', section: 'allsweets' },
    { label: 'Categories', section: 'categories' },
    { label: 'Dry Fruits', path: '/products?category=Dry%20Fruits' },
    { label: 'Gift Box', section: 'boxbuilder' },
    { label: 'Bulk Order', path: '/bulk-order' },
    { label: 'Orders', path: '/dashboard' },
    { label: 'Contact', action: 'contact' },
  ];

  return (
    <>
      {/* Dynamic Announcement Bar */}
      {settings?.festivalDiscountEnabled && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-brand-maroon text-brand-gold text-center py-2 px-4 text-[10px] md:text-xs font-bold tracking-widest flex items-center justify-center gap-2 border-b border-brand-gold/25 shadow-sm select-none">
          <Sparkles size={12} className="animate-pulse text-brand-gold" />
          <span>{settings.festivalDiscountText || `FESTIVAL SPECIAL: GET ${settings.festivalDiscountPercent}% OFF YOUR ORDER`}</span>
          <Sparkles size={12} className="animate-pulse text-brand-gold" />
        </div>
      )}

      <nav className={`fixed left-0 right-0 z-50 transition-all duration-500 ${
        settings?.festivalDiscountEnabled ? 'top-[36px]' : 'top-0'
      } ${
        scrolled 
          ? 'bg-brand-cream/95 backdrop-blur-md border-b border-brand-gold/25 shadow-sm py-3.5' 
          : 'bg-brand-cream/80 backdrop-blur-sm border-b border-brand-gold/10 py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Brand Logo with Royal Indian Frame */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-brand-maroon flex items-center justify-center border-2 border-brand-gold/60 shadow-md transform group-hover:rotate-12 transition-transform duration-500">
              <Sparkles size={18} className="text-brand-gold" />
            </div>
            <div className="flex flex-col">
              <span className="font-playfair font-black text-lg md:text-xl tracking-wider text-brand-maroon group-hover:text-brand-gold transition-colors">
                {settings?.shopName || 'TR SWEET HOUSE'}
              </span>
              <span className="text-[9px] uppercase tracking-widest text-brand-chocolate/65 font-bold -mt-1 flex items-center gap-1">
                <span>ESTD 1924</span>
                <span className="text-brand-gold">•</span>
                <span>ROYAL TRADITIONS</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links with rounded highlight box */}
          <div className="hidden lg:flex items-center space-x-2">
            {navLinks.map((link) => (
              <button
                key={link.section || link.path || link.action}
                onClick={() => handleNavClick(link)}
                className={`text-xs md:text-sm font-bold tracking-wide transition-all duration-300 px-3.5 py-2 rounded-xl border cursor-pointer ${
                  link.path
                    ? location.pathname === link.path.split('?')[0] && (link.path.includes('?') ? location.search === '?' + link.path.split('?')[1] : true)
                      ? 'border-brand-gold bg-brand-gold/10 text-brand-maroon shadow-xs'
                      : 'border-transparent text-brand-chocolate/85 hover:text-brand-maroon hover:border-brand-gold/25 hover:bg-brand-gold/5'
                    : location.pathname === '/' && activeSection === link.section
                      ? 'border-brand-gold bg-brand-gold/10 text-brand-maroon shadow-xs'
                      : 'border-transparent text-brand-chocolate/85 hover:text-brand-maroon hover:border-brand-gold/25 hover:bg-brand-gold/5'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Action Icons */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Search Icon */}
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-brand-chocolate hover:text-brand-maroon transition-colors duration-200 cursor-pointer"
              title="Smart Search"
            >
              <Search size={22} className="drop-shadow-xs" />
            </button>

            {/* Cart Icon */}
            <Link 
              to="/cart" 
              className="relative p-2 text-brand-chocolate hover:text-brand-maroon transition-colors duration-200"
            >
              <ShoppingCart size={22} className="drop-shadow-xs" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-maroon text-brand-cream font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-brand-gold shadow-sm animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth Buttons */}
            {currentUser ? (
              <div className="flex items-center gap-4 border-l border-brand-gold/25 pl-4">
                <Link 
                  to={currentUser.role === 'admin' ? '/admin' : '/dashboard'} 
                  className="flex items-center gap-1.5 text-xs font-bold text-brand-maroon hover:text-brand-maroon-dark transition-colors uppercase tracking-wider"
                >
                  <User size={16} className="text-brand-gold" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-xs font-bold text-brand-chocolate/65 hover:text-brand-maroon transition-colors cursor-pointer uppercase tracking-wider"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 border-l border-brand-gold/25 pl-4">
                <Link 
                  to="/login" 
                  className="text-xs font-bold uppercase tracking-wider text-brand-chocolate hover:text-brand-maroon transition-colors"
                >
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Menu Trigger */}
          <div className="flex items-center lg:hidden space-x-4">
            {/* Mobile Search Icon */}
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-brand-chocolate hover:text-brand-maroon cursor-pointer"
              title="Smart Search"
            >
              <Search size={22} />
            </button>

            {/* Mobile Cart Icon */}
            <Link 
              to="/cart" 
              className="relative p-2 text-brand-chocolate hover:text-brand-maroon"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-maroon text-brand-cream font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-brand-gold shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-brand-chocolate hover:text-brand-maroon focus:outline-none"
            >
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-out Menu */}
        <div className={`fixed inset-0 top-[60px] z-40 bg-brand-cream/98 border-t border-brand-gold/15 backdrop-blur-md transition-all duration-300 flex flex-col lg:hidden ${
          isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full pointer-events-none'
        }`}>
          <div className="flex-1 px-4 py-8 space-y-4 flex flex-col justify-between overflow-y-auto bg-mandala">
            <div className="space-y-2 flex flex-col items-center w-full">
              {navLinks.map((link) => (
                <button
                  key={link.section || link.path || link.action}
                  onClick={() => handleNavClick(link)}
                  className={`w-full text-center py-3 text-sm font-bold rounded-2xl transition-all border cursor-pointer uppercase tracking-wider ${
                    link.path
                      ? location.pathname === link.path.split('?')[0] && (link.path.includes('?') ? location.search === '?' + link.path.split('?')[1] : true)
                        ? 'border-brand-gold bg-brand-gold/10 text-brand-maroon shadow-sm'
                        : 'border-transparent text-brand-chocolate/90 hover:text-brand-maroon hover:bg-brand-gold/5'
                      : location.pathname === '/' && activeSection === link.section
                        ? 'border-brand-gold bg-brand-gold/10 text-brand-maroon shadow-sm'
                        : 'border-transparent text-brand-chocolate/90 hover:text-brand-maroon hover:bg-brand-gold/5'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="border-t border-brand-gold/15 pt-6 pb-12 flex flex-col items-center gap-4 w-full">
              {currentUser ? (
                <>
                  <Link
                    to={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center py-3.5 rounded-full border border-brand-gold text-brand-maroon font-bold bg-brand-gold/5 hover:bg-brand-gold hover:text-brand-cream transition-all uppercase text-xs tracking-wider"
                  >
                    My Dashboard
                  </Link>
                  <button
                    onClick={() => { setIsOpen(false); handleLogout(); }}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-chocolate/65 hover:text-brand-maroon py-2 cursor-pointer"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center py-3.5 text-brand-chocolate font-bold border border-brand-gold/25 rounded-full hover:bg-brand-gold/5 uppercase text-xs tracking-wider"
                  >
                    Login to Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Floating Scroll-to-Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-[144px] right-6 z-40 bg-brand-maroon hover:bg-brand-gold border border-brand-gold/30 hover:text-brand-maroon text-brand-cream p-3.5 rounded-full shadow-xl hover:scale-110 transform transition-all duration-300 cursor-pointer ${
          showScrollTop ? 'opacity-100 translate-y-0 animate-pulse' : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        <ArrowUp size={18} className="stroke-[2.5]" />
      </button>

      {/* Smart Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};

export default Navbar;
