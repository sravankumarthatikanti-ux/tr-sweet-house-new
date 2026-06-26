import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, Heart, ChevronLeft, Award, Sparkles, 
  User, Calendar, AlertCircle, CheckCircle2, Star 
} from 'lucide-react';
import { dbService } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Loader from '../components/shared/Loader';
import StarRating from '../components/shared/StarRating';

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { addToCart, showToast } = useCart();

  // Component States
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selection States
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Review Form States
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Fetch product & review data
  const loadData = async () => {
    try {
      const pData = await dbService.getProductById(id);
      if (!pData) {
        navigate('/products');
        return;
      }
      setProduct(pData);
      
      // Default select first variant (usually 250g)
      setSelectedVariant(pData.variants[0]);

      // Fetch reviews
      const rData = await dbService.getReviewsByProductId(id);
      // Sort reviews newest first
      rData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setReviews(rData);

      // Check wishlist
      if (currentUser) {
        const wishlist = await dbService.getWishlist(currentUser.uid);
        setIsWishlisted(wishlist.includes(pData.id));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, currentUser]);

  const handleVariantChange = (variant) => {
    setSelectedVariant(variant);
    setQuantity(1); // Reset quantity to 1 when variant changes
  };

  const handleQuantityChange = (amount) => {
    if (!selectedVariant) return;
    const newQty = quantity + amount;
    setQuantity(Math.min(selectedVariant.stock, Math.max(1, newQty)));
  };

  const handleWishlistToggle = async () => {
    if (!currentUser) {
      showToast("Please login to save sweets to your wishlist.", "warning");
      return;
    }
    setWishlistLoading(true);
    try {
      const updated = await dbService.toggleWishlist(currentUser.uid, product.id);
      const nowWishlisted = updated.includes(product.id);
      setIsWishlisted(nowWishlisted);
      if (nowWishlisted) {
        showToast(`Added ${product.name} to your wishlist!`, 'success');
      } else {
        showToast(`Removed ${product.name} from your wishlist.`, 'info');
      }
    } catch (e) {
      console.error(e);
      showToast("Failed to update wishlist.", "error");
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product || !selectedVariant) return;
    addToCart(product, selectedVariant.weight, selectedVariant.price, quantity);
    
    // Premium toast/feedback notification
    showToast(`Added ${quantity} x ${product.name} (${selectedVariant.weight}) to your bag!`, 'success');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    
    if (!currentUser) {
      setReviewError("You must be logged in to submit a review.");
      return;
    }
    if (!newComment.trim()) {
      setReviewError("Please write a short comment about the sweet.");
      return;
    }

    try {
      const reviewObj = {
        productId: product.id,
        userId: currentUser.uid,
        userName: currentUser.displayName || currentUser.email.split('@')[0],
        rating: newRating,
        comment: newComment
      };

      await dbService.createReview(reviewObj);
      setReviewSubmitted(true);
      setNewComment('');
      setNewRating(5);
      
      // Reload product and reviews to show updated scores
      loadData();
    } catch (err) {
      console.error(err);
      setReviewError("Failed to save review. Please try again.");
    }
  };

  if (loading || !product) return <Loader fullPage size="lg" />;

  // Variant Stock Status Badging
  const isOutOfStock = selectedVariant?.stock === 0;
  const isLowStock = selectedVariant?.stock > 0 && selectedVariant?.stock < 10;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Back Button */}
      <Link 
        to="/products"
        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-maroon hover:text-brand-gold transition-colors mb-6 md:mb-8"
      >
        <ChevronLeft size={16} />
        <span>Back to Catalog</span>
      </Link>

      {/* Main Sweet Profile Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start mb-12 md:mb-16">
        
        {/* Product Image Panel (5 cols) */}
        <div className="md:col-span-5 aspect-square rounded-2xl overflow-hidden border border-brand-gold/25 bg-white relative shadow-md gold-shadow">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
          <button
            onClick={handleWishlistToggle}
            disabled={wishlistLoading}
            className="absolute top-4 right-4 p-3 rounded-full bg-white/90 backdrop-blur-sm border border-brand-gold/20 shadow-lg text-brand-maroon hover:scale-110 transform transition duration-200 cursor-pointer"
          >
            <Heart size={20} fill={isWishlisted ? "#7B1113" : "transparent"} className={wishlistLoading ? "animate-pulse" : ""} />
          </button>
        </div>

        {/* Product Details & Purchase Panel (7 cols) */}
        <div className="md:col-span-7 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-gold">
              {product.category}
            </span>
            <h1 className="font-playfair font-bold text-3xl md:text-5xl text-brand-brown mt-1">
              {product.name}
            </h1>
            
            {/* Rating summary */}
            <div className="flex items-center gap-2 mt-3">
              <StarRating rating={product.rating} size={16} />
              <span className="text-sm font-semibold text-brand-brown/70 mt-0.5">
                {product.rating} ({product.reviewCount || 0} customer reviews)
              </span>
            </div>
          </div>

          <p className="text-sm md:text-base text-brand-brown/85 font-light leading-relaxed">
            {product.description}
          </p>

          {/* Dynamic Variant Pricing Table */}
          <div className="space-y-3">
            <span className="block text-xs font-bold uppercase text-brand-brown/70">
              Select Weight Variant:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {product.variants.map((v) => (
                <button
                  key={v.weight}
                  onClick={() => handleVariantChange(v)}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                    selectedVariant?.weight === v.weight
                      ? 'border-brand-maroon bg-brand-maroon/5 font-bold shadow-sm'
                      : 'border-brand-gold/20 hover:border-brand-gold bg-white'
                  }`}
                >
                  <span className="text-sm text-brand-brown">{v.weight}</span>
                  <span className="text-xs text-brand-maroon font-bold mt-1">₹{v.price}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Specific Variant Stock Status Indicator */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-bold uppercase text-brand-brown/70">Availability:</span>
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                <AlertCircle size={12} />
                <span>Out of Stock in selected weight</span>
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                <AlertCircle size={12} className="animate-pulse" />
                <span>Only {selectedVariant.stock} left in stock!</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 size={12} />
                <span>In Stock (Freshly Prepared)</span>
              </span>
            )}
          </div>

          {/* Ingredient list */}
          <div className="bg-brand-ivory/20 p-4 rounded-2xl border border-brand-gold/10">
            <span className="block text-xs font-bold uppercase text-brand-brown/70 mb-2">
              Key Ingredients:
            </span>
            <div className="flex flex-wrap gap-2">
              {product.ingredients.map((ing, idx) => (
                <span 
                  key={idx} 
                  className="bg-white px-3 py-1 rounded-full text-xs border border-brand-gold/15 shadow-sm text-brand-brown/85 font-light"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Quantity & Buy Panel */}
          <div className="pt-4 border-t border-brand-gold/10 flex flex-col sm:flex-row items-center gap-4">
            
            {/* Quantity adjustment buttons */}
            {!isOutOfStock && (
              <div className="flex items-center border border-brand-gold/30 rounded-full p-1 bg-white shadow-sm">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="p-2 rounded-full hover:bg-brand-ivory hover:text-brand-maroon transition disabled:opacity-35 cursor-pointer"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-sans font-bold text-brand-brown">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= selectedVariant?.stock}
                  className="p-2 rounded-full hover:bg-brand-ivory hover:text-brand-maroon transition disabled:opacity-35 cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>
            )}

            {/* Add to Cart button */}
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex-1 w-full py-4 rounded-full font-bold text-sm shadow-lg flex items-center justify-center gap-2 transform active:scale-95 transition cursor-pointer ${
                isOutOfStock
                  ? 'bg-brand-brown/10 text-brand-brown/40 border border-brand-brown/15 cursor-not-allowed'
                  : 'bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory hover:scale-102'
              }`}
            >
              <ShoppingBag size={18} />
              <span>{isOutOfStock ? "Out of Stock" : `Add to Cart • ₹${(selectedVariant?.price ?? 0) * quantity}`}</span>
            </button>

          </div>
        </div>

      </div>

      {/* ==========================================
          REVIEWS & PATRONS COMMENTS SECTION
          ========================================== */}
      <section className="border-t border-brand-gold/20 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
          
          {/* Review Summary Breakdown (4 cols) */}
          <div className="lg:col-span-4 bg-brand-card p-6 md:p-8 rounded-2xl border border-brand-gold/15 shadow-sm space-y-6">
            <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/10 pb-2">
              Patrons Ratings
            </h3>
            
            <div className="flex flex-col items-center text-center p-4 bg-brand-ivory/10 rounded-xl border border-brand-gold/10">
              <span className="font-sans font-black text-5xl text-brand-maroon">
                {product.rating}
              </span>
              <div className="mt-2 flex justify-center">
                <StarRating rating={product.rating} size={18} />
              </div>
              <span className="text-xs text-brand-brown/65 mt-2">
                Based on {reviews.length} customer ratings
              </span>
            </div>

            {/* Write a review form */}
            {currentUser ? (
              reviewSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-5 rounded-xl text-center text-xs space-y-2">
                  <CheckCircle2 className="text-emerald-600 mx-auto" size={28} />
                  <h4 className="font-bold">Review Submitted!</h4>
                  <p className="font-light">Thank you for sharing your tasting experience with the community.</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <h4 className="font-playfair font-bold text-brand-brown text-lg">Leave a Review</h4>
                  
                  {reviewError && <p className="text-xs text-rose-600 font-semibold">{reviewError}</p>}
                  
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Rating *</label>
                    <div className="flex">
                      <StarRating 
                        rating={newRating} 
                        interactive 
                        onRatingChange={setNewRating} 
                        size={20} 
                      />
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Tasting Comment *</label>
                    <textarea
                      rows={3}
                      required
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="p-3 rounded-lg border border-brand-gold/20 focus:border-brand-maroon outline-none text-xs bg-brand-ivory/10 resize-none"
                      placeholder="Describe the aroma, sweetness levels, or texture..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory py-2.5 rounded-full text-xs font-bold transition-all shadow"
                  >
                    Submit Review
                  </button>
                </form>
              )
            ) : (
              <div className="bg-brand-ivory/30 p-5 rounded-xl border border-brand-gold/10 text-center space-y-2">
                <AlertCircle className="text-brand-gold mx-auto" size={24} />
                <p className="text-xs text-brand-brown/70 font-light">
                  Want to leave a review? Log in to your account.
                </p>
                <Link 
                  to="/login"
                  className="inline-block text-xs font-bold uppercase text-brand-maroon hover:text-brand-gold"
                >
                  Login &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Individual Customer Comments (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <h3 className="font-playfair font-bold text-2xl text-brand-brown border-b border-brand-gold/15 pb-2">
              Patrons Reviews ({reviews.length})
            </h3>

            {reviews.length === 0 ? (
              <div className="p-8 text-center bg-brand-ivory/10 rounded-2xl border border-brand-gold/10">
                <p className="text-sm text-brand-brown/60 font-light">
                  No reviews submitted for this sweet yet. Be the first to share your experience!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div 
                    key={rev.id} 
                    className="bg-white p-5 rounded-2xl border border-brand-gold/10 shadow-sm flex gap-4 items-start"
                  >
                    <div className="w-10 h-10 rounded-full bg-brand-maroon/10 text-brand-maroon font-bold flex items-center justify-center shrink-0">
                      <User size={16} />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <h4 className="font-semibold text-brand-brown text-sm">{rev.userName}</h4>
                          <div className="flex mt-0.5">
                            <StarRating rating={rev.rating} size={12} />
                          </div>
                        </div>
                        <span className="text-[10px] text-brand-brown/50 flex items-center gap-1 font-light">
                          <Calendar size={10} />
                          {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs md:text-sm text-brand-brown/75 leading-relaxed font-light">
                        "{rev.comment}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </section>

    </div>
  );
};

export default ProductDetails;
