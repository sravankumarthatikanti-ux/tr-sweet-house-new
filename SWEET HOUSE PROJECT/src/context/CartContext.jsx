import React, { createContext, useContext, useState, useEffect } from 'react';
import { X, Heart, Sparkles } from 'lucide-react';
import { useSettings } from './SettingsContext';
import { dbService } from '../services/db';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

// --- PREMIUM FLOATING TOAST NOTIFICATION ---
const ToastNotification = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-[9999] animate-slide-in flex items-center gap-3 bg-brand-maroon/95 backdrop-blur-md text-brand-ivory px-4 py-3.5 rounded-xl border border-brand-gold shadow-2xl max-w-sm md:max-w-md">
      <div className="w-8 h-8 rounded-full bg-brand-gold/25 flex items-center justify-center border border-brand-gold shrink-0">
        {type === 'wishlist-add' ? (
          <Heart size={16} fill="#D4AF37" className="text-brand-gold" />
        ) : type === 'wishlist-remove' ? (
          <Heart size={16} className="text-brand-gold" />
        ) : (
          <Sparkles size={16} className="text-brand-gold" />
        )}
      </div>
      <div className="flex-1">
        <p className="text-xs font-semibold leading-relaxed pr-2">{message}</p>
      </div>
      <button onClick={onClose} className="text-brand-ivory/60 hover:text-brand-ivory transition shrink-0 p-1">
        <X size={14} className="stroke-[2.5]" />
      </button>
    </div>
  );
};

export const CartProvider = ({ children }) => {
  const { settings } = useSettings();
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem("trsh_cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  const clearToast = () => setToast(null);
  const [saveLaterItems, setSaveLaterItems] = useState(() => {
    const saved = localStorage.getItem("trsh_save_later");
    return saved ? JSON.parse(saved) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [pointsRedeemed, setPointsRedeemed] = useState(0);
  const [couponError, setCouponError] = useState("");

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem("trsh_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem("trsh_save_later", JSON.stringify(saveLaterItems));
  }, [saveLaterItems]);

  // --- CART OPERATIONS ---
  const addToCart = (product, weight, price, quantity = 1, isCustomBox = false, boxDetails = null) => {
    setCartItems((prev) => {
      // Unique key combines product ID and weight variant
      const cartItemId = isCustomBox 
        ? `custom-box-${weight}-${Date.now()}` 
        : `${product.id}-${weight}`;
      
      const existingIdx = prev.findIndex((item) => item.cartItemId === cartItemId);
      
      if (existingIdx !== -1 && !isCustomBox) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        const newItem = {
          cartItemId,
          productId: product.id || "custom-box",
          name: product.name,
          category: product.category || "Custom Box",
          weight,
          price,
          quantity,
          image: product.image || "https://images.unsplash.com/photo-1601356616077-695728ecf769?auto=format&fit=crop&q=80&w=300",
          isCustomBox,
          boxDetails
        };
        return [...prev, newItem];
      }
    });
  };

  const removeFromCart = (cartItemId) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId, amount) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId === cartItemId) {
          const newQty = item.quantity + amount;
          return { ...item, quantity: Math.max(1, newQty) };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    setPointsRedeemed(0);
  };

  // --- SAVE FOR LATER ---
  const saveForLater = (cartItemId) => {
    const itemToSave = cartItems.find((item) => item.cartItemId === cartItemId);
    if (itemToSave) {
      removeFromCart(cartItemId);
      setSaveLaterItems((prev) => [...prev, itemToSave]);
    }
  };

  const moveToCart = (saveLaterItemId) => {
    const itemToMove = saveLaterItems.find((item) => item.cartItemId === saveLaterItemId);
    if (itemToMove) {
      setSaveLaterItems((prev) => prev.filter((item) => item.cartItemId !== saveLaterItemId));
      setCartItems((prev) => [...prev, itemToMove]);
    }
  };

  const removeSaveLater = (saveLaterItemId) => {
    setSaveLaterItems((prev) => prev.filter((item) => item.cartItemId !== saveLaterItemId));
  };

  // --- COUPON VALIDATION ---
  const applyCoupon = async (code) => {
    setCouponError("");
    if (!code) {
      setAppliedCoupon(null);
      return;
    }

    try {
      const coupons = await dbService.getCoupons();
      const match = coupons.find(c => c.id.toUpperCase() === code.toUpperCase());
      
      if (!match) {
        setCouponError("Invalid coupon code.");
        setAppliedCoupon(null);
        return false;
      }

      if (!match.isActive) {
        setCouponError("This coupon is currently inactive.");
        setAppliedCoupon(null);
        return false;
      }

      const orderSubtotal = calculateSubtotal();
      if (orderSubtotal < match.minOrderAmount) {
        setCouponError(`Minimum purchase of ₹${match.minOrderAmount} required for this coupon.`);
        setAppliedCoupon(null);
        return false;
      }

      // Check expiry date
      const expiry = new Date(match.expiryDate);
      if (expiry < new Date()) {
        setCouponError("This coupon has expired.");
        setAppliedCoupon(null);
        return false;
      }

      setAppliedCoupon(match);
      return true;
    } catch (e) {
      setCouponError("Error validating coupon.");
      console.error(e);
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
  };

  // --- LOYALTY POINTS REDEMPTION ---
  const redeemPoints = (points, maxAvailable) => {
    const subtotal = calculateSubtotal();
    const pointsToUse = Math.min(points, maxAvailable, subtotal);
    setPointsRedeemed(Math.max(0, pointsToUse));
  };

  // --- CALCULATION LOGIC ---
  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    let discount = 0;

    // 1. Coupon Discount
    if (appliedCoupon) {
      if (appliedCoupon.discountType === "percentage") {
        discount += (subtotal * appliedCoupon.discountValue) / 100;
      } else if (appliedCoupon.discountType === "fixed") {
        discount += appliedCoupon.discountValue;
      }
    }

    // 2. Loyalty Points Discount (1 point = ₹1)
    discount += pointsRedeemed;

    // 3. Festival Discount (Dynamic)
    if (settings?.festivalDiscountEnabled && settings?.festivalDiscountPercent) {
      discount += (subtotal * settings.festivalDiscountPercent) / 100;
    }

    // Cap discount at subtotal
    return Math.min(subtotal, discount);
  };

  const calculateDelivery = () => {
    const subtotal = calculateSubtotal();
    if (cartItems.length === 0) return 0;
    
    const threshold = settings?.freeDeliveryThreshold ?? 500;
    const charge = settings?.deliveryCharges ?? 50;

    return subtotal >= threshold ? 0 : charge;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    const delivery = calculateDelivery();
    return Math.max(0, subtotal - discount + delivery);
  };

  const value = {
    cartItems,
    saveLaterItems,
    appliedCoupon,
    pointsRedeemed,
    couponError,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    saveForLater,
    moveToCart,
    removeSaveLater,
    applyCoupon,
    removeCoupon,
    redeemPoints,
    subtotal: calculateSubtotal(),
    discountAmount: calculateDiscount(),
    deliveryCharges: calculateDelivery(),
    totalAmount: calculateTotal(),
    toast,
    showToast,
    clearToast
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast && (
        <ToastNotification 
          message={toast.message} 
          type={toast.type} 
          onClose={clearToast} 
        />
      )}
    </CartContext.Provider>
  );
};
