import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag, Eye, Plus, Minus, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { dbService } from '../../services/db';
import { StarRating } from './StarRating';

export const ProductCard = ({ product, onWishlistChange, onQuickViewClick, showDescription = false }) => {
  const { currentUser } = useAuth();
  const { cartItems, addToCart, removeFromCart, updateQuantity, showToast } = useCart();
  
  const [selectedWeight, setSelectedWeight] = useState(product.variants[0]?.weight || '250g');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Find lowest price among variants for default display
  const lowestPrice = product.variants.reduce((min, v) => v.price < min ? v.price : min, product.variants[0]?.price || 0);

  // Find currently selected variant details
  const activeVariant = product.variants.find(v => v.weight === selectedWeight) || product.variants[0];
  const activePrice = activeVariant?.price || lowestPrice;
  const isOutOfStock = !activeVariant || activeVariant.stock === 0;

  // Check if this specific variant is already in the cart
  const cartItemId = `${product.id}-${selectedWeight}`;
  const cartItem = cartItems.find(item => item.cartItemId === cartItemId);

  // Stock badge styling
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  let stockBadge = { label: "In Stock", color: "bg-emerald-50 text-emerald-700 border-emerald-100" };
  
  if (totalStock === 0) {
    stockBadge = { label: "Out of Stock", color: "bg-rose-50 text-rose-700 border-rose-100" };
  } else if (totalStock < 10) {
    stockBadge = { label: "Limited", color: "bg-amber-50 text-amber-700 border-amber-100" };
  }

  // Load wishlist status
  useEffect(() => {
    if (!currentUser) {
      setIsWishlisted(false);
      return;
    }
    const checkWishlist = async () => {
      try {
        const list = await dbService.getWishlist(currentUser.uid);
        setIsWishlisted(list.includes(product.id));
      } catch (e) {
        console.error(e);
      }
    };
    checkWishlist();
  }, [currentUser, product.id]);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      showToast("Please login to save items to your wishlist.", "warning");
      return;
    }
    
    setWishlistLoading(true);
    try {
      const updated = await dbService.toggleWishlist(currentUser.uid, product.id);
      const nowWishlisted = updated.includes(product.id);
      setIsWishlisted(nowWishlisted);
      
      // Trigger global premium toast notification
      if (nowWishlisted) {
        showToast(`Added ${product.name} to your wishlist!`, 'wishlist-add');
      } else {
        showToast(`Removed ${product.name} from your wishlist.`, 'wishlist-remove');
      }

      if (onWishlistChange) {
        onWishlistChange(product.id, nowWishlisted);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <div className="group relative bg-white rounded-[24px] overflow-hidden border border-brand-gold/20 p-2.5 transition-all duration-500 shadow-sm hover:shadow-gold-luxury hover:-translate-y-2 flex flex-col h-full luxury-card-glow">
      
      {/* 1. Product Image Panel (Top) */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-brand-cream/40 border border-brand-gold/10">
        {/* Repeating Vector Mandala background for watermark */}
        <div className="absolute inset-0 opacity-[0.01] pointer-events-none bg-mandala"></div>
        
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        
        {/* Hover Glassmorphism Actions Overlay */}
        <div className="absolute inset-0 bg-brand-chocolate/20 opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex items-center justify-center gap-3">
          <Link 
            to={`/product/${product.id}`}
            className="p-3 bg-brand-cream hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon rounded-full shadow-lg hover:scale-110 transform transition duration-300 border border-brand-gold/30"
            title="View Details"
          >
            <Eye size={16} className="stroke-[2.5]" />
          </Link>
          
          {onQuickViewClick && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickViewClick(product);
              }}
              className="p-3 bg-brand-gold hover:bg-brand-maroon hover:text-brand-cream text-brand-maroon rounded-full shadow-lg hover:scale-110 transform transition duration-300 border border-brand-cream/30 cursor-pointer"
              title="Quick View"
            >
              <Sparkles size={16} className="stroke-[2.5]" />
            </button>
          )}
        </div>

        {/* Top Floating Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-md border shadow-2xs ${stockBadge.color}`}>
            {stockBadge.label}
          </span>
          {product.bestSeller && (
            <span className="bg-brand-gold text-brand-maroon px-2 py-0.5 text-[8px] uppercase tracking-wider font-black rounded-md border border-brand-gold/20 shadow-2xs">
              Best Seller
            </span>
          )}
          {product.festivalSpecial && (
            <span className="bg-brand-maroon text-brand-cream px-2 py-0.5 text-[8px] uppercase tracking-wider font-black rounded-md border border-brand-gold/35 shadow-2xs">
              Festival Special
            </span>
          )}
        </div>

        {/* Wishlist Toggle Heart with spring pop effect */}
        <button
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-brand-cream/90 backdrop-blur-xs border border-brand-gold/20 shadow-xs text-brand-maroon hover:bg-brand-maroon hover:text-brand-cream hover:scale-110 active:scale-95 transform transition-all duration-300 cursor-pointer z-10"
        >
          <Heart 
            size={14} 
            fill={isWishlisted ? "#7A0E12" : "transparent"} 
            className={`${isWishlisted ? "text-brand-maroon" : "text-brand-maroon"} ${wishlistLoading ? "animate-pulse" : "transition-transform duration-300"}`} 
          />
        </button>
      </div>

      {/* 2. Product Content Details (Middle & Bottom) */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Category */}
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-brand-gold block">
            {product.category}
          </span>
          
          {/* Sweet Title */}
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="font-playfair font-bold text-base md:text-lg text-brand-chocolate hover:text-brand-maroon transition-colors leading-tight truncate">
              {product.name}
            </h3>
          </Link>

          {/* Rating Summary */}
          <div className="flex items-center gap-1.5">
            <StarRating rating={product.rating} size={12} />
            <span className="text-[10px] font-bold text-brand-chocolate/60 mt-0.5">
              {product.rating} ({product.reviewCount || 0})
            </span>
          </div>

          {/* Description teaser (Hidden on homepage/grid unless showDescription is true) */}
          {showDescription && (
            <p className="text-xs text-brand-chocolate/60 line-clamp-2 font-light leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Elegant Weight Selector Pills */}
          <div className="pt-2">
            <span className="text-[9px] font-bold uppercase tracking-widest text-brand-chocolate/50 block mb-1.5">
              Select Weight:
            </span>
            <div className="flex flex-wrap gap-1">
              {product.variants.map((v) => (
                <button
                  key={v.weight}
                  onClick={() => setSelectedWeight(v.weight)}
                  className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    selectedWeight === v.weight
                      ? 'bg-brand-maroon text-brand-cream border-brand-maroon shadow-2xs scale-105'
                      : 'bg-brand-cream/35 text-brand-chocolate/80 border-brand-gold/15 hover:border-brand-gold'
                  }`}
                >
                  {v.weight}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Price & Action Row (Bottom) */}
        <div className="mt-4 pt-3 border-t border-brand-gold/10 flex items-center justify-between">
          
          {/* Price display */}
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-brand-chocolate/50 uppercase tracking-widest">
              Starting Price
            </span>
            <span className="font-sans font-black text-base md:text-lg text-brand-maroon leading-none mt-0.5">
              ₹{activePrice}
            </span>
          </div>
          
          {/* Dynamic Order Action Button */}
          {isOutOfStock ? (
            <span className="px-3.5 py-1.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-full text-[10px] font-bold shadow-2xs">
              Sold Out
            </span>
          ) : cartItem ? (
            /* Inline Quantity Selector replacing Add to Bag button */
            <div className="flex items-center bg-brand-gold/10 border border-brand-gold/25 rounded-full overflow-hidden shadow-2xs h-8">
              <button
                onClick={() => {
                  if (cartItem.quantity > 1) {
                    updateQuantity(cartItemId, -1);
                  } else {
                    removeFromCart(cartItemId);
                    showToast(`Removed ${product.name} (${selectedWeight}) from bag.`, 'info');
                  }
                }}
                className="px-2.5 h-full hover:bg-brand-gold/25 text-brand-maroon transition-colors cursor-pointer flex items-center justify-center"
                title="Decrease Quantity"
              >
                <Minus size={10} className="stroke-[3]" />
              </button>
              
              <span className="px-2 text-[11px] font-black text-brand-maroon bg-brand-gold/15 h-full flex items-center justify-center min-w-[20px]">
                {cartItem.quantity}
              </span>
              
              <button
                onClick={() => {
                  if (cartItem.quantity < activeVariant.stock) {
                    updateQuantity(cartItemId, 1);
                  } else {
                    showToast(`Only ${activeVariant.stock} units available in stock.`, 'warning');
                  }
                }}
                className="px-2.5 h-full hover:bg-brand-gold/25 text-brand-maroon transition-colors cursor-pointer flex items-center justify-center"
                title="Increase Quantity"
              >
                <Plus size={10} className="stroke-[3]" />
              </button>
            </div>
          ) : (
            /* Add to Bag Button styled as a luxury seal */
            <button
              onClick={() => {
                addToCart(product, selectedWeight, activePrice, 1);
                showToast(`Added ${product.name} (${selectedWeight}) to bag!`, 'success');
              }}
              className="btn-shine bg-brand-maroon text-brand-cream border border-brand-maroon hover:bg-brand-gold hover:text-brand-maroon hover:border-brand-gold px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow hover:scale-105 active:scale-95 transform transition-all duration-300 flex items-center gap-1.5 cursor-pointer h-8"
            >
              <span>Add to Bag</span>
              <ShoppingBag size={11} className="stroke-[2.5]" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProductCard;
