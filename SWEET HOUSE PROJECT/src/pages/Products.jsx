import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, X, Grid, List, Sparkles } from 'lucide-react';
import { dbService } from '../services/db';
import ProductCard from '../components/shared/ProductCard';
import Loader from '../components/shared/Loader';

export const Products = () => {
  const location = useLocation();

  // Database State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStockStatus, setSelectedStockStatus] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const suggestionRef = useRef(null);

  // Parse category from URL if present (e.g. from homepage category clicks)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const catParam = params.get('category');
    if (catParam) {
      setSelectedCategory(catParam);
    }
  }, [location.search]);

  // Load products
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

  // Handle outside click to close suggestions dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Handle search typing & suggestions compiling
  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const matches = products.filter(p => 
      p.name.toLowerCase().includes(val.toLowerCase()) || 
      p.category.toLowerCase().includes(val.toLowerCase())
    );
    
    setSearchSuggestions(matches.slice(0, 5)); // Limit to 5 suggestions
    setShowSuggestions(true);
  };

  const selectSuggestion = (name) => {
    setSearchQuery(name);
    setShowSuggestions(false);
  };

  // Helper to check if any variant of a product is in stock
  const isProductInStock = (product) => {
    return product.variants.some(v => v.stock > 0);
  };

  // Filter & Sort Logic
  const getFilteredProducts = () => {
    let result = [...products];

    // 1. Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // 2. Stock Status Filter
    if (selectedStockStatus === 'InStock') {
      result = result.filter(p => isProductInStock(p));
    } else if (selectedStockStatus === 'OutOfStock') {
      result = result.filter(p => !isProductInStock(p));
    }

    // 3. Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query) ||
        p.ingredients.some(i => i.toLowerCase().includes(query))
      );
    }

    // 4. Sorting
    result.sort((a, b) => {
      // Find starting price for comparisons
      const aMinPrice = a.variants.reduce((min, v) => v.price < min ? v.price : min, a.variants[0].price);
      const bMinPrice = b.variants.reduce((min, v) => v.price < min ? v.price : min, b.variants[0].price);

      switch (sortBy) {
        case 'priceLow':
          return aMinPrice - bMinPrice;
        case 'priceHigh':
          return bMinPrice - aMinPrice;
        case 'rating':
          return b.rating - a.rating;
        case 'popularity':
          return b.reviewCount - a.reviewCount;
        case 'featured':
        default:
          // Sort by featured tag first, then bestSeller
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          if (a.bestSeller && !b.bestSeller) return -1;
          if (!a.bestSeller && b.bestSeller) return 1;
          return 0;
      }
    });

    return result;
  };

  const filteredProducts = getFilteredProducts();

  const categories = ["All", "Laddu", "Kaju Sweets", "Milk Sweets", "Bengali Sweets", "Halwa", "Festival Specials", "Dry Fruits"];

  if (loading) return <Loader fullPage size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Page Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Mouth-Watering Confections</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Explore Our Sweet Catalog
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Prepared fresh daily using heritage recipes, 100% pure cow ghee, and natural sweeteners. Delivered safely to your doorstep.
        </p>
      </div>

      {/* Control Panel: Search & Mobile Filter Trigger */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-8 relative z-30">
        
        {/* Search Bar (8 cols) */}
        <div className="md:col-span-8 relative" ref={suggestionRef}>
          <div className="relative flex items-center">
            <Search size={20} className="absolute left-4 text-brand-brown/55" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
              className="w-full pl-12 pr-10 py-3.5 rounded-full border border-brand-gold/30 focus:border-brand-maroon focus:ring-1 focus:ring-brand-maroon outline-none text-sm bg-white shadow-sm transition"
              placeholder="Search sweets (e.g. Laddu, Kaju Katli, saffron, milk...)"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchChange('')}
                className="absolute right-4 text-brand-brown/50 hover:text-brand-maroon focus:outline-none"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Search Suggestions Dropdown */}
          {showSuggestions && searchSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-brand-gold/25 rounded-2xl shadow-xl overflow-hidden z-40">
              <div className="p-2 border-b border-brand-gold/10 bg-brand-ivory/20 text-[10px] uppercase tracking-wider font-bold text-brand-gold flex items-center gap-1.5">
                <Sparkles size={10} />
                <span>Search Suggestions</span>
              </div>
              <ul className="divide-y divide-brand-gold/10">
                {searchSuggestions.map((sweet) => (
                  <li key={sweet.id}>
                    <button
                      onClick={() => selectSuggestion(sweet.name)}
                      className="w-full text-left px-4 py-3 text-sm text-brand-brown hover:bg-brand-ivory/30 flex items-center justify-between transition"
                    >
                      <span className="font-semibold">{sweet.name}</span>
                      <span className="text-xs text-brand-gold font-medium">{sweet.category}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sorting Dropdown (3 cols) */}
        <div className="md:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full p-3.5 rounded-full border border-brand-gold/30 focus:border-brand-maroon outline-none text-sm bg-white shadow-sm cursor-pointer"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="rating">Rating: High to Low</option>
            <option value="popularity">Popularity (Bestsellers)</option>
          </select>
        </div>

        {/* Mobile Filters Toggle (1 col on desktop) */}
        <div className="md:col-span-1 flex justify-end">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="md:hidden w-full flex items-center justify-center gap-2 py-3 bg-brand-maroon text-brand-ivory rounded-full text-sm font-semibold shadow-md"
          >
            <Filter size={18} />
            <span>Filters</span>
          </button>
        </div>

      </div>

      {/* Main Grid & Filters Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-20">
        
        {/* Desktop Sidebar Filters (3 cols) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          
          {/* Categories card */}
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/15 pb-2 flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-brand-gold" />
              <span>Categories</span>
            </h3>
            <div className="flex flex-col space-y-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    selectedCategory === cat
                      ? 'bg-brand-maroon text-brand-ivory font-bold'
                      : 'text-brand-brown hover:bg-brand-ivory/30'
                  }`}
                >
                  {cat === 'All' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Availability filter */}
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/15 pb-2">
              Availability
            </h3>
            <div className="flex flex-col space-y-2.5">
              {[
                { label: 'All Products', value: 'All' },
                { label: 'In Stock Only', value: 'InStock' },
                { label: 'Out of Stock Only', value: 'OutOfStock' },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-2.5 text-sm text-brand-brown cursor-pointer">
                  <input
                    type="radio"
                    name="stock_filter"
                    value={opt.value}
                    checked={selectedStockStatus === opt.value}
                    onChange={() => setSelectedStockStatus(opt.value)}
                    className="accent-brand-maroon"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

        </aside>

        {/* Product Grid (9 cols) */}
        <main className="lg:col-span-9 flex-1">
          {filteredProducts.length === 0 ? (
            <div className="bg-brand-card p-12 rounded-2xl border border-brand-gold/15 text-center flex flex-col items-center gap-4 shadow-sm">
              <span className="text-brand-gold text-4xl">🫙</span>
              <h3 className="font-playfair font-bold text-2xl text-brand-maroon">No Sweets Found</h3>
              <p className="text-sm text-brand-brown/70 max-w-sm">
                We couldn't find any sweets matching your current filters. Try adjusting your search keywords or choosing a different category.
              </p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setSelectedStockStatus('All'); }}
                className="mt-2 bg-brand-maroon text-brand-ivory px-6 py-2 rounded-full text-xs font-bold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredProducts.map((sweet) => (
                <ProductCard key={sweet.id} product={sweet} />
              ))}
            </div>
          )}
        </main>

      </div>

      {/* Mobile Sidebar Modal Slider */}
      <div className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 lg:hidden ${
        mobileFiltersOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        <div className={`fixed inset-y-0 right-0 w-80 bg-brand-ivory p-6 shadow-2xl flex flex-col justify-between transition-transform duration-300 ${
          mobileFiltersOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          <div className="space-y-6 overflow-y-auto pr-2 flex-1">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-4">
              <h3 className="font-playfair font-bold text-xl text-brand-maroon">Refine Catalog</h3>
              <button onClick={() => setMobileFiltersOpen(false)} className="p-1 hover:text-brand-maroon">
                <X size={22} />
              </button>
            </div>

            {/* Category Filter */}
            <div className="space-y-3">
              <h4 className="font-playfair font-bold text-brand-brown text-lg">Categories</h4>
              <div className="flex flex-col space-y-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setSelectedCategory(cat); setMobileFiltersOpen(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                      selectedCategory === cat
                        ? 'bg-brand-maroon text-brand-ivory font-bold'
                        : 'text-brand-brown hover:bg-brand-ivory/10'
                    }`}
                  >
                    {cat === 'All' ? 'All Categories' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability Filter */}
            <div className="space-y-3 pt-4 border-t border-brand-gold/15">
              <h4 className="font-playfair font-bold text-brand-brown text-lg">Availability</h4>
              <div className="flex flex-col space-y-2.5">
                {[
                  { label: 'All Products', value: 'All' },
                  { label: 'In Stock Only', value: 'InStock' },
                  { label: 'Out of Stock Only', value: 'OutOfStock' },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2.5 text-sm text-brand-brown cursor-pointer">
                    <input
                      type="radio"
                      name="stock_filter_mobile"
                      value={opt.value}
                      checked={selectedStockStatus === opt.value}
                      onChange={() => { setSelectedStockStatus(opt.value); setMobileFiltersOpen(false); }}
                      className="accent-brand-maroon"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

          </div>

          {/* Reset button at bottom */}
          <div className="border-t border-brand-gold/25 pt-4">
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setSelectedStockStatus('All'); setMobileFiltersOpen(false); }}
              className="w-full bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory py-3 rounded-full text-sm font-bold shadow-md"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Products;
