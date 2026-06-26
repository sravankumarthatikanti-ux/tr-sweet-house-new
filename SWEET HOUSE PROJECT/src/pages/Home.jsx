import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, Award, ShieldCheck, Heart, ArrowRight, Phone, 
  MessageSquare, Send, ChevronDown, Plus, Minus, Gift, Award as Medal, 
  Star, ChevronLeft, ChevronRight, CheckCircle2, Eye, ShieldAlert, ShoppingBag, X
} from 'lucide-react';
import { gsap } from 'gsap';
import { motion } from 'framer-motion';
import { dbService } from '../services/db';
import ProductCard from '../components/shared/ProductCard';
import Loader from '../components/shared/Loader';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { StarRating } from '../components/shared/StarRating';
import SweetAnimations from '../components/shared/SweetAnimations';

export const Home = () => {
  const { settings } = useSettings();
  const { cartItems, addToCart, removeFromCart, updateQuantity, showToast } = useCart();
  const navigate = useNavigate();

  // Core Catalog & Loading States
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBanner, setActiveBanner] = useState(0);

  // Form & Interaction States
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [faqOpen, setFaqOpen] = useState({});
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Luxury Features States
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [selectedQuickViewWeight, setSelectedQuickViewWeight] = useState('');
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Homepage Interactive Box Builder States
  const [boxCapacity, setBoxCapacity] = useState(500); // 250g, 500g, 1kg, 2kg
  const [boxAssortment, setBoxAssortment] = useState({}); // { productId: weightInGrams }
  const [boxStyle, setBoxStyle] = useState('classic-gold');

  const boxStyles = [
    { id: 'classic-gold', name: "Classic Gold-Embossed Box", price: 40, img: "https://vellankifoods.com/cdn/shop/files/Vellankis-19.jpg?v=1758804175", desc: "Heritage golden sweet box decorated with traditional floral engravings." },
    { id: 'shahi-velvet', name: "Royal Shahi Velvet Gifting Box", price: 120, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcGIGmIdv76EFygOc0rv-ppOuxalS8leD-PBNiYyQcaadgXOMee7fsHUA&s=10", desc: "Luxurious crimson velvet box with gold metallic borders and satin linings." },
    { id: 'maharaja-wood', name: "Maharaja Wooden Carved Box", price: 180, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTojYo5-mwQM4ZkK978HyafBFZNYugWGXManbs4t2MF05zXOArZv_AhIB2r&s=10", desc: "Exquisite polished wooden hamper box carved with royal court legacy details." },
    { id: 'utsav-tin', name: "Heritage Utsav Tin Box", price: 100, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1YIYCKtIfUESESjpUPZnPFZI3SvqQ7ciMBq04qYHj2lCD-wse9z-EOgc&s=10", desc: "Reusable heritage metal tin box decorated with vibrant mandala celebratory motifs." },
    { id: 'imperial-mayur', name: "Imperial Mayur Blue Box", price: 150, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbTDrWM_u-QPN5MWzcl-LNOQiPPGPoWfZ3L2WOkp_2Vg&s=10", desc: "Vibrant royal blue and gold brocade chest box symbolizing prosperity and joy." },
    { id: 'eco-bamboo', name: "Eco-Luxe Handwoven Bamboo Hamper", price: 80, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTI8o1uP5glKgIZ6L37MUCEcH3wLdhrk2CHXk7L0MKT_b3YvKpNb6hbpro&s=10", desc: "Handcrafted eco-friendly bamboo basket tied with auspicious traditional threads." }
  ];

  // Animated Counters States
  const [stats, setStats] = useState({ sweets: 0, customers: 0, year: 0, ghee: 0 });
  const statsSectionRef = useRef(null);
  const [statsAnimated, setStatsAnimated] = useState(false);

  // Fetch products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await dbService.getProducts();
        setProducts(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  // GSAP Hero Entrance Animations
  useEffect(() => {
    if (loading) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.from(".hero-badge", {
        y: -15,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out"
      })
      .from(".hero-title", {
        y: 25,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      }, "-=0.35")
      .from(".hero-subhead", {
        y: 15,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out"
      }, "-=0.45")
      .from(".hero-cta-btn", {
        y: 12,
        opacity: 0,
        duration: 0.5,
        stagger: 0.15,
        ease: "power2.out"
      }, "-=0.45")
      .from(".hero-collage-img", {
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "back.out(1.2)"
      }, "-=0.5");
    });

    return () => ctx.revert();
  }, [loading]);

  // Hero slideshow auto-rotate
  useEffect(() => {
    const banners = settings?.homepageBanners || [];
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [settings]);

  // Testimonials auto-rotate
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Stats count-up animation observer
  useEffect(() => {
    if (loading) return;
    
    const targetSection = statsSectionRef.current;
    if (!targetSection) return;

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && !statsAnimated) {
        setStatsAnimated(true);
        
        let startSweets = 0;
        let startCustomers = 0;
        let startYear = 1800;
        let startGhee = 0;

        const duration = 2000;
        const stepTime = 30;
        const totalSteps = duration / stepTime;
        
        const sweetInc = 100 / totalSteps;
        const custInc = 50000 / totalSteps;
        const yearInc = (1924 - 1800) / totalSteps;
        const gheeInc = 100 / totalSteps;

        let currentStep = 0;

        const timer = setInterval(() => {
          currentStep++;
          startSweets += sweetInc;
          startCustomers += custInc;
          startYear += yearInc;
          startGhee += gheeInc;

          setStats({
            sweets: Math.min(100, Math.round(startSweets)),
            customers: Math.min(50000, Math.round(startCustomers)),
            year: Math.min(1924, Math.round(startYear)),
            ghee: Math.min(100, Math.round(startGhee))
          });

          if (currentStep >= totalSteps) {
            clearInterval(timer);
            setStats({ sweets: 100, customers: 50000, year: 1924, ghee: 100 });
          }
        }, stepTime);
      }
    }, { threshold: 0.1 });

    observer.observe(targetSection);
    return () => observer.unobserve(targetSection);
  }, [loading, statsAnimated]);

  // Separating Sweets from Dry Fruits & filter best sellers
  const allSweets = products.filter(p => p.category !== 'Dry Fruits');
  const bestSellers = allSweets.filter(p => p.bestSeller).slice(0, 4);
  const dryFruits = products.filter(p => p.category === 'Dry Fruits').slice(0, 4);

  // Testimonials database
  const testimonials = [
    {
      name: "Aishwarya Sen",
      location: "Bangalore",
      review: "The custom assorted boxes were the absolute highlight of our wedding gifting. The packaging looks like royal heirloom boxes, and the putharekulu was incredibly fresh and delicate.",
      rating: 5,
      role: "Bride",
      img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100"
    },
    {
      name: "Rajesh Iyer",
      location: "Mysore",
      review: "TR Sweet House has preserved the authentic flavors of my childhood. Their minapa sunnundalu and kaju katli prepared in 100% pure cow ghee are completely unmatched in quality and rich taste.",
      rating: 5,
      role: "Connoisseur",
      img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100"
    },
    {
      name: "Meera Deshmukh",
      location: "Mumbai",
      review: "Excellent express shipping. Ordered a bulk package of festival specials for Diwali, and every item arrived vacuum-sealed, perfectly fresh, and looking incredibly premium. Highly recommended!",
      rating: 5,
      role: "Loyal Customer",
      img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
    }
  ];

  // FAQ Items
  const faqItems = [
    { q: "Do you ship sweets pan-India?", a: "Yes. We ship our vacuum-sealed sweets across India. Local deliveries in Mysore/Bangalore are completed within 4-12 hours, while outstation orders take 2-3 business days." },
    { q: "Are your sweets prepared in 100% pure ghee?", a: "Absolutely. TR Sweet House prides itself on heritage recipes. We use 100% premium cow ghee, organic ingredients, and zero artificial preservatives." },
    { q: "Can I customize a gift box for weddings?", a: "Yes, you can use our digital 'Custom Sweet Box Builder' directly on the site to select assortments. For large wedding orders, submit a bulk inquiry in our Event section and our catering admin will compile a custom quotation PDF for you." },
    { q: "How long can I store the sweets?", a: "Most of our dry sweets like Kaju Katli and Laddus have a shelf life of 15-20 days when refrigerated. Bengali milk sweets should be consumed within 2-3 days." }
  ];

  const toggleFaq = (idx) => {
    setFaqOpen(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      showToast("Please fill in all required fields.", "warning");
      return;
    }
    setFormSubmitted(true);
    setContactForm({ name: '', email: '', phone: '', message: '' });
    setTimeout(() => setFormSubmitted(false), 5000);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSubscribed(false), 5000);
  };

  // Homepage Box Builder Calculators
  const calculateCurrentWeight = () => {
    return Object.values(boxAssortment).reduce((sum, w) => sum + w, 0);
  };
  const currentWeight = calculateCurrentWeight();
  const weightRemaining = boxCapacity - currentWeight;
  const isBoxFull = currentWeight === boxCapacity;

  const calculateProportionalPrice = (product, grams) => {
    const oneKgVariant = product.variants.find(v => v.weight === "1kg");
    const pricePerGram = oneKgVariant 
      ? oneKgVariant.price / 1000 
      : product.variants[0].price / parseInt(product.variants[0].weight);
    return Math.round(pricePerGram * grams);
  };

  const calculateTotalPrice = () => {
    let total = 0;
    Object.entries(boxAssortment).forEach(([prodId, grams]) => {
      const product = products.find(p => p.id === prodId);
      if (product) {
        total += calculateProportionalPrice(product, grams);
      }
    });
    if (total > 0) {
      const selectedStyleObj = boxStyles.find(s => s.id === boxStyle) || boxStyles[0];
      total += selectedStyleObj.price;
    }
    return total;
  };
  const totalPrice = calculateTotalPrice();

  const handleAddBoxToCart = () => {
    if (!isBoxFull) return;

    const itemNamesList = [];
    const boxDetailsArray = [];

    Object.entries(boxAssortment).forEach(([prodId, grams]) => {
      const product = products.find(p => p.id === prodId);
      if (product) {
        itemNamesList.push(`${grams}g ${product.name}`);
        boxDetailsArray.push({
          productId: product.id,
          name: product.name,
          weightGrams: grams,
          image: product.image
        });
      }
    });

    const boxSizeLabel = boxCapacity >= 1000 ? `${boxCapacity/1000}kg` : `${boxCapacity}g`;
    const selectedStyleObj = boxStyles.find(s => s.id === boxStyle) || boxStyles[0];
    const customBoxProduct = {
      id: `custom-box-${Date.now()}`,
      name: `${selectedStyleObj.name} (${boxSizeLabel})`,
      category: "Custom Box",
      description: `Custom sweet box in [${selectedStyleObj.name}] containing: ${itemNamesList.join(', ')}`,
      image: selectedStyleObj.img
    };

    addToCart(customBoxProduct, boxSizeLabel, totalPrice, 1, true, boxDetailsArray);
    showToast(`Your Custom ${boxSizeLabel} ${selectedStyleObj.name} has been added to your bag!`, 'success');
    setBoxAssortment({});
    navigate('/cart');
  };

  const adjustSweetWeight = (productId, amount) => {
    const currentSweetWeight = boxAssortment[productId] || 0;
    if (amount > 0) {
      if (currentWeight + amount > boxCapacity) {
        showToast("Cannot exceed box capacity. Choose a larger box size!", "warning");
        return;
      }
      setBoxAssortment(prev => ({
        ...prev,
        [productId]: currentSweetWeight + amount
      }));
    } else {
      const nextWeight = currentSweetWeight + amount;
      if (nextWeight <= 0) {
        const nextAssort = { ...boxAssortment };
        delete nextAssort[productId];
        setBoxAssortment(nextAssort);
      } else {
        setBoxAssortment(prev => ({
          ...prev,
          [productId]: nextWeight
        }));
      }
    }
  };

  // Open Quick View
  const handleQuickViewOpen = (product) => {
    setQuickViewProduct(product);
    setSelectedQuickViewWeight(product.variants[0]?.weight || '250g');
  };

  const handleQuickViewClose = () => {
    setQuickViewProduct(null);
  };

  const activeQuickViewVariant = quickViewProduct?.variants.find(v => v.weight === selectedQuickViewWeight) || quickViewProduct?.variants[0];
  const quickViewItemId = quickViewProduct ? `${quickViewProduct.id}-${selectedQuickViewWeight}` : '';
  const quickViewCartItem = cartItems.find(item => item.cartItemId === quickViewItemId);
  const lowestPrice = quickViewProduct
    ? quickViewProduct.variants.reduce((min, v) => v.price < min ? v.price : min, quickViewProduct.variants[0]?.price || 0)
    : 0;
  const isOutOfStock = !activeQuickViewVariant || activeQuickViewVariant.stock === 0;

  // Handle smooth scroll navigation
  const handleNavClick = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loading) return <Loader fullPage size="lg" />;

  const banners = settings?.homepageBanners || [
    "https://static.vecteezy.com/system/resources/thumbnails/071/461/052/small/assorted-indian-sweets-platter-gulab-jamun-barfi-rasgulla-and-more-free-photo.jpg",
    "https://img.magnific.com/free-vector/flat-horizontal-banner-template-hindu-diwali-festival-celebration_23-2150818002.jpg?semt=ais_hybrid&w=740&q=80",
    "https://img.freepik.com/premium-photo/indian-family-eating-sweets-while-celebrating-festival-occasion-dressed-traditional_762785-41089.jpg?w=360"
  ];

  return (
    <div className="flex flex-col w-full overflow-hidden bg-brand-cream bg-mandala">
      
      {/* ==========================================
          1. HERO SECTION (PREMIUM SPLIT LAYOUT & RICH MAROON OVERLAY)
          ========================================== */}
      <section id="hero" className="relative min-h-[90vh] md:min-h-screen bg-brand-maroon-dark flex items-center justify-center overflow-hidden">
        {/* Background Banners Slideshow */}
        {banners.map((url, idx) => (
          <div 
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              activeBanner === idx ? 'opacity-25 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
          >
            <img 
              src={url} 
              alt="Premium Sweets Banner" 
              className="w-full h-full object-cover transform transition-transform duration-[5000ms]"
            />
          </div>
        ))}

        {/* Warm Maroon-to-Transparent Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-maroon-dark via-brand-maroon-dark/50 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-maroon-dark/60 via-transparent to-transparent z-10"></div>

        {/* Sweet floating animations & glowing particles */}
        <SweetAnimations />

        {/* Desktop Split Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20 pt-20 md:pt-24 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Traditional Storytelling (60% width) */}
            <div className="lg:col-span-7 text-left space-y-5 flex flex-col items-start">
              {/* Heritage Badge */}
              <div className="hero-badge inline-flex items-center gap-2 px-4.5 py-1.5 rounded-full border border-brand-gold/25 bg-brand-maroon/45 backdrop-blur-xs shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-ping"></span>
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-gold-soft">
                  Est. 1924 • Royal Heritage Sweets
                </span>
              </div>

              {/* Heading (reduced size by 25% for premium proportion) */}
              <h1 className="hero-title text-3xl sm:text-4xl md:text-5xl font-playfair font-black text-brand-cream leading-tight tracking-wide">
                Savor the Rich Legacy of <br />
                <span className="text-gold-gradient">Traditional Royal Sweets</span>
              </h1>

              {/* Subheading focusing on warmth & family sharing */}
              <p className="hero-subhead text-xs sm:text-sm md:text-base text-brand-cream/90 font-light font-sans max-w-xl leading-relaxed">
                Indulge in authentic Indian confectionery crafted slow in 100% pure cow ghee, loaded with premium nuts, and hand-packed to bring sweetness to your family celebrations, weddings, and traditional festivals.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3.5 pt-3 w-full sm:w-auto">
                <button 
                  onClick={() => handleNavClick('allsweets')} 
                  className="hero-cta-btn bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-cream px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-md border border-brand-gold/25 transform hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Explore Collection</span>
                  <ArrowRight size={13} />
                </button>
                <button 
                  onClick={() => handleNavClick('boxbuilder')} 
                  className="hero-cta-btn bg-transparent hover:bg-brand-cream hover:text-brand-maroon border border-brand-gold/30 hover:border-brand-cream text-brand-cream px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer"
                >
                  Build Custom Box
                </button>
              </div>
            </div>

            {/* Right Column: Layered Collage (Sweets platter, gift box, families) - 40% width */}
            <div className="lg:col-span-5 hidden lg:flex justify-center relative w-full h-[400px]">
              {/* Image 1: Sweets Platter (Center Main) */}
              <div className="hero-collage-img w-64 h-64 rounded-2xl overflow-hidden border-2 border-brand-gold/40 shadow-lg z-20 transform -rotate-3 absolute top-6 hover:rotate-0 hover:scale-105 transition-all duration-500 bg-white">
                <img 
                  src="https://static.vecteezy.com/system/resources/thumbnails/071/461/052/small/assorted-indian-sweets-platter-gulab-jamun-barfi-rasgulla-and-more-free-photo.jpg" 
                  alt="Premium Sweets Platter" 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Image 2: Heritage Gift Box (Bottom Left Overlap) */}
              <div className="hero-collage-img w-48 h-48 rounded-2xl overflow-hidden border border-brand-gold/30 shadow-md z-30 transform rotate-6 absolute bottom-4 left-4 hover:scale-105 transition-all duration-500 bg-white">
                <img 
                  src="https://kandoisweets.com/cdn/shop/files/anjeerroll.jpg?v=1720246356" 
                  alt="Heritage Gift Hamper" 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Image 3: Family Celebration (Top Right Overlap) */}
              <div className="hero-collage-img w-52 h-44 rounded-2xl overflow-hidden border border-brand-gold/30 shadow-md z-10 transform -rotate-12 absolute top-0 right-4 hover:scale-105 transition-all duration-500 bg-white">
                <img 
                  src="https://img.freepik.com/premium-photo/indian-family-eating-sweets-while-celebrating-festival-occasion-dressed-traditional_762785-41089.jpg?w=360" 
                  alt="Family Sharing Sweets" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==========================================
          2. STATISTICS BAR SECTION (PREMIUM GLASS CARDS)
          ========================================== */}
      <section ref={statsSectionRef} className="relative z-30 -mt-12 max-w-6xl mx-auto px-4 w-full">
        <div className="bg-brand-cream rounded-[24px] p-6 shadow-md border border-brand-gold/25 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <h4 className="text-2xl md:text-4xl font-playfair font-black text-brand-maroon">
              {stats.sweets}+
            </h4>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-chocolate/65">
              Traditional Sweets
            </p>
          </div>
          <div className="space-y-1 border-l border-brand-gold/15">
            <h4 className="text-2xl md:text-4xl font-playfair font-black text-brand-maroon">
              {stats.customers.toLocaleString()}+
            </h4>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-chocolate/65">
              Happy Families
            </p>
          </div>
          <div className="space-y-1 border-l border-brand-gold/15">
            <h4 className="text-2xl md:text-4xl font-playfair font-black text-brand-maroon">
              {stats.year}
            </h4>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-chocolate/65">
              Legacy Since
            </p>
          </div>
          <div className="space-y-1 border-l border-brand-gold/15">
            <h4 className="text-2xl md:text-4xl font-playfair font-black text-brand-maroon">
              {stats.ghee}%
            </h4>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-chocolate/65">
              Pure Ghee Crafted
            </p>
          </div>
        </div>
      </section>

      {/* ==========================================
          3. TRUST & HERITAGE SECTION (POST-HERO TRUST)
          ========================================== */}
      <section className="py-16 max-w-7xl mx-auto px-4 w-full">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-8 justify-items-center">
          
          <div className="bg-white rounded-2xl p-5 text-center border border-brand-gold/15 space-y-2 hover:-translate-y-1 hover:shadow-xs transition duration-300 w-full flex flex-col items-center">
            <div className="w-11 h-11 rounded-full bg-brand-maroon/5 text-brand-maroon flex items-center justify-center border border-brand-gold/20">
              <Award size={18} />
            </div>
            <h3 className="font-playfair font-bold text-sm text-brand-maroon">Since 1924 Brand</h3>
            <p className="text-[10px] text-brand-chocolate/70 leading-normal font-light">
              Trusted by three generations of sweet lovers.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 text-center border border-brand-gold/15 space-y-2 hover:-translate-y-1 hover:shadow-xs transition duration-300 w-full flex flex-col items-center">
            <div className="w-11 h-11 rounded-full bg-brand-maroon/5 text-brand-maroon flex items-center justify-center border border-brand-gold/20">
              <Sparkles size={18} />
            </div>
            <h3 className="font-playfair font-bold text-sm text-brand-maroon">100% Pure Ghee</h3>
            <p className="text-[10px] text-brand-chocolate/70 leading-normal font-light">
              Slow-simmered in premium pure cow ghee.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 text-center border border-brand-gold/15 space-y-2 hover:-translate-y-1 hover:shadow-xs transition duration-300 w-full flex flex-col items-center">
            <div className="w-11 h-11 rounded-full bg-brand-maroon/5 text-brand-maroon flex items-center justify-center border border-brand-gold/20">
              <Medal size={18} />
            </div>
            <h3 className="font-playfair font-bold text-sm text-brand-maroon">Fresh Daily</h3>
            <p className="text-[10px] text-brand-chocolate/70 leading-normal font-light">
              Crafted in small batches and shipped fresh.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 text-center border border-brand-gold/15 space-y-2 hover:-translate-y-1 hover:shadow-xs transition duration-300 w-full flex flex-col items-center">
            <div className="w-11 h-11 rounded-full bg-brand-maroon/5 text-brand-maroon flex items-center justify-center border border-brand-gold/20">
              <Gift size={18} />
            </div>
            <h3 className="font-playfair font-bold text-sm text-brand-maroon">Premium Packing</h3>
            <p className="text-[10px] text-brand-chocolate/70 leading-normal font-light">
              Hermetically vacuum-locked heritage boxes.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 text-center border border-brand-gold/15 space-y-2 hover:-translate-y-1 hover:shadow-xs transition duration-300 w-full flex flex-col items-center col-span-2 md:col-span-1">
            <div className="w-11 h-11 rounded-full bg-brand-maroon/5 text-brand-maroon flex items-center justify-center border border-brand-gold/20">
              <ShieldCheck size={18} />
            </div>
            <h3 className="font-playfair font-bold text-sm text-brand-maroon">Pan India Shipping</h3>
            <p className="text-[10px] text-brand-chocolate/70 leading-normal font-light">
              Express shipping right to your doorstep.
            </p>
          </div>

        </div>
      </section>

      {/* ==========================================
          4. BEST SELLING SWEETS SECTION (COMPACT GRID, NO DESCRIPTION)
          ========================================== */}
      <section id="allsweets" className="py-16 md:py-24 max-w-7xl mx-auto px-4 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-center mb-12 royal-border">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold">Imperial Flavors</span>
            <h2 className="text-3xl md:text-4xl font-playfair font-black text-brand-chocolate mt-2">
              Our Royal Best Sellers
            </h2>
            <p className="text-xs md:text-sm text-brand-chocolate/60 max-w-lg mx-auto mt-2 font-light leading-relaxed">
              Taste the selection highly favored by connoisseurs. Handcrafted daily with premium ghee, nuts, and heritage culinary methods.
            </p>
          </div>

          {/* Product Cards Grid - descriptions are hidden by default! */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((sweet) => (
              <ProductCard 
                key={sweet.id} 
                product={sweet} 
                onQuickViewClick={handleQuickViewOpen}
                showDescription={false} 
              />
            ))}
          </div>

          {/* View All Button */}
          <div className="text-center mt-10">
            <Link 
              to="/products" 
              className="inline-flex items-center gap-2 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-cream px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest shadow transition transform hover:-translate-y-0.5 border border-brand-gold/20 cursor-pointer"
            >
              <span>View All Confections</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ==========================================
          5. BROWSE CATEGORIES SECTION (HORIZONTAL SCROLL ON MOBILE)
          ========================================== */}
      <section id="categories" className="py-16 md:py-24 bg-white border-y border-brand-gold/15 w-full">
        <motion.div
          className="max-w-7xl mx-auto px-4 w-full"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-center mb-12 royal-border">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold">Curated Assortments</span>
            <h2 className="text-3xl md:text-4xl font-playfair font-black text-brand-chocolate mt-2">
              Browse by Royal Category
            </h2>
            <p className="text-xs md:text-sm text-brand-chocolate/60 max-w-lg mx-auto mt-2 font-light leading-relaxed">
              Explore our wide assortment of traditional confections organized by their heritage recipe styles.
            </p>
          </div>

          {/* Swipeable category row on mobile, spacious grid on desktop */}
          <div className="flex overflow-x-auto gap-5 pb-4 md:pb-0 md:grid md:grid-cols-6 md:gap-8 scrollbar-none snap-x snap-mandatory">
            {[
              { name: "Laddu", img: "https://ganguram.com/cdn/shop/files/mihidana-laddu-2.jpg?v=1757427753&width=480", path: "/products?category=Laddu" },
              { name: "Kaju Sweets", img: "https://www.parsidairyfarm.com/cdn/shop/files/KajuKatli.jpg?v=1699528323", path: "/products?category=Kaju%20Sweets" },
              { name: "Milk Sweets", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwapovzLmxYMmhd0wqyOt8yPEphxyxTi48nbFTK5WmTMh94bXe7_QxAwU&s=10", path: "/products?category=Milk%20Sweets" },
              { name: "Bengali Sweets", img: "https://www.shreemithai.com/cdn/shop/collections/bengali-sweets-621743.jpg?v=1707819625&width=1024", path: "/products?category=Bengali%20Sweets" },
              { name: "Halwa", img: "https://www.cookwithmanali.com/wp-content/uploads/2016/10/Karachi-Halwa-Bombay-Halwa.jpg", path: "/products?category=Halwa" },
              { name: "Festival Specials", img: "https://www.milkmaid.in/sites/default/files/2023-02/Gujiya-356x256_1.jpg", path: "/products?category=Festival%20Specials" },
            ].map((cat, index) => (
              <Link 
                key={index} 
                to={cat.path}
                className="group flex flex-col items-center text-center p-4 rounded-3xl bg-brand-cream/15 border border-brand-gold/10 hover:border-brand-gold/40 shadow-2xs hover:shadow-md transform hover:-translate-y-1.5 transition-all duration-500 shrink-0 w-36 md:w-auto snap-start"
              >
                {/* Circular gold ring border */}
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-brand-gold/40 group-hover:border-brand-gold p-1 shadow-inner group-hover:shadow-md transition duration-500 bg-white">
                  <img 
                    src={cat.img} 
                    alt={cat.name} 
                    className="w-full h-full object-cover rounded-full group-hover:scale-110 transition duration-700" 
                  />
                </div>
                <h3 className="font-playfair font-extrabold text-xs md:text-sm text-brand-chocolate mt-3 group-hover:text-brand-maroon transition-colors uppercase tracking-wider">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ==========================================
          6. FESTIVAL COLLECTION BANNER (EMOTIONAL IMPACT)
          ========================================== */}
      <section className="relative py-24 md:py-28 bg-brand-maroon-dark overflow-hidden w-full text-center">
        {/* Background Overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-mandala animate-spin-slow"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-brand-maroon-dark via-transparent to-brand-maroon-dark z-10"></div>
        
        {/* Transparent dark overlay for warmth */}
        <div className="absolute inset-0 bg-black/25 z-10"></div>

        <div className="relative z-20 max-w-4xl mx-auto px-4 space-y-5">
          <div className="inline-flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/30 px-5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-brand-gold">
            ♦ {settings?.offers || "Sharing Sweetness Since 1924"} ♦
          </div>
          <h2 className="text-3xl md:text-5xl font-playfair font-black text-brand-cream leading-tight">
            {settings?.festivalDiscountEnabled ? (
              <>
                Festival Special Celebration <br />
                <span className="text-gold-gradient">{settings?.festivalDiscountText || `${settings?.festivalDiscountPercent}% OFF ALL ORDERS`}</span>
              </>
            ) : (
              <>
                "From Diwali Celebrations to Wedding Gifts, <br />
                <span className="text-gold-gradient">Sharing Sweetness Since 1924"</span>
              </>
            )}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-brand-cream/85 font-light max-w-2xl mx-auto leading-relaxed font-sans">
            {settings?.aboutSection || "Whether it is an intimate family gathering, a grand wedding, or traditional festivals, our hand-tied gift boxes and authentic cow-ghee confections are crafted to deliver love, warmth, and nostalgia to those you hold dear."}
          </p>
          <div className="pt-4">
            <Link 
              to="/products?category=Festival%20Specials"
              className="inline-block bg-brand-gold hover:bg-brand-cream text-brand-maroon px-9 py-3 rounded-full text-xs font-black uppercase tracking-widest shadow-lg transform hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
            >
              Shop Festival Collection
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================
          7. CUSTOM SWEET BOX BUILDER SECTION (PLACED LOWER)
          ========================================== */}
      <section id="boxbuilder" className="py-16 md:py-24 max-w-7xl mx-auto px-4 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-center mb-12 royal-border">
          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold">Custom Packaging Suite</span>
          <h2 className="text-3xl md:text-4xl font-playfair font-black text-brand-chocolate mt-2">
            Interactive Gift Box Builder
          </h2>
          <p className="text-xs md:text-sm text-brand-chocolate/60 max-w-lg mx-auto mt-2 font-light leading-relaxed">
            Design your own premium gift box! Select a box size, add your favorite sweets in 50g increments, and track live weights and pricing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Box controls & sweet mix picker */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Box Size */}
            <div className="bg-white p-5 rounded-[24px] border border-brand-gold/15 shadow-2xs space-y-3">
              <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 uppercase tracking-wider">
                <span className="w-5.5 h-5.5 rounded-full bg-brand-gold/15 text-brand-maroon flex items-center justify-center font-bold text-xs">1</span>
                <span>Select Box Capacity</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[250, 500, 1000, 2000].map((cap) => (
                  <button
                    key={cap}
                    onClick={() => { setBoxCapacity(cap); setBoxAssortment({}); }}
                    className={`p-3 rounded-xl border text-center font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                      boxCapacity === cap
                        ? 'bg-brand-maroon text-brand-cream border-brand-maroon shadow-xs'
                        : 'bg-brand-cream/15 text-brand-chocolate border-brand-gold/15 hover:border-brand-gold'
                    }`}
                  >
                    {cap >= 1000 ? `${cap/1000}kg Box` : `${cap}g Box`}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 1.5: Select Premium Box Design */}
            <div className="bg-white p-5 rounded-[24px] border border-brand-gold/15 shadow-2xs space-y-3">
              <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 uppercase tracking-wider">
                <span className="w-5.5 h-5.5 rounded-full bg-brand-gold/15 text-brand-maroon flex items-center justify-center font-bold text-xs">1.5</span>
                <span>Choose Premium Gift Box Style</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {boxStyles.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setBoxStyle(style.id)}
                    className={`p-3 rounded-xl border flex gap-3 text-left transition-all cursor-pointer items-center ${
                      boxStyle === style.id
                        ? 'border-brand-maroon bg-brand-maroon/5 shadow-2xs'
                        : 'bg-white border-brand-gold/10 hover:border-brand-gold/30'
                    }`}
                  >
                    <img src={style.img} alt={style.name} className="w-12 h-12 object-cover rounded-lg border border-brand-gold/10 shrink-0" />
                    <div className="min-w-0">
                      <h4 className="font-bold text-brand-chocolate text-xs truncate">{style.name}</h4>
                      <p className="text-[9px] text-brand-chocolate/65 line-clamp-1 mt-0.5 font-light leading-none">{style.desc}</p>
                      <span className="text-[9px] text-brand-maroon font-bold block mt-1">
                        {style.price === 30 ? 'Standard (+₹30)' : `Premium (+₹${style.price})`}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sweets Grid */}
            <div className="bg-white p-5 rounded-[24px] border border-brand-gold/15 shadow-2xs space-y-4">
              <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 uppercase tracking-wider">
                <span className="w-5.5 h-5.5 rounded-full bg-brand-gold/15 text-brand-maroon flex items-center justify-center font-bold text-xs">2</span>
                <span>Mix Confections (50g steps)</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                {allSweets.slice(0, 8).map((sweet) => {
                  const grams = boxAssortment[sweet.id] || 0;
                  return (
                    <div 
                      key={sweet.id}
                      className={`p-3 rounded-xl border flex gap-3 items-center transition-all ${
                        grams > 0 
                          ? 'border-brand-gold bg-brand-gold/5 shadow-2xs' 
                          : 'border-brand-gold/10 hover:border-brand-gold/20 bg-white'
                      }`}
                    >
                      <img src={sweet.image} alt={sweet.name} className="w-11 h-11 object-cover rounded-lg border border-brand-gold/10" />
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-brand-chocolate text-xs truncate">{sweet.name}</h4>
                        <span className="text-[9px] text-brand-chocolate/55 block font-sans">
                          ₹{calculateProportionalPrice(sweet, 100)} / 100g
                        </span>
                      </div>

                      {/* Adjuster */}
                      <div className="flex items-center gap-1.5 shrink-0 bg-brand-cream/20 p-0.5 rounded-full border border-brand-gold/10">
                        <button
                          onClick={() => adjustSweetWeight(sweet.id, -50)}
                          disabled={grams === 0}
                          className="w-5.5 h-5.5 rounded-full bg-white flex items-center justify-center border border-brand-gold/15 hover:bg-brand-maroon hover:text-brand-cream transition disabled:opacity-30 cursor-pointer text-[10px]"
                        >
                          <Minus size={8} />
                        </button>
                        <span className="w-6 text-center text-[10px] font-bold text-brand-chocolate">
                          {grams}g
                        </span>
                        <button
                          onClick={() => adjustSweetWeight(sweet.id, 50)}
                          disabled={isBoxFull}
                          className="w-5.5 h-5.5 rounded-full bg-white flex items-center justify-center border border-brand-gold/15 hover:bg-brand-maroon hover:text-brand-cream transition disabled:opacity-30 cursor-pointer text-[10px]"
                        >
                          <Plus size={8} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Box summary */}
          <div className="lg:col-span-5 bg-white p-6 rounded-[24px] border border-brand-gold/15 shadow-sm space-y-5 sticky top-24">
            <h3 className="font-playfair font-bold text-lg text-brand-maroon border-b border-brand-gold/10 pb-2 flex items-center gap-2">
              <Gift size={18} className="text-brand-gold" />
              <span>Gifting Box Compilation</span>
            </h3>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-brand-chocolate">
                <span>Box Tally</span>
                <span className={isBoxFull ? "text-emerald-700" : "text-brand-maroon"}>
                  {currentWeight}g / {boxCapacity}g
                </span>
              </div>
              <div className="w-full h-4 rounded-full bg-brand-cream border border-brand-gold/20 overflow-hidden flex p-0.5">
                {Object.entries(boxAssortment).map(([prodId, grams]) => {
                  const widthPercent = (grams / boxCapacity) * 100;
                  if (widthPercent === 0) return null;
                  return (
                    <div
                      key={prodId}
                      style={{ width: `${widthPercent}%` }}
                      className="h-full bg-brand-maroon border-r border-brand-gold/25 first:rounded-l-full last:rounded-r-full transition-all duration-300"
                    ></div>
                  );
                })}
              </div>
            </div>

            {/* List */}
            {Object.keys(boxAssortment).length === 0 ? (
              <div className="py-8 text-center bg-brand-cream/20 rounded-xl border border-dashed border-brand-gold/25 flex flex-col items-center justify-center gap-2">
                <span className="text-brand-gold text-xl">🎁</span>
                <p className="text-[10px] text-brand-chocolate/65 font-light max-w-xs leading-normal">
                  Your custom package is empty. Select sweets from the left grid to begin compiling your assortment.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-brand-gold/10 max-h-[140px] overflow-y-auto pr-1">
                {Object.entries(boxAssortment).map(([prodId, grams]) => {
                  const product = products.find(p => p.id === prodId);
                  if (!product) return null;
                  const cost = calculateProportionalPrice(product, grams);
                  return (
                    <li key={prodId} className="py-2 flex items-center justify-between text-xs font-medium">
                      <span className="text-brand-chocolate truncate max-w-[180px]">{product.name}</span>
                      <div className="flex items-center gap-2.5">
                        <span className="text-brand-chocolate/55 text-[10px]">{grams}g</span>
                        <span className="font-sans font-extrabold text-brand-maroon">₹{cost}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Pricing invoice preview */}
            {currentWeight > 0 && (
              <div className="bg-brand-cream/20 p-3.5 rounded-xl border border-brand-gold/15 space-y-1.5 text-[11px] text-brand-chocolate">
                <div className="flex justify-between">
                  <span>Assorted Sweets:</span>
                  <span>₹{totalPrice - (boxStyles.find(s => s.id === boxStyle)?.price || 30)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Packaging ({boxStyles.find(s => s.id === boxStyle)?.name || 'Box'}):</span>
                  <span>₹{boxStyles.find(s => s.id === boxStyle)?.price || 30}</span>
                </div>
                <div className="flex justify-between font-bold text-xs text-brand-maroon border-t border-brand-gold/10 pt-1.5">
                  <span>Grand Total:</span>
                  <span>₹{totalPrice}</span>
                </div>
              </div>
            )}

            {/* Seal Action */}
            <button
              onClick={handleAddBoxToCart}
              disabled={!isBoxFull}
              className={`w-full py-3 rounded-full font-bold text-xs uppercase tracking-widest shadow flex items-center justify-center gap-2 transform active:scale-95 transition-all duration-300 cursor-pointer ${
                isBoxFull
                  ? 'btn-shine bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-cream border border-brand-gold/20'
                  : 'bg-brand-chocolate/10 text-brand-chocolate/40 border border-brand-chocolate/15 cursor-not-allowed'
              }`}
            >
              <ShoppingBag size={13} />
              <span>{isBoxFull ? "Seal Box & Add to Bag" : "Fill Box to Seal"}</span>
            </button>
          </div>
        </div>
        </motion.div>
      </section>

      {/* ==========================================
          8. CUSTOMER TESTIMONIALS SECTION (FAMILY CELEBRATION STORIES)
          ========================================== */}
      <section id="reviews" className="py-16 md:py-24 max-w-5xl mx-auto px-4 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-center mb-12 royal-border">
          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold">Client Diaries</span>
          <h2 className="text-3xl md:text-4xl font-playfair font-black text-brand-chocolate mt-2">
            Heard from Sweet Connoisseurs
          </h2>
        </div>

        <div className="relative bg-white rounded-[24px] p-8 md:p-12 border border-brand-gold/20 shadow-sm">
          <span className="absolute top-4 left-6 text-brand-gold/10 text-7xl font-serif select-none pointer-events-none">“</span>
          
          <div className="space-y-5 text-center transition-all duration-500 relative z-10">
            <div className="flex justify-center gap-0.5 text-brand-gold">
              {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                <Star key={i} size={16} fill="#D4A017" stroke="#D4A017" />
              ))}
            </div>

            <p className="text-xs sm:text-sm md:text-base italic text-brand-chocolate/90 leading-relaxed font-sans font-light max-w-3xl mx-auto px-4">
              "{testimonials[activeTestimonial].review}"
            </p>

            <div className="flex items-center justify-center gap-3 pt-1">
              <img 
                src={testimonials[activeTestimonial].img} 
                alt={testimonials[activeTestimonial].name} 
                className="w-11 h-11 rounded-full border border-brand-gold/20 object-cover" 
              />
              <div className="text-left">
                <h4 className="font-playfair font-bold text-xs md:text-sm text-brand-maroon leading-tight">
                  {testimonials[activeTestimonial].name}
                </h4>
                <span className="text-[9px] uppercase font-bold tracking-widest text-brand-chocolate/55 block mt-0.5">
                  {testimonials[activeTestimonial].role} • {testimonials[activeTestimonial].location}
                </span>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <button 
            onClick={() => setActiveTestimonial(prev => (prev - 1 + testimonials.length) % testimonials.length)}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full border border-brand-gold/20 hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon bg-white/75 transition cursor-pointer z-20"
          >
            <ChevronLeft size={14} />
          </button>
          <button 
            onClick={() => setActiveTestimonial(prev => (prev + 1) % testimonials.length)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full border border-brand-gold/20 hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon bg-white/75 transition cursor-pointer z-20"
          >
            <ChevronRight size={14} />
          </button>
        </div>
        </motion.div>
      </section>

      {/* ==========================================
          9. INSTAGRAM / SWEET GALLERY SECTION (AUTHENTICITY & STORYTELLING)
          ========================================== */}
      <section className="py-16 md:py-24 bg-white border-y border-brand-gold/15 w-full">
        <motion.div
          className="max-w-7xl mx-auto px-4 w-full"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-center mb-12 royal-border">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold">Confectionery Visuals</span>
            <h2 className="text-3xl md:text-4xl font-playfair font-black text-brand-chocolate mt-2">
              Our Sweet Gallery
            </h2>
            <p className="text-xs md:text-sm text-brand-chocolate/60 max-w-lg mx-auto mt-2 font-light leading-relaxed">
              Step inside our heritage kitchens and celebrations. A visual journey of slow-simmered traditions, premium packaging, and family gatherings.
            </p>
          </div>

          {/* Authentic 4-Column Image Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Prep */}
            <div className="group relative aspect-square rounded-2xl overflow-hidden border border-brand-gold/15 bg-brand-cream/20 shadow-2xs">
              <img 
                src="https://www.cookwithmanali.com/wp-content/uploads/2016/10/Karachi-Halwa-Bombay-Halwa.jpg" 
                alt="Heritage Sweet Preparation" 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-brand-maroon-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3 text-center">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-cream">Traditional Prep</span>
              </div>
            </div>
            
            {/* Boxes */}
            <div className="group relative aspect-square rounded-2xl overflow-hidden border border-brand-gold/15 bg-brand-cream/20 shadow-2xs">
              <img 
                src="https://kandoisweets.com/cdn/shop/files/anjeerroll.jpg?v=1720246356" 
                alt="Premium Gifting Hampers" 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-brand-maroon-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3 text-center">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-cream">Royal Hampers</span>
              </div>
            </div>

            {/* Platters */}
            <div className="group relative aspect-square rounded-2xl overflow-hidden border border-brand-gold/15 bg-brand-cream/20 shadow-2xs">
              <img 
                src="https://pothgaal.com/cdn/shop/files/Ajmer_Kalakand_1.jpg?v=1747370001&width=1200" 
                alt="Diverse Sweet Trays" 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-brand-maroon-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3 text-center">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-cream">Festive Orders</span>
              </div>
            </div>

            {/* Families */}
            <div className="group relative aspect-square rounded-2xl overflow-hidden border border-brand-gold/15 bg-brand-cream/20 shadow-2xs">
              <img 
                src="https://img.freepik.com/premium-photo/indian-family-eating-sweets-while-celebrating-festival-occasion-dressed-traditional_762785-41089.jpg?w=360" 
                alt="Families Sharing Sweetness" 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-brand-maroon-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3 text-center">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-cream">Family Bonding</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ==========================================
          10. NEWSLETTER SECTION
          ========================================== */}
      <section className="py-16 md:py-20 max-w-5xl mx-auto px-4 w-full">
        <motion.div
          className="relative bg-brand-maroon-dark rounded-[24px] p-8 md:p-12 border border-brand-gold/25 shadow-md text-center space-y-5 overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-mandala"></div>

          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold block relative z-10">Exclusive Registry</span>
          <h2 className="text-2xl md:text-3xl font-playfair font-black text-brand-cream relative z-10">
            Stay Updated with Sweet Traditions
          </h2>
          <p className="text-xs md:text-sm text-brand-cream/80 max-w-md mx-auto relative z-10 font-light font-sans leading-relaxed">
            Subscribe to receive royal heritage recipe updates, seasonal confections catalogs, and special discount offers.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-1 relative z-10">
            <input 
              type="email" 
              required
              placeholder="Enter your email address" 
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 px-5 py-3 rounded-full border border-brand-gold/35 bg-brand-cream/5 text-brand-cream outline-none focus:border-brand-gold text-xs font-sans placeholder-brand-cream/50 shadow-inner"
            />
            <button 
              type="submit"
              className="bg-brand-gold hover:bg-brand-cream text-brand-maroon px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest shadow transition transform hover:-translate-y-0.5 duration-300 cursor-pointer"
            >
              Subscribe
            </button>
          </form>

          {newsletterSubscribed && (
            <p className="text-xs font-bold text-brand-gold animate-bounce flex items-center justify-center gap-1.5 pt-2">
              <CheckCircle2 size={13} />
              <span>Thank you for registering to our sweet registry.</span>
            </p>
          )}
        </motion.div>
      </section>

      {/* ==========================================
          LUXURY QUICK VIEW DETAILS MODAL
          ========================================== */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs transition-opacity duration-300">
          <div className="bg-brand-cream w-full max-w-4xl rounded-[32px] border-2 border-brand-gold p-6 md:p-8 shadow-2xl relative overflow-hidden flex flex-col md:flex-row gap-8 max-h-[90vh] overflow-y-auto animate-fade-in-up">
            <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-mandala"></div>
            
            <button 
              onClick={handleQuickViewClose}
              className="absolute top-4 right-4 p-2 rounded-full border border-brand-gold/15 bg-white/50 text-brand-chocolate/70 hover:bg-brand-maroon hover:text-brand-cream transition cursor-pointer z-20"
            >
              <X size={16} />
            </button>

            {/* Left */}
            <div className="w-full md:w-1/2 relative aspect-square rounded-[20px] overflow-hidden border border-brand-gold/15 bg-white">
              <img src={quickViewProduct.image} alt={quickViewProduct.name} className="w-full h-full object-cover" />
              {quickViewProduct.bestSeller && (
                <span className="absolute top-4 left-4 bg-brand-gold text-brand-maroon px-3 py-1 text-[9px] uppercase font-black tracking-widest rounded-md border border-brand-gold/25 shadow-sm">
                  Best Seller
                </span>
              )}
            </div>

            {/* Right */}
            <div className="w-full md:w-1/2 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-gold">
                  {quickViewProduct.category}
                </span>
                <h3 className="font-playfair font-black text-2xl md:text-3xl text-brand-maroon leading-tight">
                  {quickViewProduct.name}
                </h3>

                <div className="flex items-center gap-2">
                  <StarRating rating={quickViewProduct.rating} size={14} />
                  <span className="text-xs font-bold text-brand-chocolate/60 mt-0.5">
                    {quickViewProduct.rating} ({quickViewProduct.reviewCount || 0} reviews)
                  </span>
                </div>

                {/* Description - shown inside the Quick View modal! */}
                <p className="text-xs text-brand-chocolate/70 leading-relaxed font-light">
                  {quickViewProduct.description}
                </p>

                {/* Ingredients */}
                <div className="pt-1">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-brand-chocolate/50 block mb-1">
                    Key Ingredients:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {quickViewProduct.ingredients.map((ing, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-md text-[10px] font-medium border border-brand-gold/15 bg-white text-brand-chocolate/85">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Weight */}
                <div className="pt-2">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-brand-chocolate/50 block mb-1.5">
                    Select Weight:
                  </span>
                  <div className="flex gap-1.5">
                    {quickViewProduct.variants.map((v) => (
                      <button
                        key={v.weight}
                        onClick={() => setSelectedQuickViewWeight(v.weight)}
                        className={`px-3 py-0.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          selectedQuickViewWeight === v.weight
                            ? 'bg-brand-maroon text-brand-cream border-brand-maroon shadow-sm scale-105'
                            : 'bg-white text-brand-chocolate border-brand-gold/15 hover:border-brand-gold'
                        }`}
                      >
                        {v.weight}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action pricing */}
              <div className="pt-4 border-t border-brand-gold/15 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-brand-chocolate/50 uppercase tracking-widest">
                    Price
                  </span>
                  <span className="font-sans font-black text-xl text-brand-maroon leading-none mt-1">
                    ₹{activeQuickViewVariant?.price || lowestPrice}
                  </span>
                </div>

                {/* Cart selector */}
                {isOutOfStock ? (
                  <span className="px-4 py-2 bg-rose-50 text-rose-700 border border-rose-100 rounded-full text-xs font-bold shadow-2xs">
                    Out of Stock
                  </span>
                ) : quickViewCartItem ? (
                  <div className="flex items-center bg-brand-gold/10 border border-brand-gold/25 rounded-full overflow-hidden shadow-2xs h-9">
                    <button
                      onClick={() => {
                        if (quickViewCartItem.quantity > 1) {
                          updateQuantity(quickViewItemId, -1);
                        } else {
                          removeFromCart(quickViewItemId);
                          showToast(`Removed ${quickViewProduct.name} (${selectedQuickViewWeight}) from bag.`, 'info');
                        }
                      }}
                      className="px-3 h-full hover:bg-brand-gold/25 text-brand-maroon transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <Minus size={11} className="stroke-[3]" />
                    </button>
                    
                    <span className="px-2.5 text-xs font-black text-brand-maroon bg-brand-gold/15 h-full flex items-center justify-center min-w-[22px]">
                      {quickViewCartItem.quantity}
                    </span>
                    
                    <button
                      onClick={() => {
                        if (quickViewCartItem.quantity < activeQuickViewVariant.stock) {
                          updateQuantity(quickViewItemId, 1);
                        } else {
                          showToast(`Only ${activeQuickViewVariant.stock} units available in stock.`, 'warning');
                        }
                      }}
                      className="px-3 h-full hover:bg-brand-gold/25 text-brand-maroon transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <Plus size={11} className="stroke-[3]" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      addToCart(quickViewProduct, selectedQuickViewWeight, activeQuickViewVariant.price, 1);
                      showToast(`Added ${quickViewProduct.name} (${selectedQuickViewWeight}) to bag!`, 'success');
                    }}
                    className="btn-shine bg-brand-maroon text-brand-cream border border-brand-maroon hover:bg-brand-gold hover:text-brand-maroon hover:border-brand-gold px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-md hover:scale-105 transform transition-all duration-300 flex items-center gap-1.5 cursor-pointer h-9"
                  >
                    <span>Add to Bag</span>
                    <ShoppingBag size={12} className="stroke-[2.5]" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Home;
