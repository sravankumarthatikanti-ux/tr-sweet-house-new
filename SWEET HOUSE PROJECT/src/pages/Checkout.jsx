import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, MapPin, Phone, Clock, Gift, 
  CreditCard, ShieldCheck, Ticket, AlertCircle, ArrowLeft 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../services/db';
import { sendOrderStatusEmail } from '../services/email';

export const Checkout = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { 
    cartItems, appliedCoupon, pointsRedeemed, subtotal, 
    discountAmount, deliveryCharges, totalAmount, clearCart 
  } = useCart();

  // Redirect if cart is empty on mount
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Form States
  const [deliveryDetails, setDeliveryDetails] = useState({
    address: currentUser?.address || '',
    phone: currentUser?.phoneNumber || '',
    deliverySlot: 'Morning (9:00 AM - 12:00 PM)',
  });

  const [isGift, setIsGift] = useState(false);
  const [giftDetails, setGiftDetails] = useState({
    recipientName: '',
    recipientAddress: '',
    customMessage: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD or Razorpay
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const slots = [
    "Morning (9:00 AM - 12:00 PM)",
    "Afternoon (12:00 PM - 3:00 PM)",
    "Evening (3:00 PM - 6:00 PM)",
    "Night (6:00 PM - 9:00 PM)"
  ];

  // --- SUBMIT COD ORDER ---
  const handlePlaceOrderCOD = async () => {
    setLoading(true);
    try {
      const orderData = {
        userId: currentUser.uid,
        customerDetails: {
          name: currentUser.displayName || currentUser.email.split('@')[0],
          email: currentUser.email,
          phone: deliveryDetails.phone,
          address: deliveryDetails.address,
        },
        items: cartItems.map(item => ({
          productId: item.productId,
          name: item.name,
          weight: item.weight,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          isCustomBox: item.isCustomBox || false,
          boxDetails: item.boxDetails || null
        })),
        isGift,
        giftDetails: isGift ? giftDetails : null,
        couponApplied: appliedCoupon ? appliedCoupon.id : "",
        pointsRedeemed,
        discountAmount,
        deliveryCharges,
        subtotal,
        totalAmount,
        paymentMethod: "COD",
        paymentStatus: "Pending",
        paymentId: "",
        deliverySlot: deliveryDetails.deliverySlot
      };

      const createdOrder = await dbService.createOrder(orderData);
      
      // Dispatch email notification in background
      sendOrderStatusEmail(createdOrder, "Order Placed");

      // Clear e-commerce cart & navigate to tracking
      clearCart();
      navigate(`/track/${createdOrder.id}`);
    } catch (err) {
      console.error(err);
      setError("Failed to record order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // --- SUBMIT RAZORPAY ONLINE ORDER ---
  const handlePlaceOrderRazorpay = () => {
    setError('');
    
    // 1. Verify Razorpay script is loaded
    if (!window.Razorpay) {
      setError("Razorpay payment gateway script failed to load. Try Cash on Delivery or check internet connection.");
      return;
    }

    setLoading(true);

    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_dummy_key_12345";
    
    const options = {
      key: rzpKey,
      amount: totalAmount * 100, // Amount in paise
      currency: "INR",
      name: "TR Sweet House",
      description: "Royal Confections Sweet Pack",
      image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&q=80&w=100", // Logo
      handler: async function (response) {
        // Successful payment callback
        try {
          const orderData = {
            userId: currentUser.uid,
            customerDetails: {
              name: currentUser.displayName || currentUser.email.split('@')[0],
              email: currentUser.email,
              phone: deliveryDetails.phone,
              address: deliveryDetails.address,
            },
            items: cartItems.map(item => ({
              productId: item.productId,
              name: item.name,
              weight: item.weight,
              price: item.price,
              quantity: item.quantity,
              image: item.image,
              isCustomBox: item.isCustomBox || false,
              boxDetails: item.boxDetails || null
            })),
            isGift,
            giftDetails: isGift ? giftDetails : null,
            couponApplied: appliedCoupon ? appliedCoupon.id : "",
            pointsRedeemed,
            discountAmount,
            deliveryCharges,
            subtotal,
            totalAmount,
            paymentMethod: "Razorpay",
            paymentStatus: "Paid",
            paymentId: response.razorpay_payment_id,
            deliverySlot: deliveryDetails.deliverySlot
          };

          const createdOrder = await dbService.createOrder(orderData);
          
          // Send status email
          sendOrderStatusEmail(createdOrder, "Order Placed");

          clearCart();
          navigate(`/track/${createdOrder.id}`);
        } catch (err) {
          console.error("Order completion error after online payment:", err);
          setError("Online payment succeeded, but we failed to record the transaction in our database. Please contact +91 98765 43210 with Payment ID: " + response.razorpay_payment_id);
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: currentUser?.displayName || "",
        email: currentUser?.email || "",
        contact: deliveryDetails.phone || ""
      },
      theme: {
        color: "#7B1113" // Brand Royal Maroon
      },
      modal: {
        ondismiss: function () {
          setLoading(false);
          setError("Online checkout closed by user. Payment cancelled.");
        }
      }
    };

    try {
      const rzpInstance = new window.Razorpay(options);
      rzpInstance.open();
    } catch (e) {
      console.error("Razorpay instance initialization failed:", e);
      setLoading(false);
      
      // In local development fallback (if dummy keys don't initialize on checkout)
      // We can offer a simulation bypass for testing convenience
      if (rzpKey.includes("dummy") || rzpKey.includes("test")) {
        const simulateBypass = window.confirm(
          "[DEVELOPMENT BYPASS] Razorpay failed to open (likely due to sandbox dummy key). Would you like to simulate a successful Razorpay transaction callback for testing?"
        );
        if (simulateBypass) {
          setLoading(true);
          setTimeout(() => {
            options.handler({ razorpay_payment_id: "pay_simulated_" + Math.random().toString(36).substr(2, 9) });
          }, 1000);
        }
      } else {
        setError("Payment gateway initialization failed. Please try Cash on Delivery.");
      }
    }
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!deliveryDetails.address || !deliveryDetails.phone) {
      setError("Please fill in all required delivery fields.");
      return;
    }

    if (isGift && (!giftDetails.recipientName || !giftDetails.recipientAddress)) {
      setError("Please fill in the recipient's name and address for the gift order.");
      return;
    }

    if (paymentMethod === 'COD') {
      handlePlaceOrderCOD();
    } else {
      handlePlaceOrderRazorpay();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Back Button */}
      <Link 
        to="/cart"
        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-maroon hover:text-brand-gold transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        <span>Back to Cart</span>
      </Link>

      {/* Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Final Step</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Checkout & Billing
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Verify your delivery address, select a convenient slot, and choose your payment method.
        </p>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Columns: Delivery & Payment Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Delivery Details Card */}
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/10 pb-2 flex items-center gap-2">
              <MapPin size={18} className="text-brand-gold" />
              <span>Delivery Information</span>
            </h3>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              {/* Contact Phone */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase text-brand-brown/70">Contact Number *</label>
                <input
                  type="tel"
                  required
                  value={deliveryDetails.phone}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, phone: e.target.value })}
                  className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10"
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              {/* Delivery Address */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase text-brand-brown/70">Delivery Address *</label>
                <textarea
                  rows={3}
                  required
                  value={deliveryDetails.address}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, address: e.target.value })}
                  className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10 resize-none"
                  placeholder="Street name, landmark, building number, city, pincode..."
                />
              </div>

              {/* Delivery Slot */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase text-brand-brown/70 flex items-center gap-1">
                  <Clock size={12} />
                  <span>Delivery Time Slot *</span>
                </label>
                <select
                  value={deliveryDetails.deliverySlot}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, deliverySlot: e.target.value })}
                  className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white cursor-pointer"
                >
                  {slots.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Gift Options Module */}
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isGift}
                onChange={(e) => setIsGift(e.target.checked)}
                className="accent-brand-maroon w-4.5 h-4.5"
              />
              <span className="font-playfair font-bold text-lg text-brand-maroon flex items-center gap-1.5">
                <Gift size={18} className="text-brand-gold" />
                <span>Send this order as a GIFT 💝</span>
              </span>
            </label>

            {isGift && (
              <div className="space-y-4 border-t border-brand-gold/10 pt-4 animate-fade-in">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    value={giftDetails.recipientName}
                    onChange={(e) => setGiftDetails({ ...giftDetails, recipientName: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10"
                    placeholder="Enter recipient's name"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Recipient Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={giftDetails.recipientAddress}
                    onChange={(e) => setGiftDetails({ ...giftDetails, recipientAddress: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10 resize-none"
                    placeholder="Recipient's door number, street, city..."
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Custom Greeting Message</label>
                  <textarea
                    rows={2}
                    value={giftDetails.customMessage}
                    onChange={(e) => setGiftDetails({ ...giftDetails, customMessage: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10 resize-none"
                    placeholder="e.g. Wishing you and your family a very happy and sweet Diwali! With love, Aravind."
                  />
                </div>
              </div>
            )}
          </div>

          {/* Payment Options Card */}
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/10 pb-2 flex items-center gap-2">
              <CreditCard size={18} className="text-brand-gold" />
              <span>Select Payment Method</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* COD option */}
              <label 
                className={`p-4 rounded-xl border flex gap-3 items-center cursor-pointer transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-brand-maroon bg-brand-maroon/5 font-bold shadow-sm'
                    : 'border-brand-gold/20 hover:border-brand-gold bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="accent-brand-maroon w-4.5 h-4.5"
                />
                <div className="flex flex-col">
                  <span className="text-sm text-brand-brown">Cash On Delivery</span>
                  <span className="text-[10px] text-brand-brown/55 font-normal">Pay cash/UPI at delivery</span>
                </div>
              </label>

              {/* Razorpay option */}
              <label 
                className={`p-4 rounded-xl border flex gap-3 items-center cursor-pointer transition-all ${
                  paymentMethod === 'Razorpay'
                    ? 'border-brand-maroon bg-brand-maroon/5 font-bold shadow-sm'
                    : 'border-brand-gold/20 hover:border-brand-gold bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="Razorpay"
                  checked={paymentMethod === 'Razorpay'}
                  onChange={() => setPaymentMethod('Razorpay')}
                  className="accent-brand-maroon w-4.5 h-4.5"
                />
                <div className="flex flex-col">
                  <span className="text-sm text-brand-brown">Online Payment (Razorpay)</span>
                  <span className="text-[10px] text-brand-brown/55 font-normal">Cards, Netbanking, UPI, Wallets</span>
                </div>
              </label>

            </div>
          </div>

        </div>

        {/* Right Columns: Invoice/Summary Columns (5 cols) */}
        <div className="lg:col-span-5 bg-brand-card p-6 md:p-8 rounded-3xl border-2 border-brand-gold/25 shadow-lg space-y-6 sticky top-24">
          <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/15 pb-2">
            Order Verification
          </h3>

          {/* Cart Itemizations */}
          <ul className="divide-y divide-brand-gold/10 max-h-[180px] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <li key={item.cartItemId} className="py-2.5 flex items-center justify-between text-xs text-brand-brown">
                <div className="flex items-center gap-2 min-w-0">
                  <img src={item.image} className="w-8 h-8 object-cover rounded border border-brand-gold/10 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold block truncate">{item.name}</span>
                    <span className="text-[9px] text-brand-brown/50">{item.weight} x {item.quantity}</span>
                  </div>
                </div>
                <span className="font-sans font-bold text-brand-maroon shrink-0">
                  ₹{item.price * item.quantity}
                </span>
              </li>
            ))}
          </ul>

          {/* Totals Summary */}
          <div className="bg-brand-ivory/25 p-4 rounded-2xl border border-brand-gold/15 space-y-2.5 text-xs text-brand-brown">
            <div className="flex justify-between">
              <span>Items Subtotal:</span>
              <span className="font-semibold">₹{subtotal}</span>
            </div>
            
            {discountAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Deductions:</span>
                <span>- ₹{discountAmount}</span>
              </div>
            )}
            
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span className="font-semibold">
                {deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}
              </span>
            </div>
            
            <div className="flex justify-between font-bold text-sm text-brand-maroon border-t border-brand-gold/10 pt-2.5">
              <span>Grand Total:</span>
              <span>₹{totalAmount}</span>
            </div>
          </div>

          <div className="text-[10px] text-brand-brown/60 leading-relaxed font-light flex gap-2 pt-1">
            <ShieldCheck size={16} className="text-brand-gold shrink-0 mt-0.5" />
            <p>
              Your security is important. All online transactions are handled over secured 256-bit encrypted channels via Razorpay.
            </p>
          </div>

          {/* Confirm & Place Order CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-full font-bold text-sm shadow-xl flex items-center justify-center gap-2 transform active:scale-95 transition-all duration-300 cursor-pointer"
          >
            {loading ? (
              <span>Processing Transaction...</span>
            ) : (
              <>
                <ShoppingBag size={18} />
                <span>Place Order • ₹{totalAmount}</span>
              </>
            )}
          </button>

        </div>

      </form>
    </div>
  );
};

export default Checkout;
