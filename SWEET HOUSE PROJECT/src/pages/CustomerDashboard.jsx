import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, ShoppingBag, Award, Heart, ShieldCheck, 
  MapPin, Phone, RefreshCw, Eye, Sparkles, Copy, Check 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { dbService } from '../services/db';
import Loader from '../components/shared/Loader';

export const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, updateProfile } = useAuth();
  const { addToCart, showToast } = useCart();

  // Component States
  const [activeTab, setActiveTab] = useState('orders'); // orders, profile, loyalty, wishlist
  const [orders, setOrders] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loyaltyData, setLoyaltyData] = useState({ pointsBalance: 0, history: [] });
  const [loading, setLoading] = useState(true);

  // Profile Form States
  const [profileForm, setProfileForm] = useState({
    displayName: currentUser?.displayName || '',
    phoneNumber: currentUser?.phoneNumber || '',
    address: currentUser?.address || ''
  });
  const [profileMessage, setProfileMessage] = useState({ text: '', type: '' });

  // Referral UI State
  const [copied, setCopied] = useState(false);

  // Load Dashboard Data
  const loadDashboardData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      // 1. Fetch Orders
      const orderList = await dbService.getOrdersByUserId(currentUser.uid);
      orderList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(orderList);

      // 2. Fetch Wishlist Sweets
      const wishIds = await dbService.getWishlist(currentUser.uid);
      const allSweets = await dbService.getProducts();
      const wishes = allSweets.filter(s => wishIds.includes(s.id));
      setWishlistProducts(wishes);

      // 3. Fetch Loyalty Points
      const pts = await dbService.getLoyaltyPoints(currentUser.uid);
      setLoyaltyData(pts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser]);

  // --- PROFILE UPDATE HANDLER ---
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage({ text: '', type: '' });

    if (!profileForm.displayName || !profileForm.phoneNumber || !profileForm.address) {
      setProfileMessage({ text: "Please fill in all profile fields.", type: "error" });
      return;
    }

    try {
      await updateProfile({
        displayName: profileForm.displayName,
        phoneNumber: profileForm.phoneNumber,
        address: profileForm.address
      });
      setProfileMessage({ text: "Profile updated successfully!", type: "success" });
    } catch (err) {
      console.error(err);
      setProfileMessage({ text: "Failed to update profile.", type: "error" });
    }
  };

  // --- WISHLIST ACTION HANDLERS ---
  const handleRemoveWishlist = async (productId) => {
    try {
      await dbService.toggleWishlist(currentUser.uid, productId);
      // Filter out locally
      setWishlistProducts(prev => prev.filter(p => p.id !== productId));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMoveWishToCart = (product) => {
    // Default add the 250g variant (smallest size)
    const smallestVariant = product.variants[0];
    addToCart(product, smallestVariant.weight, smallestVariant.price, 1);
    showToast(`Moved ${product.name} (250g) to your bag!`, 'success');
  };

  // --- REPEAT ORDER HANDLER ---
  const handleRepeatOrder = (order) => {
    order.items.forEach(item => {
      // Re-add items to the cart
      addToCart(
        { id: item.productId, name: item.name, image: item.image },
        item.weight,
        item.price,
        item.quantity,
        item.isCustomBox || false,
        item.boxDetails || null
      );
    });
    showToast(`All ${order.items.length} items from Order #${order.id} have been copied to your bag!`, 'success');
    navigate('/cart');
  };

  // --- COPY REFERRAL CODE ---
  const handleCopyReferral = () => {
    if (!currentUser?.referralCode) return;
    navigator.clipboard.writeText(currentUser.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading) return <Loader fullPage size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      
      {/* Welcome Banner */}
      <div className="bg-brand-maroon text-brand-ivory p-6 md:p-8 rounded-2xl border border-brand-gold/35 relative overflow-hidden shadow-md mb-8">
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Customer Portal</span>
            <h1 className="text-2xl md:text-3xl font-playfair font-bold text-brand-ivory mt-0.5">
              Welcome back, {currentUser?.displayName || 'Sweet Connoisseur'}!
            </h1>
            <p className="text-xs text-brand-ivory/70 mt-1">Manage your sweet bookings, loyalty ledger, and account profile.</p>
          </div>
          <div className="bg-brand-gold/15 border border-brand-gold/30 rounded-xl p-3 flex items-center gap-3">
            <Award className="text-brand-gold" size={24} />
            <div className="flex flex-col">
              <span className="text-[9px] uppercase tracking-wider text-brand-ivory/60">Loyalty Balance</span>
              <span className="text-sm font-extrabold text-brand-gold">{loyaltyData.pointsBalance} reward points</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Sidebar Navigation & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-1">
        
        {/* Sidebar Navigation (3 cols) */}
        <aside className="lg:col-span-3 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-0 border-b lg:border-b-0 border-brand-gold/15">
          {[
            { id: 'orders', label: 'My Orders', icon: <ShoppingBag size={16} /> },
            { id: 'loyalty', label: 'Loyalty & Referrals', icon: <Award size={16} /> },
            { id: 'wishlist', label: 'My Wishlist', icon: <Heart size={16} /> },
            { id: 'profile', label: 'Profile Details', icon: <User size={16} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-brand-maroon text-brand-ivory font-bold shadow'
                  : 'text-brand-brown hover:bg-brand-ivory/30 bg-white/50 border border-brand-gold/10'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Content Box (9 cols) */}
        <main className="lg:col-span-9 bg-brand-card p-6 md:p-8 rounded-2xl border border-brand-gold/15 shadow-sm min-h-[400px]">
          
          {/* ==========================================
              TAB 1: MY ORDERS
              ========================================== */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/10 pb-2">
                Order History & Status
              </h3>

              {orders.length === 0 ? (
                <div className="py-16 text-center bg-brand-ivory/10 rounded-2xl border border-dashed border-brand-gold/30 flex flex-col items-center justify-center gap-3">
                  <ShoppingBag className="text-brand-gold/50" size={32} />
                  <p className="text-sm text-brand-brown/65 font-light">
                    You haven't placed any sweet orders yet. Let's make your day sweeter!
                  </p>
                  <Link to="/products" className="mt-2 bg-brand-maroon text-brand-ivory px-6 py-2 rounded-full text-xs font-bold">
                    Browse Sweet Catalog
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div 
                      key={order.id}
                      className="border border-brand-gold/15 rounded-xl p-4 sm:p-6 bg-white shadow-sm space-y-4"
                    >
                      {/* Top metadata */}
                      <div className="flex justify-between items-start flex-wrap gap-3 border-b border-brand-gold/10 pb-3">
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-brand-gold">Order ID</span>
                          <h4 className="font-sans font-extrabold text-brand-brown text-base">{order.id}</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-semibold text-brand-gold">Placed On</span>
                          <span className="block text-xs font-medium text-brand-brown/70">
                            {new Date(order.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {/* Status Badge */}
                          <span className={`px-3 py-0.5 rounded-full text-[10px] font-bold border ${
                            order.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : order.status === 'Cancelled'
                                ? 'bg-rose-100 text-rose-800 border-rose-200'
                                : 'bg-brand-gold/15 text-brand-maroon border-brand-gold/25'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>

                      {/* Items previews list */}
                      <div className="flex justify-between items-center gap-4 flex-wrap">
                        <div className="text-xs text-brand-brown/75 font-light space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex gap-1">
                              <span className="font-semibold">{item.name} ({item.weight})</span>
                              <span>x {item.quantity}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-semibold text-brand-brown/50 block">Amount Paid</span>
                          <span className="font-sans font-black text-brand-maroon text-lg">₹{order.totalAmount}</span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="border-t border-brand-gold/10 pt-3 flex justify-end gap-3 flex-wrap">
                        <Link
                          to={`/track/${order.id}`}
                          className="px-4 py-2 border border-brand-gold/30 hover:border-brand-gold rounded-full text-xs font-bold text-brand-brown hover:text-brand-maroon bg-white shadow-sm flex items-center gap-1 cursor-pointer"
                        >
                          <Eye size={12} />
                          <span>Track Live & QR</span>
                        </Link>
                        
                        <button
                          onClick={() => handleRepeatOrder(order)}
                          className="px-4 py-2 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-full text-xs font-bold shadow flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw size={12} />
                          <span>Repeat Order</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 2: LOYALTY & REFERRALS
              ========================================== */}
          {activeTab === 'loyalty' && (
            <div className="space-y-8">
              {/* Loyalty summary card */}
              <div className="space-y-4">
                <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/10 pb-2">
                  Loyalty Points Rewards
                </h3>
                <p className="text-sm text-brand-brown/80 font-light leading-relaxed">
                  Earn points on every order you place! (1 point for every ₹10 spent). Accumulated points can be redeemed during checkout for direct discounts: **1 Loyalty Point = ₹1 Cash Discount**.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-brand-ivory/15 rounded-xl border border-brand-gold/15 text-center">
                    <span className="block text-xs font-bold uppercase text-brand-gold">Current Points Balance</span>
                    <span className="font-sans font-black text-4xl text-brand-maroon block mt-1">{loyaltyData.pointsBalance}</span>
                    <span className="text-[10px] text-brand-brown/55 font-semibold mt-2 block">Value: ₹{loyaltyData.pointsBalance} Cash Discount</span>
                  </div>
                  
                  {/* Referral Code card */}
                  <div className="p-5 bg-brand-maroon text-brand-ivory rounded-xl border border-brand-gold/25 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:12px_12px]"></div>
                    <div className="relative z-10">
                      <span className="block text-[10px] font-bold uppercase text-brand-gold">My Referral Code</span>
                      <div className="flex items-center gap-2.5 mt-1">
                        <span className="font-sans font-extrabold text-2xl text-brand-gold tracking-wider">
                          {currentUser?.referralCode || 'TRSH1024'}
                        </span>
                        <button
                          onClick={handleCopyReferral}
                          className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-brand-gold transition cursor-pointer"
                          title="Copy Code"
                        >
                          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>
                    <span className="text-[9px] text-brand-ivory/70 leading-relaxed block mt-2 relative z-10 font-light">
                      Share with friends! When they place their first order, both of you earn **100 reward points (₹100)**!
                    </span>
                  </div>
                </div>
              </div>

              {/* Loyalty Ledger History */}
              <div className="space-y-4">
                <h4 className="font-playfair font-bold text-xl text-brand-brown border-b border-brand-gold/10 pb-1.5">
                  Points Ledger Ledger
                </h4>
                {loyaltyData.history && loyaltyData.history.length === 0 ? (
                  <p className="text-xs text-brand-brown/55 font-light italic">No points transactions recorded yet.</p>
                ) : (
                  <div className="border border-brand-gold/15 rounded-xl overflow-hidden bg-white">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-brand-ivory/30 border-b border-brand-gold/15 font-bold text-brand-maroon">
                          <th className="p-3">Date</th>
                          <th className="p-3">Order ID</th>
                          <th className="p-3">Action</th>
                          <th className="p-3 text-right">Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-gold/10 text-brand-brown/85">
                        {loyaltyData.history?.map((hist, idx) => (
                          <tr key={idx} className="hover:bg-brand-ivory/10">
                            <td className="p-3">{new Date(hist.date).toLocaleDateString('en-IN')}</td>
                            <td className="p-3">{hist.orderId || 'N/A'}</td>
                            <td className="p-3 font-medium capitalize">{hist.type}</td>
                            <td className={`p-3 text-right font-bold ${
                              hist.type === 'earned' ? 'text-emerald-700' : 'text-rose-600'
                            }`}>
                              {hist.type === 'earned' ? '+' : '-'}{hist.points}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ==========================================
              TAB 3: MY WISHLIST
              ========================================== */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/10 pb-2">
                Saved Sweets Cabinet
              </h3>

              {wishlistProducts.length === 0 ? (
                <div className="py-16 text-center bg-brand-ivory/10 rounded-2xl border border-dashed border-brand-gold/30 flex flex-col items-center justify-center gap-3">
                  <Heart className="text-brand-gold/50" size={32} />
                  <p className="text-sm text-brand-brown/65 font-light">
                    Your saved shelf is empty. Save items while browsing products to see them here!
                  </p>
                  <Link to="/products" className="mt-2 bg-brand-maroon text-brand-ivory px-6 py-2 rounded-full text-xs font-bold">
                    Browse Sweet Catalog
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {wishlistProducts.map((product) => (
                    <div 
                      key={product.id}
                      className="border border-brand-gold/15 rounded-xl p-4 bg-white shadow-sm flex gap-4 items-center justify-between"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={product.image} className="w-12 h-12 object-cover rounded-lg border" />
                        <div className="min-w-0">
                          <h4 className="font-playfair font-bold text-brand-brown text-sm truncate">{product.name}</h4>
                          <span className="text-[9px] text-brand-gold font-bold uppercase tracking-wider block">{product.category}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleRemoveWishlist(product.id)}
                          className="p-2 border border-brand-gold/20 hover:border-rose-300 text-brand-brown/40 hover:text-rose-600 rounded-full transition cursor-pointer"
                          title="Delete Wish"
                        >
                          <Trash2 size={12} />
                        </button>
                        
                        <button
                          onClick={() => handleMoveWishToCart(product)}
                          className="px-3 py-1.5 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-full text-[10px] font-bold shadow transition cursor-pointer"
                        >
                          Move to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 4: PROFILE DETAILS
              ========================================== */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/10 pb-2">
                Update Account Information
              </h3>

              {profileMessage.text && (
                <div className={`p-3 rounded-lg text-xs font-bold flex items-center gap-2 ${
                  profileMessage.type === 'success' 
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border border-rose-200 text-rose-800'
                }`}>
                  <ShieldCheck size={14} />
                  <span>{profileMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4 md:space-y-6 max-w-xl">
                {/* Email (Read Only) */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/65">Email Address (Locked)</label>
                  <input
                    type="email"
                    disabled
                    value={currentUser?.email}
                    className="p-3 rounded-lg border border-brand-gold/15 text-sm bg-brand-ivory/20 text-brand-brown/50 outline-none cursor-not-allowed"
                  />
                </div>

                {/* Display Name */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.displayName}
                    onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10"
                    placeholder="Enter your full name"
                  />
                </div>

                {/* Phone Number */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={profileForm.phoneNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10"
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>

                {/* Shipping Address */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Default Shipping Address *</label>
                  <textarea
                    rows={3}
                    required
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-brand-ivory/10 resize-none"
                    placeholder="Provide detailed door number, street, city and pincode..."
                  />
                </div>

                <button
                  type="submit"
                  className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-8 py-3 rounded-full font-bold text-xs shadow-md hover:scale-102 transform active:scale-98 transition cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </form>
            </div>
          )}

        </main>

      </div>
    </div>
  );
};

export default CustomerDashboard;
