import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, ArrowRight, ShoppingBag, Gift, Heart, 
  Sparkles, Ticket, Award, HelpCircle, ArrowLeftRight 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../services/db';

export const CartPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    cartItems, saveLaterItems, appliedCoupon, pointsRedeemed, couponError,
    updateQuantity, removeFromCart, saveForLater, moveToCart, removeSaveLater,
    applyCoupon, removeCoupon, redeemPoints, subtotal, discountAmount,
    deliveryCharges, totalAmount, showToast
  } = useCart();

  // Component States
  const [couponCode, setCouponCode] = useState('');
  const [loyaltyBalance, setLoyaltyBalance] = useState(0);
  const [pointsInput, setPointsInput] = useState(0);
  const [usePoints, setUsePoints] = useState(false);

  // Load customer loyalty balance if logged in
  useEffect(() => {
    if (!currentUser) return;
    const fetchLoyalty = async () => {
      try {
        const pointsObj = await dbService.getLoyaltyPoints(currentUser.uid);
        setLoyaltyBalance(pointsObj.pointsBalance || 0);
      } catch (e) {
        console.error(e);
      }
    };
    fetchLoyalty();
  }, [currentUser]);

  // Adjust points redemption checkbox state
  useEffect(() => {
    if (usePoints) {
      redeemPoints(pointsInput, loyaltyBalance);
    } else {
      redeemPoints(0, loyaltyBalance);
    }
  }, [usePoints, pointsInput, loyaltyBalance, subtotal]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const success = await applyCoupon(couponCode);
    if (success) {
      setCouponCode('');
    }
  };

  const handlePointsChange = (e) => {
    const val = parseInt(e.target.value) || 0;
    const cleanVal = Math.min(val, loyaltyBalance, subtotal);
    setPointsInput(cleanVal);
    if (usePoints) {
      redeemPoints(cleanVal, loyaltyBalance);
    }
  };

  const handleCheckoutClick = () => {
    if (cartItems.length === 0) return;
    if (!currentUser) {
      showToast("Please login or register to complete your order.", "warning");
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Your Selections</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Shopping Cart
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Manage your sweet packages, apply loyalty rewards, and complete your purchase securely.
        </p>
      </div>

      {cartItems.length === 0 ? (
        // Empty Cart Layout
        <div className="bg-brand-card p-12 rounded-3xl border border-brand-gold/15 text-center flex flex-col items-center gap-4 shadow-sm max-w-2xl mx-auto w-full">
          <span className="text-brand-gold text-5xl animate-bounce">🛒</span>
          <h3 className="font-playfair font-bold text-2xl text-brand-maroon">Your Cart is Empty</h3>
          <p className="text-xs md:text-sm text-brand-brown/70 max-w-sm font-light">
            Mouth-watering traditional sweets are just a few clicks away! Browse our catalog to fill your cart.
          </p>
          <Link
            to="/products"
            className="mt-2 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-8 py-3 rounded-full font-bold text-sm shadow-md transform hover:scale-105 transition"
          >
            Browse Sweet Catalog
          </Link>
        </div>
      ) : (
        /* Cart Page split Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Cart Items List (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Items Card */}
            <div className="bg-brand-card rounded-2xl border border-brand-gold/15 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-brand-gold/10 bg-brand-ivory/15 font-playfair font-bold text-lg text-brand-maroon">
                Items in Cart ({cartItems.length})
              </div>
              <ul className="divide-y divide-brand-gold/10">
                {cartItems.map((item) => (
                  <li key={item.cartItemId} className="p-5 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    
                    {/* Item Details */}
                    <div className="flex gap-4 items-center w-full sm:w-auto min-w-0">
                      <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg border border-brand-gold/10 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-playfair font-bold text-brand-brown hover:text-brand-maroon text-base truncate">
                          {item.isCustomBox ? `Custom Box (${item.weight})` : item.name}
                        </h4>
                        <span className="text-[10px] text-brand-gold font-bold uppercase tracking-wider block">
                          {item.isCustomBox ? "Custom Assortment" : item.category}
                        </span>
                        <span className="text-xs text-brand-brown/55 font-semibold block mt-0.5">
                          Variant: {item.weight} • ₹{item.price} each
                        </span>
                        {item.isCustomBox && (
                          <span className="text-[10px] text-brand-brown/70 block font-light line-clamp-1 mt-0.5">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Adjustment & Pricing */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto mt-4 sm:mt-0 shrink-0">
                      
                      {/* Plus/Minus controller */}
                      <div className="flex items-center border border-brand-gold/25 rounded-full p-1 bg-brand-ivory/15">
                        <button
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          disabled={item.quantity <= 1}
                          className="p-1 rounded-full hover:bg-white hover:text-brand-maroon transition disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 size={14} className={item.quantity === 1 ? "text-brand-brown/40" : ""} />
                        </button>
                        <span className="w-10 text-center text-xs font-bold text-brand-brown">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="p-1 rounded-full hover:bg-white hover:text-brand-maroon transition cursor-pointer"
                        >
                          <span className="text-sm font-black">+</span>
                        </button>
                      </div>

                      {/* Line Price */}
                      <span className="font-sans font-extrabold text-brand-maroon text-lg w-20 text-right">
                        ₹{item.price * item.quantity}
                      </span>

                      {/* Actions */}
                      <div className="flex gap-2.5">
                        <button
                          onClick={() => saveForLater(item.cartItemId)}
                          className="p-2 bg-brand-ivory/10 hover:bg-brand-maroon hover:text-brand-ivory text-brand-brown/50 rounded-full border border-brand-gold/15 transition cursor-pointer"
                          title="Save for Later"
                        >
                          <Heart size={14} />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="p-2 bg-brand-ivory/10 hover:bg-rose-600 hover:text-white text-brand-brown/50 rounded-full border border-brand-gold/15 transition cursor-pointer"
                          title="Remove Item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Right: Pricing Summary & Checkout Panel (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Promo / Coupon Panel */}
            <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
              <h4 className="font-playfair font-bold text-brand-maroon text-lg border-b border-brand-gold/10 pb-1.5 flex items-center gap-2">
                <Ticket size={18} className="text-brand-gold" />
                <span>Apply Promo Coupon</span>
              </h4>
              
              {appliedCoupon ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs flex justify-between items-center font-bold">
                  <span>Applied: {appliedCoupon.id}</span>
                  <button onClick={removeCoupon} className="text-brand-maroon hover:text-brand-gold underline cursor-pointer">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 p-2.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-brand-ivory/10 uppercase"
                    placeholder="Enter Coupon (e.g. WELCOME100)"
                  />
                  <button
                    type="submit"
                    className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-4 py-2.5 rounded-lg text-xs font-bold shadow transition"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="text-xs text-rose-600 font-bold">{couponError}</p>}
            </div>

            {/* Loyalty Point Redemption */}
            {currentUser && loyaltyBalance > 0 && (
              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <h4 className="font-playfair font-bold text-brand-maroon text-lg border-b border-brand-gold/10 pb-1.5 flex items-center gap-2">
                  <Award size={18} className="text-brand-gold animate-pulse" />
                  <span>Loyalty Rewards Balance</span>
                </h4>
                <div className="text-xs space-y-3">
                  <div className="flex justify-between font-semibold text-brand-brown">
                    <span>Available Points:</span>
                    <span className="text-brand-gold font-extrabold">{loyaltyBalance} pts</span>
                  </div>
                  <p className="text-[10px] text-brand-brown/65 font-light leading-relaxed">
                    You can redeem points for cash deductions (1 point = ₹1 discount).
                  </p>
                  
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={usePoints}
                      onChange={(e) => setUsePoints(e.target.checked)}
                      className="accent-brand-maroon"
                    />
                    <span className="font-bold text-brand-maroon">Redeem Loyalty Points</span>
                  </label>

                  {usePoints && (
                    <div className="flex items-center gap-2 pt-1.5">
                      <span className="text-[10px] text-brand-brown/70 shrink-0">Redeem amount:</span>
                      <input
                        type="number"
                        min={0}
                        max={Math.min(loyaltyBalance, subtotal)}
                        value={pointsInput}
                        onChange={handlePointsChange}
                        className="w-20 p-2 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-center font-sans font-bold"
                      />
                      <span className="font-bold text-brand-maroon">pts</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pricing Summary */}
            <div className="bg-brand-card p-6 rounded-2xl border-2 border-brand-gold/25 shadow-lg space-y-4">
              <h4 className="font-playfair font-bold text-brand-maroon text-xl border-b border-brand-gold/10 pb-2">
                Order Summary
              </h4>

              <div className="space-y-2.5 text-xs text-brand-brown">
                <div className="flex justify-between">
                  <span>Cart Subtotal:</span>
                  <span className="font-semibold">₹{subtotal}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span>Deductions Discount:</span>
                    <span>- ₹{discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery Charges:</span>
                  <span className="font-semibold">
                    {deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}
                  </span>
                </div>

                {/* Free shipping progress indicator */}
                {deliveryCharges > 0 && (
                  <div className="bg-brand-ivory/40 p-2.5 rounded-lg border border-brand-gold/15 text-[10px] text-brand-brown/70 font-light leading-relaxed">
                    Add **₹{500 - subtotal}** more worth of sweets to unlock **FREE delivery**!
                  </div>
                )}

                <div className="flex justify-between font-bold text-base text-brand-maroon border-t border-brand-gold/10 pt-3">
                  <span>Grand Total:</span>
                  <span className="font-sans font-black">₹{totalAmount}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-4 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-full font-bold text-sm shadow-xl flex items-center justify-center gap-2 transform active:scale-95 transition-all duration-300 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} className="stroke-[2.5]" />
              </button>
            </div>

          </div>

        </div>
      )}

      {/* ==========================================
          SAVE FOR LATER SHELF SECTION
          ========================================== */}
      {saveLaterItems.length > 0 && (
        <section className="border-t border-brand-gold/20 pt-12 mt-12 w-full">
          <h3 className="font-playfair font-bold text-2xl text-brand-brown border-b border-brand-gold/15 pb-2 mb-6 flex items-center gap-2">
            <Heart size={20} className="text-brand-gold fill-brand-gold" />
            <span>Saved for Later Shelf</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {saveLaterItems.map((item) => (
              <div 
                key={item.cartItemId}
                className="bg-brand-card rounded-2xl border border-brand-gold/10 p-4 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-brand-ivory/10 border border-brand-gold/10">
                    <img src={item.image} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-brand-gold block">{item.category}</span>
                    <h4 className="font-playfair font-bold text-brand-brown text-sm truncate">{item.name}</h4>
                    <span className="text-xs text-brand-brown/60 block font-semibold mt-0.5">
                      Variant: {item.weight} • ₹{item.price}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-brand-gold/10 flex items-center justify-between gap-2.5">
                  <button
                    onClick={() => removeSaveLater(item.cartItemId)}
                    className="p-2 bg-brand-ivory/10 hover:bg-rose-600 hover:text-white text-brand-brown/45 border border-brand-gold/15 rounded-full transition cursor-pointer"
                    title="Delete Item"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => moveToCart(item.cartItemId)}
                    className="flex-1 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory py-2 rounded-full text-xs font-bold shadow flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Move to Cart</span>
                    <ArrowLeftRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default CartPage;
