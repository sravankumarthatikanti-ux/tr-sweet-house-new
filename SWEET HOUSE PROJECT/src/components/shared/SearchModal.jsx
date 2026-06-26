import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { X, Search, Sparkles, AlertTriangle, ArrowRight, Star, ShoppingBag, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { dbService } from '../../services/db';
import { StarRating } from './StarRating';

export const SearchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { addToCart, showToast } = useCart();
  const inputRef = useRef(null);

  // Data State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  
  // Filter & Sort State
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [festivalOnly, setFestivalOnly] = useState(false);

  // Active weights per product inside the search results
  // Key: product.id, Value: selected weight (string)
  const [productWeights, setProductWeights] = useState({});

  // 1. Lock Body Scroll & ESC Key Listener
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Autofocus input
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 100);
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // 2. Fetch Latest Products from dbService
  useEffect(() => {
    const fetchSweets = async () => {
      setLoading(true);
      try {
        const data = await dbService.getProducts();
        setProducts(data);
        
        // Initialize default weights (first variant of each sweet)
        const initialWeights = {};
        data.forEach(p => {
          if (p.variants && p.variants.length > 0) {
            initialWeights[p.id] = p.variants[0].weight;
          }
        });
        setProductWeights(initialWeights);
      } catch (err) {
        console.error("Search failed to load sweets:", err);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchSweets();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Extract Categories Dynamically from Products List
  const categoriesList = ['All', ...new Set(products.map(p => p.category))];

  // Helper: Get Lowest Price for a product
  const getProductLowestPrice = (p) => {
    if (!p.variants || p.variants.length === 0) return 0;
    return p.variants.reduce((min, v) => v.price < min ? v.price : min, p.variants[0].price);
  };

  // Helper: Get Active Variant details for a product
  const getProductActiveVariant = (p) => {
    const selWeight = productWeights[p.id];
    if (!p.variants || p.variants.length === 0) return null;
    return p.variants.find(v => v.weight === selWeight) || p.variants[0];
  };

  // 3. Live Smart Filter & Search Logic
  const filteredProducts = products.filter(p => {
    // 3a. Category Filter
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;

    // 3b. Available Only
    if (availableOnly) {
      const totalStock = p.variants ? p.variants.reduce((sum, v) => sum + v.stock, 0) : 0;
      if (totalStock === 0) return false;
    }

    // 3c. Festival Specials Only
    if (festivalOnly && !p.festivalSpecial) return false;

    // 3d. Keyword Query Match
    if (!query) return true; // Show all matching other filters if search query is empty

    const cleanQuery = query.toLowerCase().trim();

    // Field matches
    const nameMatch = p.name.toLowerCase().includes(cleanQuery);
    const categoryMatch = p.category.toLowerCase().includes(cleanQuery);
    const descMatch = p.description.toLowerCase().includes(cleanQuery);
    const ingMatch = p.ingredients ? p.ingredients.some(i => i.toLowerCase().includes(cleanQuery)) : false;

    // Smart Keyword Mapping (e.g. "milk sweet", "gift box")
    let smartMatch = false;

    if (cleanQuery.includes('milk') || cleanQuery.includes('khoya') || cleanQuery.includes('mada') || cleanQuery.includes('peda') || cleanQuery.includes('barfi')) {
      const milkCategories = ['Peda', 'Barfi', 'Halwa'];
      smartMatch = milkCategories.includes(p.category) || p.description.toLowerCase().includes('milk') || p.description.toLowerCase().includes('ghee');
    }

    if (cleanQuery.includes('gift') || cleanQuery.includes('box') || cleanQuery.includes('pack')) {
      smartMatch = p.category === 'Gift Box' || p.category === 'Assorted' || p.name.toLowerCase().includes('box') || p.name.toLowerCase().includes('gift') || p.name.toLowerCase().includes('pack');
    }

    if (cleanQuery.includes('laddu') || cleanQuery.includes('ladoo')) {
      smartMatch = p.category === 'Laddu' || p.name.toLowerCase().includes('laddu') || p.name.toLowerCase().includes('ladoo');
    }

    // Smart Price Query parsing (e.g., "under 400", "< 500")
    const priceLimitMatch = cleanQuery.match(/(?:under|less than|below|<)\s*(\d+)/i) || cleanQuery.match(/(\d+)/);
    if (priceLimitMatch) {
      const limit = parseInt(priceLimitMatch[1], 10);
      const lowestPrice = getProductLowestPrice(p);
      
      // If comparative keyword was found, do a strictly less-than filter
      if (cleanQuery.includes('under') || cleanQuery.includes('less') || cleanQuery.includes('below') || cleanQuery.includes('<')) {
        if (lowestPrice <= limit) smartMatch = true;
      } else {
        // If they just typed a number like "300", show sweets with starting price near/under it
        if (lowestPrice <= limit + 50) smartMatch = true;
      }
    }

    return nameMatch || categoryMatch || descMatch || ingMatch || smartMatch;
  });

  // 4. Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'low-to-high') {
      return getProductLowestPrice(a) - getProductLowestPrice(b);
    } else if (sortBy === 'high-to-low') {
      return getProductLowestPrice(b) - getProductLowestPrice(a);
    }
    // relevance / default: featured and bestsellers first, then by rating
    const aScore = (a.bestSeller ? 2 : 0) + (a.featured ? 1 : 0);
    const bScore = (b.bestSeller ? 2 : 0) + (b.featured ? 1 : 0);
    if (bScore !== aScore) return bScore - aScore;
    return b.rating - a.rating;
  });

  // 5. Order Now Action Flow
  const handleOrderNow = (p) => {
    const activeVar = getProductActiveVariant(p);
    if (!activeVar || activeVar.stock === 0) {
      showToast("Selected sweet variant is out of stock.", "warning");
      return;
    }

    const price = activeVar.price;
    const weight = activeVar.weight;

    // Add to cart context
    addToCart(p, weight, price, 1);
    showToast(`Added ${p.name} (${weight}) to bag!`, "success");
    
    // Close search modal and navigate to checkout/cart
    onClose();
    navigate('/cart');
  };

  // Change weight variant for a product
  const handleWeightChange = (productId, weight) => {
    setProductWeights(prev => ({
      ...prev,
      [productId]: weight
    }));
  };

  // Check if bulk order catering banner should show
  const showBulkBanner = query.toLowerCase().includes('bulk') || query.toLowerCase().includes('catering') || query.toLowerCase().includes('event');

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-brand-chocolate/40 backdrop-blur-md pt-10 md:pt-20 px-4 animate-fade-in-backdrop">
      
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-brand-card rounded-3xl border-2 border-brand-gold/30 shadow-2xl p-5 md:p-8 max-h-[85vh] flex flex-col animate-slide-down-panel">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-brand-gold/15 text-brand-chocolate/60 hover:text-brand-maroon hover:rotate-90 transition-all duration-300 cursor-pointer z-10"
          title="Close Search"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2 mb-4 border-b border-brand-gold/10 pb-3">
          <div className="w-8 h-8 rounded-full bg-brand-maroon flex items-center justify-center border border-brand-gold/40">
            <Sparkles size={14} className="text-brand-gold" />
          </div>
          <div>
            <h2 className="font-playfair font-black text-xl md:text-2xl text-brand-maroon leading-none">Smart Sweet Finder</h2>
            <span className="text-[9px] uppercase tracking-widest text-brand-chocolate/50 font-bold">Find & Order Sweets in Seconds</span>
          </div>
        </div>

        {/* Search Bar Input Panel */}
        <div className="relative flex items-center mb-4">
          <Search size={20} className="absolute left-4 text-brand-maroon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ingredients, categories, price range, or keywords (e.g. 'laddu', 'milk sweet', 'under 500')"
            className="w-full pl-12 pr-12 py-3.5 bg-white border border-brand-gold/25 focus:border-brand-maroon rounded-2xl outline-none text-brand-brown font-medium shadow-inner placeholder-brand-brown/40 text-sm md:text-base transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 p-1 rounded-full hover:bg-brand-ivory text-brand-brown/50 hover:text-brand-maroon cursor-pointer"
              title="Clear Search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Dynamic Quick Suggestions */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-brand-chocolate/70 mb-4 px-1">
          <span className="font-bold text-[10px] uppercase tracking-wider text-brand-gold">Popular:</span>
          {['Laddu', 'Milk Sweet', 'Gift Box', 'Under 500', 'Festival Specials'].map((tag) => (
            <button
              key={tag}
              onClick={() => {
                if (tag === 'Festival Specials') {
                  setFestivalOnly(true);
                  setQuery('');
                } else if (tag === 'Under 500') {
                  setQuery('under 500');
                } else {
                  setQuery(tag);
                }
              }}
              className="px-2.5 py-1 bg-brand-ivory hover:bg-brand-gold/15 text-[10px] text-brand-chocolate border border-brand-gold/15 rounded-full hover:border-brand-gold transition duration-200 cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Filter Controls Panel */}
        <div className="bg-brand-ivory/30 border border-brand-gold/15 rounded-2xl p-3 mb-4 space-y-3">
          {/* Category Filter bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin select-none">
            <span className="text-[9px] font-extrabold uppercase text-brand-chocolate/50 tracking-wider shrink-0 mt-0.5">Category:</span>
            <div className="flex gap-1">
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-brand-maroon text-brand-cream border-brand-maroon shadow-3xs'
                      : 'bg-white text-brand-chocolate border-brand-gold/15 hover:border-brand-gold'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Sort & Boolean Filters Grid */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1.5 border-t border-brand-gold/10 text-xs">
            {/* Sorting */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-extrabold uppercase text-brand-chocolate/50 tracking-wider">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-1.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none bg-white text-[11px] font-bold text-brand-maroon cursor-pointer"
              >
                <option value="relevance">Featured & Relevance</option>
                <option value="low-to-high">Price: Low to High</option>
                <option value="high-to-low">Price: High to Low</option>
              </select>
            </div>

            {/* Boolean checkboxes */}
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-brand-chocolate/80 text-[10px] md:text-[11px]">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded border-brand-gold/45 text-brand-maroon focus:ring-brand-maroon accent-brand-maroon"
                />
                <span>Available Only</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-brand-chocolate/80 text-[10px] md:text-[11px]">
                <input
                  type="checkbox"
                  checked={festivalOnly}
                  onChange={(e) => setFestivalOnly(e.target.checked)}
                  className="rounded border-brand-gold/45 text-brand-maroon focus:ring-brand-maroon accent-brand-maroon"
                />
                <span>Festival Specials</span>
              </label>

              {(selectedCategory !== 'All' || sortBy !== 'relevance' || availableOnly || festivalOnly || query) && (
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSortBy('relevance');
                    setAvailableOnly(false);
                    setFestivalOnly(false);
                    setQuery('');
                  }}
                  className="text-[10px] font-black text-brand-gold hover:text-brand-maroon uppercase tracking-wider underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Special Bulk Catering Inquiry Suggestion Banner */}
        {showBulkBanner && (
          <div className="bg-brand-maroon/5 border-2 border-dashed border-brand-gold/30 rounded-2xl p-4 mb-4 flex items-center justify-between gap-4 animate-fadeIn">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-brand-gold tracking-widest block">Planning a Grand Celebration?</span>
              <p className="text-xs text-brand-chocolate/85 font-light leading-relaxed">
                Hosting a wedding, festival, or corporate party? Place a bulk catering request with custom gift box packaging.
              </p>
            </div>
            <Link
              to="/bulk-order"
              onClick={onClose}
              className="bg-brand-maroon hover:bg-brand-gold text-brand-cream hover:text-brand-maroon border border-brand-maroon hover:border-brand-gold px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow whitespace-nowrap flex items-center gap-1 transition"
            >
              <span>Bulk Order Details</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        )}

        {/* Scrollable Results Listing Grid */}
        <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-2">
              <div className="w-8 h-8 rounded-full border-4 border-brand-gold border-t-brand-maroon animate-spin"></div>
              <span className="text-xs font-bold text-brand-chocolate/60">Searching Sweet Vault...</span>
            </div>
          ) : sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {sortedProducts.map((sweet) => {
                const selWeight = productWeights[sweet.id];
                const activeVariant = getProductActiveVariant(sweet);
                const activePrice = activeVariant?.price || getProductLowestPrice(sweet);
                const isOutOfStock = !activeVariant || activeVariant.stock === 0;

                // stock badge
                const totalStock = sweet.variants ? sweet.variants.reduce((sum, v) => sum + v.stock, 0) : 0;
                let stockBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-100";
                let stockBadgeLabel = "In Stock";
                if (totalStock === 0) {
                  stockBadgeClass = "bg-rose-50 text-rose-700 border-rose-100";
                  stockBadgeLabel = "Out of Stock";
                } else if (totalStock < 10) {
                  stockBadgeClass = "bg-amber-50 text-amber-700 border-amber-100";
                  stockBadgeLabel = "Limited";
                }

                return (
                  <div 
                    key={sweet.id}
                    className="flex flex-col justify-between p-3.5 bg-white rounded-2xl border border-brand-gold/15 hover:border-brand-gold/40 shadow-xs hover:shadow-md transition-all duration-300 relative group"
                  >
                    <div>
                      {/* Top Badges / Info */}
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-brand-gold">
                          {sweet.category}
                        </span>
                        <span className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider rounded border ${stockBadgeClass}`}>
                          {stockBadgeLabel}
                        </span>
                      </div>

                      {/* Flex layout for image and text details */}
                      <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-brand-cream/30 border border-brand-gold/10 shrink-0 relative">
                          <img src={sweet.image} alt={sweet.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <Link 
                            to={`/product/${sweet.id}`}
                            onClick={onClose}
                          >
                            <h3 className="font-playfair font-black text-sm text-brand-chocolate hover:text-brand-maroon transition-colors leading-tight truncate">
                              {sweet.name}
                            </h3>
                          </Link>
                          {/* Rating */}
                          <div className="flex items-center gap-1">
                            <Star size={9} className="text-amber-500 fill-amber-500" />
                            <span className="text-[9px] font-bold text-brand-chocolate/65">{sweet.rating} ({sweet.reviewCount})</span>
                          </div>
                          
                          {/* Starting Price info */}
                          <div className="text-[10px] text-brand-chocolate/50">
                            Starting: <span className="font-bold text-brand-chocolate">₹{getProductLowestPrice(sweet)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Weight Variant Pills Selector */}
                      {sweet.variants && sweet.variants.length > 0 && (
                        <div className="mt-3">
                          <span className="text-[8px] font-bold uppercase tracking-wider text-brand-chocolate/45 block mb-1">Select Weight:</span>
                          <div className="flex flex-wrap gap-1">
                            {sweet.variants.map((v) => (
                              <button
                                key={v.weight}
                                onClick={() => handleWeightChange(sweet.id, v.weight)}
                                className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                                  selWeight === v.weight
                                    ? 'bg-brand-maroon text-brand-cream border-brand-maroon scale-102 shadow-3xs'
                                    : 'bg-brand-cream/30 text-brand-chocolate/75 border-brand-gold/15 hover:border-brand-gold'
                                }`}
                              >
                                {v.weight}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Price & Order CTA Row */}
                    <div className="mt-4 pt-2.5 border-t border-brand-gold/10 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-bold text-brand-chocolate/50 uppercase tracking-widest">Active Price</span>
                        <span className="font-sans font-black text-sm text-brand-maroon">₹{activePrice}</span>
                      </div>
                      
                      <button
                        onClick={() => handleOrderNow(sweet)}
                        disabled={isOutOfStock}
                        className={`px-3 py-1.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider shadow flex items-center gap-1 transform transition duration-200 cursor-pointer ${
                          isOutOfStock
                            ? 'bg-rose-50 text-rose-500 border border-rose-100 shadow-none cursor-not-allowed'
                            : 'bg-brand-maroon text-brand-cream border border-brand-maroon hover:bg-brand-gold hover:text-brand-maroon hover:border-brand-gold hover:scale-105 active:scale-95'
                        }`}
                      >
                        <span>{isOutOfStock ? 'Sold Out' : 'Order Now'}</span>
                        {!isOutOfStock && <ShoppingBag size={9} className="stroke-[2.5]" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty State Container */
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-4 border border-brand-gold/15 bg-brand-ivory/10 rounded-3xl">
              <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-700">
                <AlertTriangle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="font-playfair font-bold text-lg text-brand-chocolate">No sweets found.</h3>
                <p className="text-xs text-brand-chocolate/75 font-light max-w-sm mx-auto">
                  Try adjusting your filters, deleting keywords, or searching for other items like "laddu", "peda", or "halwa".
                </p>
              </div>
              
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSortBy('relevance');
                  setAvailableOnly(false);
                  setFestivalOnly(false);
                  setQuery('');
                }}
                className="bg-brand-maroon text-brand-cream border border-brand-maroon hover:bg-brand-gold hover:text-brand-maroon hover:border-brand-gold px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition"
              >
                Clear Search & Filters
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer decorative border */}
        <div className="border-t border-brand-gold/10 mt-4 pt-3 flex items-center justify-between text-[10px] text-brand-chocolate/50 font-bold uppercase tracking-wider">
          <span>TR Sweet House legacy finders</span>
          <span className="text-brand-gold">Est. 1924</span>
        </div>

      </div>
    </div>
  );
};

export default SearchModal;
