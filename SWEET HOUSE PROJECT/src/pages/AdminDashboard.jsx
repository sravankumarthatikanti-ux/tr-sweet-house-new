import React, { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, Link } from 'react-router-dom';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  LayoutDashboard, Package, ShoppingBag, Award, 
  Settings, Plus, Edit, Trash2, Check, X, AlertTriangle, 
  FileText, PlusCircle, ArrowLeft, Image, DollarSign, Users,
  Sparkles, Download, Search, Filter, Calendar, MapPin, Clock, 
  Phone, ExternalLink, MessageSquare, Mail, Briefcase, Eye
} from 'lucide-react';
import { dbService, INITIAL_SWEETS } from '../services/db';
import Loader from '../components/shared/Loader';
import { generateQuotationPDF } from '../services/invoice';
import { sendOrderStatusEmail } from '../services/email';

export const AdminDashboard = () => {
  const navigate = useNavigate();

  // Navigation
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, products, orders, customers, coupons, settings
  const [orderSubTab, setOrderSubTab] = useState('standard'); // standard, catering

  // Database States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bulkOrders, setBulkOrders] = useState([]);
  const [bulkSearch, setBulkSearch] = useState('');
  const [bulkFilter, setBulkFilter] = useState('All');
  const [editingNotesId, setEditingNotesId] = useState(null);
  const [adminNotesText, setAdminNotesText] = useState('');
  const [selectedRequestImage, setSelectedRequestImage] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null for new
  const [productForm, setProductForm] = useState({
    id: '', name: '', category: 'Laddu', description: '', ingredients: '', image: '',
    featured: false, bestSeller: false, festivalSpecial: false,
    variants: [
      { weight: '250g', price: '', stock: '' },
      { weight: '500g', price: '', stock: '' },
      { weight: '1kg', price: '', stock: '' },
      { weight: '2kg', price: '', stock: '' }
    ]
  });

  // Quotation Builder States (Bulk Orders)
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [activeBulkRequest, setActiveBulkRequest] = useState(null);
  const [quoteItems, setQuoteItems] = useState([{ name: '', weight: '1kg', price: '', quantity: '' }]);
  const [quoteLogistics, setQuoteLogistics] = useState('0');
  const [quoteExpiry, setQuoteExpiry] = useState('');

  // Coupon Form States
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [couponForm, setCouponForm] = useState({
    id: '', discountType: 'percentage', discountValue: '', minOrderAmount: '', isActive: true, expiryDate: ''
  });

  // Shop Settings States
  const [settingsForm, setSettingsForm] = useState({
    shopName: '', phoneNumber: '', whatsAppNumber: '', address: '', openingHours: '',
    deliveryCharges: '', freeDeliveryThreshold: '', homepageBanners: [],
    googleMapsLocation: '', aboutSection: '', offers: '',
    festivalDiscountEnabled: false, festivalDiscountPercent: '10', festivalDiscountText: ''
  });
  const [newBannerUrl, setNewBannerUrl] = useState('');

  // Load all admin datasets
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const p = await dbService.getProducts();
      setProducts(p);

      const o = await dbService.getOrders();
      o.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(o);

      const b = await dbService.getBulkOrders();
      b.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBulkOrders(b);

      const c = await dbService.getCoupons();
      setCoupons(c);

      const u = await dbService.getUsers();
      setCustomers(u);

      const s = await dbService.getSettings();
      setSettings(s);
      setSettingsForm({
        shopName: s.shopName || '',
        phoneNumber: s.phoneNumber || '',
        whatsAppNumber: s.whatsAppNumber || '',
        address: s.address || '',
        openingHours: s.openingHours || '',
        deliveryCharges: s.deliveryCharges.toString(),
        freeDeliveryThreshold: s.freeDeliveryThreshold.toString(),
        homepageBanners: s.homepageBanners || [],
        googleMapsLocation: s.googleMapsLocation || '',
        aboutSection: s.aboutSection || '',
        offers: s.offers || '',
        festivalDiscountEnabled: s.festivalDiscountEnabled || false,
        festivalDiscountPercent: s.festivalDiscountPercent?.toString() || '10',
        festivalDiscountText: s.festivalDiscountText || ''
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // --- ANALYTICS CALCULATIONS ---
  const calculateMetrics = () => {
    const totalOrders = orders.length;
    const totalSales = orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.totalAmount, 0);
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlySales = orders
      .filter(o => o.status !== 'Cancelled' && new Date(o.createdAt) >= startOfMonth)
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dailySales = orders
      .filter(o => o.status !== 'Cancelled' && new Date(o.createdAt) >= todayStart)
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const pendingOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
    const completedOrders = orders.filter(o => o.status === 'Delivered').length;
    
    // Check low stock products (any variant stock < 10)
    const lowStockItems = products.filter(p => p.variants.some(v => v.stock < 10)).length;

    return { totalOrders, totalSales, monthlySales, dailySales, pendingOrders, completedOrders, lowStockItems };
  };

  const metrics = calculateMetrics();

  // --- RECHARTS GRAPH DATA COMPILING ---
  const getMonthlySalesChartData = () => {
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dailyData = {};
    for (let d = 1; d <= daysInMonth; d++) {
      dailyData[d] = 0;
    }
    orders.filter(o => o.status !== 'Cancelled').forEach(o => {
      const oDate = new Date(o.createdAt);
      if (oDate.getFullYear() === now.getFullYear() && oDate.getMonth() === now.getMonth()) {
        const dayNum = oDate.getDate();
        dailyData[dayNum] += o.totalAmount;
      }
    });
    return Object.entries(dailyData).map(([day, rev]) => ({ name: `${day}`, Sales: rev }));
  };

  const getProductChartData = () => {
    // Top 5 sweets sold by count
    const counts = {};
    orders.filter(o => o.status !== 'Cancelled').forEach(o => {
      o.items.forEach(item => {
        counts[item.name] = (counts[item.name] || 0) + item.quantity;
      });
    });

    return Object.entries(counts)
      .map(([name, qty]) => ({ name, Sales: qty }))
      .sort((a, b) => b.Sales - a.Sales)
      .slice(0, 5);
  };

  // Colors for Recharts Pie
  const COLORS = ['#7B1113', '#D4AF37', '#800020', '#E6C15A', '#3E2723'];

  // --- PRODUCT CRUD HANDLERS ---
  const handleOpenProductModal = (prod = null) => {
    if (prod) {
      setEditingProduct(prod);
      setProductForm({
        id: prod.id,
        name: prod.name,
        category: prod.category,
        description: prod.description,
        ingredients: prod.ingredients.join(', '),
        image: prod.image,
        featured: prod.featured || false,
        bestSeller: prod.bestSeller || false,
        festivalSpecial: prod.festivalSpecial || false,
        variants: prod.variants.map(v => ({ ...v, price: v.price.toString(), stock: v.stock.toString() }))
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        id: '', name: '', category: 'Laddu', description: '', ingredients: '', image: '',
        featured: false, bestSeller: false, festivalSpecial: false,
        variants: [
          { weight: '250g', price: '', stock: '' },
          { weight: '500g', price: '', stock: '' },
          { weight: '1kg', price: '', stock: '' },
          { weight: '2kg', price: '', stock: '' }
        ]
      });
    }
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    
    // Format and validate
    const formattedVariants = productForm.variants.map(v => ({
      weight: v.weight,
      price: parseFloat(v.price) || 0,
      stock: parseInt(v.stock) || 0
    }));

    const newProduct = {
      id: productForm.id || editingProduct?.id || "",
      name: productForm.name,
      category: productForm.category,
      description: productForm.description,
      ingredients: productForm.ingredients.split(',').map(i => i.trim()).filter(Boolean),
      image: productForm.image || "https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&q=80&w=300",
      featured: productForm.featured,
      bestSeller: productForm.bestSeller,
      festivalSpecial: productForm.festivalSpecial,
      variants: formattedVariants,
      rating: editingProduct ? editingProduct.rating : 5,
      reviewCount: editingProduct ? editingProduct.reviewCount : 0
    };

    try {
      await dbService.saveProduct(newProduct);
      setProductModalOpen(false);
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Failed to save product details.");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this sweet profile from the catalog?")) return;
    try {
      await dbService.deleteProduct(id);
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Failed to delete product.");
    }
  };

  // --- ORDER STATUS UPDATES ---
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await dbService.updateOrderStatus(orderId, newStatus);
      
      // Load order to send email notification
      const o = orders.find(ord => ord.id === orderId);
      if (o) {
        const updatedOrder = { ...o, status: newStatus };
        dbService.updateOrderStatus(orderId, newStatus); // safety
        // Dispatch email notification
        dbService.getOrderById(orderId).then(freshOrder => {
          if (freshOrder) {
            sendOrderStatusEmail(freshOrder, newStatus);
          }
        });
      }
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Failed to update status.");
    }
  };

  // --- BULK ORDER QUOTATIONS ---
  const handleOpenQuoteModal = (request) => {
    setActiveBulkRequest(request);
    // Prefill quote item with first sweet listed in inquiry or empty
    const firstSweet = request.requiredSweets[0] || "";
    setQuoteItems([{ name: firstSweet, weight: '1kg', price: '', quantity: '1' }]);
    setQuoteLogistics('0');
    
    // Set default expiry to 30 days
    const exp = new Date();
    exp.setDate(exp.getDate() + 30);
    setQuoteExpiry(exp.toISOString().split('T')[0]);
    
    setQuoteModalOpen(true);
  };

  const handleAddQuoteItem = () => {
    setQuoteItems([...quoteItems, { name: '', weight: '1kg', price: '', quantity: '1' }]);
  };

  const handleRemoveQuoteItem = (idx) => {
    setQuoteItems(quoteItems.filter((_, i) => i !== idx));
  };

  const handleQuoteItemChange = (idx, field, value) => {
    const next = [...quoteItems];
    next[idx][field] = value;
    setQuoteItems(next);
  };

  const handleGenerateQuote = async () => {
    if (!activeBulkRequest) return;
    
    // Compile quotation details
    const compiledItems = quoteItems.map(item => ({
      name: item.name,
      weight: item.weight,
      price: parseFloat(item.price) || 0,
      quantity: parseInt(item.quantity) || 1
    }));

    const itemsSum = compiledItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const logisticsFee = parseFloat(quoteLogistics) || 0;
    
    const quotation = {
      items: compiledItems,
      deliveryFee: logisticsFee,
      totalAmount: itemsSum + logisticsFee,
      validUntil: quoteExpiry
    };

    try {
      // 1. Approve bulk order and attach quotation
      await dbService.updateBulkOrderStatus(activeBulkRequest.id, "Quotation Sent", quotation);
      
      // 2. Compile and download PDF quotation
      generateQuotationPDF(activeBulkRequest, compiledItems, logisticsFee, quoteExpiry);
      
      setQuoteModalOpen(false);
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Error compiling quotation.");
    }
  };

  const handleRejectBulk = async (id) => {
    if (!window.confirm("Are you sure you want to reject this event inquiry?")) return;
    try {
      await dbService.updateBulkOrderStatus(id, "Rejected");
      loadAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateBulkStatus = async (id, nextStatus) => {
    try {
      await dbService.updateBulkOrderStatus(id, nextStatus);
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Failed to update status.");
    }
  };

  const handleSaveAdminNotes = async (request) => {
    try {
      await dbService.updateBulkOrderStatus(request.id, request.status, request.quotation, adminNotesText);
      setEditingNotesId(null);
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Failed to save admin notes.");
    }
  };

  // --- COUPON CRUD HANDLERS ---
  const handleOpenCouponModal = (coup = null) => {
    if (coup) {
      setEditingCoupon(coup);
      setCouponForm({
        id: coup.id,
        discountType: coup.discountType,
        discountValue: coup.discountValue.toString(),
        minOrderAmount: coup.minOrderAmount.toString(),
        isActive: coup.isActive,
        expiryDate: coup.expiryDate
      });
    } else {
      setEditingCoupon(null);
      setCouponForm({
        id: '', discountType: 'percentage', discountValue: '', minOrderAmount: '', isActive: true, expiryDate: ''
      });
    }
    setCouponModalOpen(true);
  };

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    const cleanCoupon = {
      id: couponForm.id.toUpperCase(),
      discountType: couponForm.discountType,
      discountValue: parseFloat(couponForm.discountValue) || 0,
      minOrderAmount: parseFloat(couponForm.minOrderAmount) || 0,
      isActive: couponForm.isActive,
      expiryDate: couponForm.expiryDate || "2027-12-31"
    };

    try {
      await dbService.saveCoupon(cleanCoupon);
      setCouponModalOpen(false);
      loadAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm("Delete this coupon code?")) return;
    try {
      await dbService.deleteCoupon(id);
      loadAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  // --- WEBSITE SETTINGS HANDLERS ---
  const handleAddBanner = () => {
    if (!newBannerUrl.trim()) return;
    setSettingsForm(prev => ({
      ...prev,
      homepageBanners: [...prev.homepageBanners, newBannerUrl]
    }));
    setNewBannerUrl('');
  };

  const handleRemoveBanner = (idx) => {
    setSettingsForm(prev => ({
      ...prev,
      homepageBanners: prev.homepageBanners.filter((_, i) => i !== idx)
    }));
  };

  const handleSaveSettingsSubmit = async (e) => {
    e.preventDefault();
    const updatedSettings = {
      shopName: settingsForm.shopName,
      phoneNumber: settingsForm.phoneNumber,
      whatsAppNumber: settingsForm.whatsAppNumber,
      address: settingsForm.address,
      openingHours: settingsForm.openingHours,
      deliveryCharges: parseFloat(settingsForm.deliveryCharges) || 50,
      freeDeliveryThreshold: parseFloat(settingsForm.freeDeliveryThreshold) || 500,
      homepageBanners: settingsForm.homepageBanners,
      socialLinks: settings?.socialLinks || {},
      googleMapsLocation: settingsForm.googleMapsLocation,
      aboutSection: settingsForm.aboutSection,
      offers: settingsForm.offers,
      festivalDiscountEnabled: settingsForm.festivalDiscountEnabled,
      festivalDiscountPercent: parseFloat(settingsForm.festivalDiscountPercent) || 10,
      festivalDiscountText: settingsForm.festivalDiscountText
    };

    try {
      await dbService.saveSettings(updatedSettings);
      alert("Shop settings updated globally!");
      loadAdminData();
    } catch (e) {
      console.error(e);
      alert("Error saving settings.");
    }
  };

  if (loading) return <Loader fullPage size="lg" />;

  return (
    <div className="min-h-screen bg-brand-ivory flex flex-col lg:flex-row">
      
      {/* ==========================================
          ADMIN SIDEBAR NAVIGATION
          ========================================== */}
      <aside className="w-full lg:w-64 bg-brand-maroon text-brand-ivory shrink-0 border-r border-brand-gold/30 flex flex-col justify-between">
        <div className="p-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 justify-center lg:justify-start">
            <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center border">
              <Sparkles size={16} className="text-brand-maroon" />
            </div>
            <span className="font-playfair font-black text-sm tracking-wider text-brand-gold">TRSH ADMIN</span>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1.5 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-0 gap-1 lg:gap-0">
            {[
              { id: 'analytics', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
              { id: 'products', label: 'Products', icon: <Package size={16} /> },
              { id: 'orders', label: 'Orders', icon: <ShoppingBag size={16} /> },
              { id: 'customers', label: 'Customers', icon: <Users size={16} /> },
              { id: 'coupons', label: 'Offers', icon: <Award size={16} /> },
              { id: 'settings', label: 'Settings', icon: <Settings size={16} /> },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg text-xs font-bold tracking-wide transition shrink-0 cursor-pointer justify-center lg:justify-start ${
                  activeTab === tab.id
                    ? 'bg-brand-gold text-brand-maroon shadow'
                    : 'text-brand-ivory/80 hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-brand-gold/10 hidden lg:block">
          <Link to="/" className="flex items-center gap-2 text-xs text-brand-gold/80 hover:text-brand-gold-hover">
            <ArrowLeft size={14} />
            <span>Go to Sweet Shop</span>
          </Link>
        </div>
      </aside>

      {/* ==========================================
          ADMIN CONTENT WORKSPACE
          ========================================== */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-full">
        
        {/* ==========================================
            TAB 1: ANALYTICS & METRICS
            ========================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3">
              <h2 className="font-playfair font-bold text-3xl text-brand-brown">Sales & Orders Dashboard</h2>
              <span className="text-xs bg-brand-gold/15 text-brand-maroon px-3 py-1 rounded-full border border-brand-gold/25 font-bold">
                Admin Console
              </span>
            </div>

            {/* Zero Sales this month alert banner */}
            {metrics.monthlySales === 0 && (
              <div className="bg-amber-50 border-2 border-dashed border-amber-300 p-5 rounded-2xl flex items-center gap-3.5 text-amber-850 shadow-sm animate-pulse">
                <AlertTriangle className="text-amber-600" size={24} />
                <div>
                  <h4 className="font-bold text-sm">Notice: No sales this month</h4>
                  <p className="text-xs text-amber-700 font-light mt-0.5">We haven't recorded any sweet sales in the current calendar month. Try checking active promotions or listing festival items.</p>
                </div>
              </div>
            )}

            {/* Premium 6-grid Metrics cards */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex flex-col justify-between min-h-[110px]">
                <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Total Sales</span>
                <span className="font-sans font-extrabold text-lg sm:text-xl text-brand-brown block mt-2">₹{metrics.totalSales}</span>
              </div>

              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex flex-col justify-between min-h-[110px]">
                <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Monthly Sales</span>
                <span className="font-sans font-extrabold text-lg sm:text-xl text-brand-maroon block mt-2">₹{metrics.monthlySales}</span>
              </div>

              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex flex-col justify-between min-h-[110px]">
                <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Daily Sales</span>
                <span className="font-sans font-extrabold text-lg sm:text-xl text-emerald-800 block mt-2">₹{metrics.dailySales}</span>
              </div>

              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex flex-col justify-between min-h-[110px]">
                <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Total Orders</span>
                <span className="font-sans font-extrabold text-lg sm:text-xl text-brand-brown block mt-2">{metrics.totalOrders}</span>
              </div>

              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex flex-col justify-between min-h-[110px]">
                <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Pending Orders</span>
                <span className="font-sans font-extrabold text-lg sm:text-xl text-amber-700 block mt-2">{metrics.pendingOrders}</span>
              </div>

              <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex flex-col justify-between min-h-[110px]">
                <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Completed Orders</span>
                <span className="font-sans font-extrabold text-lg sm:text-xl text-emerald-700 block mt-2">{metrics.completedOrders}</span>
              </div>
            </div>

            {/* Recharts Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Daily Sales Chart */}
              <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <h4 className="font-playfair font-bold text-lg text-brand-brown">Monthly Sales Trends (Daily Revenue)</h4>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getMonthlySalesChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FFF8E7" />
                      <XAxis dataKey="name" stroke="#3E2723" label={{ value: 'Day of Month', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#3E2723" />
                      <Tooltip />
                      <Line type="monotone" dataKey="Sales" stroke="#7B1113" strokeWidth={3.5} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Sweet Performance Bar Chart */}
              <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <h4 className="font-playfair font-bold text-lg text-brand-brown">Top Selling Sweets (Quantity Sold)</h4>
                <div className="h-72">
                  {getProductChartData().length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-brand-brown/50 italic">No sales recorded yet.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getProductChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#FFF8E7" />
                        <XAxis dataKey="name" stroke="#3E2723" tickFormatter={(t) => t.split(' ')[0]} />
                        <YAxis stroke="#3E2723" />
                        <Tooltip />
                        <Bar dataKey="Sales" fill="#7B1113" radius={[8, 8, 0, 0]}>
                          {getProductChartData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>

            {/* Low Stock Alerts */}
            {metrics.lowStockItems > 0 && (
              <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl space-y-3">
                <h4 className="font-playfair font-bold text-rose-800 text-lg flex items-center gap-2">
                  <AlertTriangle className="text-rose-600 animate-bounce" size={20} />
                  <span>Low Stock Warning Inventory Alerts</span>
                </h4>
                <ul className="divide-y divide-rose-150 text-xs text-rose-700">
                  {products.filter(p => p.variants.some(v => v.stock < 10)).map(p => (
                    <li key={p.id} className="py-2 flex justify-between items-center">
                      <span className="font-semibold">{p.name} ({p.category})</span>
                      <div className="flex gap-2">
                        {p.variants.filter(v => v.stock < 10).map(v => (
                          <span key={v.weight} className="bg-rose-100 px-2 py-0.5 rounded font-bold border border-rose-200">
                            {v.weight}: {v.stock} left
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        )}

        {/* ==========================================
            TAB 2: MANAGE PRODUCT CATALOG
            ========================================== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3 flex-wrap gap-4">
              <h2 className="font-playfair font-bold text-3xl text-brand-brown">Manage Sweet Catalog</h2>
              <button
                onClick={() => handleOpenProductModal(null)}
                className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-5 py-2.5 rounded-full text-xs font-bold shadow flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle size={16} />
                <span>Add New Sweet</span>
              </button>
            </div>

            {/* Products catalog list table */}
            <div className="bg-brand-card rounded-2xl border border-brand-gold/15 shadow-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-brand-ivory/20 border-b border-brand-gold/15 font-bold text-brand-maroon">
                    <th className="p-4">Sweet Image</th>
                    <th className="p-4">Sweet Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Variant Weight Prices</th>
                    <th className="p-4">Flags</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gold/10 text-brand-brown/85 font-light">
                  {products.map((sweet) => (
                    <tr key={sweet.id} className="hover:bg-brand-ivory/5">
                      <td className="p-4 shrink-0">
                        <img src={sweet.image} className="w-12 h-12 object-cover rounded-lg border" />
                      </td>
                      <td className="p-4 font-semibold text-brand-brown text-sm">{sweet.name}</td>
                      <td className="p-4 font-bold text-brand-gold">{sweet.category}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1.5 max-w-[220px]">
                          {sweet.variants.map((v) => (
                            <span key={v.weight} className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              v.stock < 10 
                                ? 'bg-rose-50 text-rose-800 border-rose-100' 
                                : 'bg-brand-ivory/30 text-brand-brown/70 border-brand-gold/15'
                            }`}>
                              {v.weight}: ₹{v.price} ({v.stock} left)
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1 text-[9px] font-bold uppercase tracking-wider">
                          {sweet.featured && <span className="text-emerald-700">★ Featured</span>}
                          {sweet.bestSeller && <span className="text-amber-700">★ Best Seller</span>}
                          {sweet.festivalSpecial && <span className="text-brand-maroon">★ Festival Special</span>}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleOpenProductModal(sweet)}
                            className="p-2 border border-brand-gold/20 hover:border-brand-gold text-brand-brown/60 hover:text-brand-maroon rounded-full bg-white cursor-pointer"
                            title="Edit Sweet"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(sweet.id)}
                            className="p-2 border border-brand-gold/20 hover:border-rose-300 text-brand-brown/60 hover:text-rose-600 rounded-full bg-white cursor-pointer"
                            title="Delete Sweet"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ==========================================
            TAB 3: CUSTOMER ORDERS MANAGER
            ========================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3">
              <h2 className="font-playfair font-bold text-3xl text-brand-brown">Orders Management</h2>
              
              {/* Premium Sub-Tab Switcher */}
              <div className="flex gap-1.5 bg-brand-ivory/40 p-1.5 rounded-xl border border-brand-gold/20 select-none">
                <button
                  onClick={() => setOrderSubTab('standard')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    orderSubTab === 'standard'
                      ? 'bg-brand-maroon text-brand-ivory shadow'
                      : 'text-brand-brown/70 hover:bg-brand-gold/5'
                  }`}
                >
                  Standard Deliveries
                </button>
                <button
                  onClick={() => setOrderSubTab('catering')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    orderSubTab === 'catering'
                      ? 'bg-brand-maroon text-brand-ivory shadow'
                      : 'text-brand-brown/70 hover:bg-brand-gold/5'
                  }`}
                >
                  Catering Requests
                </button>
              </div>
            </div>

            {orderSubTab === 'standard' ? (
              /* Orders list table */
              <div className="bg-brand-card rounded-2xl border border-brand-gold/15 shadow-sm overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-brand-ivory/20 border-b border-brand-gold/15 font-bold text-brand-maroon">
                      <th className="p-4">Order ID</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Sweets / Items Purchased</th>
                    <th className="p-4">Total Amount</th>
                    <th className="p-4">Update Timeline Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gold/10 text-brand-brown/85 font-light">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-brand-ivory/5">
                      <td className="p-4 font-bold font-mono text-brand-brown text-sm">{order.id}</td>
                      <td className="p-4">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="p-4 space-y-0.5">
                        <span className="block font-bold text-brand-brown">{order.customerDetails.name}</span>
                        <span className="block font-sans text-[10px] text-brand-brown/60">{order.customerDetails.phone}</span>
                        <span className="block text-[10px] text-brand-brown/50 max-w-[150px] truncate">{order.customerDetails.address}</span>
                      </td>
                      <td className="p-4 space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-[10px] leading-tight">
                            <span className="font-bold text-brand-brown">{item.name} ({item.weight})</span>
                            <span className="text-brand-brown/60"> x {item.quantity}</span>
                          </div>
                        ))}
                      </td>
                      <td className="p-4 font-sans font-extrabold text-brand-maroon text-sm">
                        ₹{order.totalAmount}
                        <span className="block text-[8px] uppercase tracking-wider font-bold text-brand-gold">{order.paymentMethod} • {order.paymentStatus}</span>
                      </td>
                      <td className="p-4">
                        {order.status === 'Cancelled' ? (
                          <span className="px-3 py-1.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-bold">
                            Cancelled
                          </span>
                        ) : (
                          <select
                            value={order.status === "Order Placed" || order.status === "Accepted" ? "Pending" : order.status === "Packed" || order.status === "Out For Delivery" ? "Ready" : order.status}
                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                            className="p-2 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white cursor-pointer font-bold text-brand-maroon"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Ready">Ready</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (() => {
            // Compute summary metrics for bulk orders
            const totalBulk = bulkOrders.length;
          const pendingBulk = bulkOrders.filter(b => b.status === 'Pending' || b.status === 'Under Review').length;
          const activeBulk = bulkOrders.filter(b => b.status === 'Customer Approved' || b.status === 'In Production' || b.status === 'Ready for Delivery').length;
          const completedVal = bulkOrders
            .filter(b => b.status === 'Completed' && b.quotation)
            .reduce((sum, b) => sum + (b.quotation.totalAmount || 0), 0);

          // Filtering
          const filteredBulk = bulkOrders.filter(bulk => {
            const query = bulkSearch.toLowerCase();
            const matchesSearch = 
              bulk.id.toLowerCase().includes(query) ||
              bulk.customerDetails.name.toLowerCase().includes(query) ||
              (bulk.customerDetails.email && bulk.customerDetails.email.toLowerCase().includes(query)) ||
              bulk.customerDetails.phone.includes(query) ||
              (bulk.customerDetails.company && bulk.customerDetails.company.toLowerCase().includes(query)) ||
              bulk.eventType.toLowerCase().includes(query);

            const matchesStatus = bulkFilter === 'All' || bulk.status === bulkFilter;
            return matchesSearch && matchesStatus;
          });

          return (
            <div className="space-y-8">
              {/* Header */}
              <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3 flex-wrap gap-4">
                <div>
                  <h2 className="font-playfair font-bold text-3xl text-brand-brown">Bulk Catering Requests</h2>
                  <p className="text-xs text-brand-brown/60 mt-1">Manage, quote, and track large celebratory orders and corporate gifting events.</p>
                </div>
                <span className="text-xs bg-brand-gold/15 text-brand-maroon px-3 py-1 rounded-full border border-brand-gold/25 font-bold">
                  Business Console
                </span>
              </div>

              {/* Bulk Metrics Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-maroon/10 text-brand-maroon flex items-center justify-center shadow-inner shrink-0">
                    <FileText size={18} />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Total Requests</span>
                    <span className="font-sans font-extrabold text-xl text-brand-brown">{totalBulk}</span>
                  </div>
                </div>

                <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shadow-inner shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Awaiting Review</span>
                    <span className="font-sans font-extrabold text-xl text-brand-brown">{pendingBulk}</span>
                  </div>
                </div>

                <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center shadow-inner shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Active Planning</span>
                    <span className="font-sans font-extrabold text-xl text-brand-brown">{activeBulk}</span>
                  </div>
                </div>

                <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-inner shrink-0">
                    <DollarSign size={18} />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-brand-brown/50 block">Realized Value</span>
                    <span className="font-sans font-extrabold text-xl text-brand-brown">₹{completedVal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Search & Filter Control Bar */}
              <div className="bg-brand-card p-4 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/40" size={18} />
                    <input
                      type="text"
                      placeholder="Search requests by ID, client name, company, occasion..."
                      value={bulkSearch}
                      onChange={(e) => setBulkSearch(e.target.value)}
                      className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-brand-gold/25 focus:border-brand-maroon focus:ring-1 focus:ring-brand-maroon outline-none bg-white text-xs text-brand-brown shadow-sm font-sans"
                    />
                  </div>
                </div>

                {/* Horizontal scrollable pills */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {['All', 'Pending', 'Under Review', 'Quotation Sent', 'Customer Approved', 'In Production', 'Ready for Delivery', 'Completed', 'Rejected', 'Cancelled'].map(status => {
                    const count = status === 'All' 
                      ? totalBulk 
                      : bulkOrders.filter(b => b.status === status).length;
                    return (
                      <button
                        key={status}
                        onClick={() => setBulkFilter(status)}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap transition cursor-pointer border ${
                          bulkFilter === status
                            ? 'bg-brand-maroon text-brand-ivory border-brand-maroon shadow-sm'
                            : 'bg-white text-brand-brown/70 border-brand-gold/15 hover:bg-brand-ivory hover:border-brand-gold/30'
                        }`}
                      >
                        {status} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bulk Orders List Grid */}
              {filteredBulk.length === 0 ? (
                <div className="bg-brand-card rounded-2xl border border-brand-gold/15 p-12 text-center shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-brand-ivory border border-brand-gold/20 flex items-center justify-center mx-auto mb-4 text-brand-gold">
                    <FileText size={28} />
                  </div>
                  <h3 className="font-playfair font-bold text-lg text-brand-brown mb-1">No Catering Inquiries Found</h3>
                  <p className="text-xs text-brand-brown/60 max-w-md mx-auto">We couldn't find any bulk order requests matching your search query or status filter.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredBulk.map((bulk) => (
                    <div 
                      key={bulk.id} 
                      className="bg-brand-card rounded-2xl border border-brand-gold/15 shadow-sm p-6 hover:shadow-md transition duration-300 relative overflow-hidden"
                    >
                      {/* Top Bar */}
                      <div className="flex flex-wrap justify-between items-center gap-4 border-b border-brand-gold/10 pb-4 mb-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-brand-maroon text-sm bg-brand-maroon/5 px-2.5 py-1 rounded-lg border border-brand-maroon/10">
                            {bulk.id}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-brand-gold/10 text-brand-maroon border border-brand-gold/20 font-bold text-[10px]">
                            {bulk.eventType}
                          </span>
                          <span className="text-[10px] text-brand-brown/50">
                            Submitted: {new Date(bulk.createdAt || bulk.eventDate).toLocaleDateString('en-IN')}
                          </span>
                        </div>

                        {/* Status dropdown selector */}
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase text-brand-brown/50">Transition State:</span>
                          <select
                            value={bulk.status}
                            onChange={(e) => handleUpdateBulkStatus(bulk.id, e.target.value)}
                            className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border focus:outline-none cursor-pointer ${
                              bulk.status === 'Pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                              bulk.status === 'Under Review' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                              bulk.status === 'Quotation Sent' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                              bulk.status === 'Customer Approved' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                              bulk.status === 'In Production' ? 'bg-orange-50 text-orange-800 border-orange-200' :
                              bulk.status === 'Ready for Delivery' ? 'bg-teal-50 text-teal-800 border-teal-200' :
                              bulk.status === 'Completed' ? 'bg-green-100 text-green-800 border-green-300' :
                              bulk.status === 'Rejected' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                              'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Quotation Sent">Quotation Sent</option>
                            <option value="Customer Approved">Customer Approved</option>
                            <option value="In Production">In Production</option>
                            <option value="Ready for Delivery">Ready for Delivery</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Three-Column Grid Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-brand-gold/10 pb-6 mb-6">
                        {/* Column 1: Client Portfolio */}
                        <div className="space-y-3 border-r border-brand-gold/10 pr-6">
                          <h4 className="text-xs uppercase font-bold text-brand-gold tracking-wider flex items-center gap-1.5">
                            <Users size={14} />
                            <span>Client Contact</span>
                          </h4>
                          <div className="space-y-1 text-xs">
                            <p className="font-bold text-brand-maroon text-sm">{bulk.customerDetails.name}</p>
                            {bulk.customerDetails.company && (
                              <p className="text-xs text-brand-gold font-semibold flex items-center gap-1">
                                <Briefcase size={12} />
                                <span>{bulk.customerDetails.company}</span>
                              </p>
                            )}
                            <p className="text-brand-brown/80 flex items-center gap-1.5">
                              <Phone size={12} className="text-brand-brown/40" />
                              <span>{bulk.customerDetails.phone}</span>
                            </p>
                            {bulk.customerDetails.email && (
                              <p className="text-brand-brown/80 flex items-center gap-1.5 break-all">
                                <Mail size={12} className="text-brand-brown/40" />
                                <span>{bulk.customerDetails.email}</span>
                              </p>
                            )}
                            <p className="text-brand-brown/75 flex items-start gap-1.5 mt-2 leading-relaxed">
                              <MapPin size={12} className="text-brand-brown/40 mt-0.5 shrink-0" />
                              <span>{bulk.customerDetails.address}</span>
                            </p>
                          </div>

                          {/* Contact Buttons */}
                          <div className="flex flex-wrap gap-2 pt-2">
                            <a
                              href={`https://wa.me/91${bulk.customerDetails.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                                `Hello ${bulk.customerDetails.name}, this is TR Sweet House regarding your Bulk Order Request ${bulk.id}. We have reviewed your custom sweet requirements and would love to discuss the details with you.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 min-w-[100px] bg-[#25D366] hover:bg-[#20ba5a] text-white py-2 px-3 rounded-xl font-bold text-[10px] flex items-center justify-center gap-1 transition shadow-xs cursor-pointer"
                            >
                              <MessageSquare size={12} />
                              <span>WhatsApp</span>
                            </a>
                            {bulk.customerDetails.email && (
                              <a
                                href={`mailto:${bulk.customerDetails.email}?subject=${encodeURIComponent(
                                  `TR Sweet House - Bulk Order Inquiry ${bulk.id}`
                                )}&body=${encodeURIComponent(
                                  `Dear ${bulk.customerDetails.name},\n\nThank you for reaching out to TR Sweet House. We have received your inquiry for a bulk sweet order for your upcoming ${bulk.eventType} event on ${new Date(bulk.eventDate).toLocaleDateString('en-IN')}.\n\nWe would be delighted to assist you in crafting a premium sweets package.\n\nBest regards,\nTR Sweet House Team`
                                )}`}
                                className="flex-1 min-w-[100px] bg-brand-ivory hover:bg-brand-gold/10 text-brand-maroon border border-brand-maroon/30 py-2 px-3 rounded-xl font-bold text-[10px] flex items-center justify-center gap-1 transition shadow-xs cursor-pointer"
                              >
                                <Mail size={12} />
                                <span>Send Email</span>
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Column 2: Event & Celebration */}
                        <div className="space-y-3 border-r border-brand-gold/10 pr-6">
                          <h4 className="text-xs uppercase font-bold text-brand-gold tracking-wider flex items-center gap-1.5">
                            <Calendar size={14} />
                            <span>Event & Celebration</span>
                          </h4>
                          <div className="space-y-2 text-xs text-brand-brown">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] text-brand-brown/50 block">Event Date</span>
                                <span className="font-semibold flex items-center gap-1 mt-0.5">
                                  <Calendar size={12} className="text-brand-gold" />
                                  {new Date(bulk.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-brand-brown/50 block">Delivery Target</span>
                                <span className="font-semibold flex items-center gap-1 mt-0.5">
                                  <Clock size={12} className="text-brand-gold" />
                                  {new Date(bulk.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <div>
                                <span className="text-[10px] text-brand-brown/50 block">Expected Guests</span>
                                <span className="font-bold text-xs text-brand-maroon flex items-center gap-1 mt-0.5">
                                  <Users size={12} />
                                  {bulk.guestCount} Guests
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-brand-brown/50 block">Est. Budget</span>
                                <span className="font-bold text-xs text-emerald-700 flex items-center gap-1 mt-0.5">
                                  <DollarSign size={12} />
                                  {bulk.budget || 'Custom'}
                                </span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-brand-gold/10">
                              <span className="text-[10px] text-brand-brown/50 block">Quantity Required</span>
                              <span className="font-semibold mt-0.5 block">{bulk.quantityRequired || 'Not specified'}</span>
                            </div>

                            <div>
                              <span className="text-[10px] text-brand-brown/50 block">Packaging Preference</span>
                              <span className="px-2 py-0.5 rounded bg-brand-gold/10 text-brand-maroon border border-brand-gold/20 font-bold text-[10px] inline-block mt-1">
                                {bulk.packagingPreference}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Column 3: Sweet Selection & Specs */}
                        <div className="space-y-3">
                          <h4 className="text-xs uppercase font-bold text-brand-gold tracking-wider flex items-center gap-1.5">
                            <Sparkles size={14} />
                            <span>Sweets & Custom Requests</span>
                          </h4>
                          <div className="space-y-3">
                            <div>
                              <span className="text-[10px] text-brand-brown/50 block mb-1.5">Requested Sweets</span>
                              <div className="flex flex-wrap gap-1">
                                {bulk.requiredSweets.map((sweet, sIdx) => (
                                  <span 
                                    key={sIdx}
                                    className="px-2 py-1 rounded-lg bg-brand-maroon/5 border border-brand-maroon/15 font-semibold text-brand-maroon text-[10px]"
                                  >
                                    {sweet}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {bulk.notes && (
                              <div className="pt-2 border-t border-brand-gold/10">
                                <span className="text-[10px] text-brand-brown/50 block mb-1">Custom Specifications</span>
                                <div className="bg-brand-ivory/30 p-2.5 rounded-xl border border-brand-gold/10 text-[11px] leading-relaxed text-brand-brown/85 italic font-light relative">
                                  "{bulk.notes}"
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Lower Row / Accordion / Panels */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Proposal / Quotation Details */}
                        <div className="lg:col-span-8">
                          {bulk.quotation ? (
                            <div className="bg-brand-ivory/40 rounded-xl border border-brand-gold/15 p-4 space-y-3">
                              <div className="flex justify-between items-center border-b border-brand-gold/10 pb-2">
                                <h5 className="font-playfair font-bold text-brand-maroon text-sm flex items-center gap-1">
                                  <FileText size={14} className="text-brand-gold" />
                                  <span>Catering Proposal Details</span>
                                </h5>
                                <span className="text-[10px] text-brand-brown/60">Valid until: {new Date(bulk.quotation.validUntil).toLocaleDateString('en-IN')}</span>
                              </div>
                              
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-[11px]">
                                  <thead>
                                    <tr className="text-brand-brown/50 border-b border-brand-gold/10">
                                      <th className="pb-1.5 font-bold">Item Description</th>
                                      <th className="pb-1.5 font-bold text-center">Weight</th>
                                      <th className="pb-1.5 font-bold text-center">Rate</th>
                                      <th className="pb-1.5 font-bold text-center">Qty</th>
                                      <th className="pb-1.5 font-bold text-right">Total</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-brand-gold/5 text-brand-brown">
                                    {bulk.quotation.items.map((item, iIdx) => (
                                      <tr key={iIdx}>
                                        <td className="py-1.5 font-semibold">{item.name}</td>
                                        <td className="py-1.5 text-center">{item.weight}</td>
                                        <td className="py-1.5 text-center">₹{item.price}</td>
                                        <td className="py-1.5 text-center">{item.quantity}</td>
                                        <td className="py-1.5 text-right font-bold">₹{item.price * item.quantity}</td>
                                      </tr>
                                    ))}
                                    {parseFloat(bulk.quotation.deliveryFee) > 0 && (
                                      <tr>
                                        <td colSpan={4} className="py-1.5 text-right font-semibold text-brand-brown/60">Logistics & Delivery:</td>
                                        <td className="py-1.5 text-right font-bold text-brand-brown/85">₹{bulk.quotation.deliveryFee}</td>
                                      </tr>
                                    )}
                                    <tr className="border-t border-brand-gold/10 font-bold">
                                      <td colSpan={4} className="pt-2 text-right text-brand-maroon text-xs">Grand Total Proposal:</td>
                                      <td className="pt-2 text-right text-brand-maroon text-xs">₹{bulk.quotation.totalAmount}</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>

                              <div className="flex gap-2 justify-end pt-2 border-t border-brand-gold/5">
                                <button
                                  onClick={() => generateQuotationPDF(bulk, bulk.quotation.items, bulk.quotation.deliveryFee, bulk.quotation.validUntil)}
                                  className="text-[10px] font-bold text-brand-maroon hover:text-brand-gold flex items-center gap-1 border border-brand-maroon/20 px-3 py-1.5 rounded-lg bg-white shadow-xs cursor-pointer"
                                >
                                  <Download size={12} />
                                  <span>Download PDF Proposal</span>
                                </button>
                                <button
                                  onClick={() => handleOpenQuoteModal(bulk)}
                                  className="text-[10px] font-bold text-brand-brown hover:text-brand-maroon flex items-center gap-1 border border-brand-gold/30 px-3 py-1.5 rounded-lg bg-white shadow-xs cursor-pointer"
                                >
                                  <Edit size={12} />
                                  <span>Edit Proposal Details</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-amber-50/50 rounded-xl border border-amber-200/50 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 shrink-0">
                                  <AlertTriangle size={18} />
                                </div>
                                <div>
                                  <h5 className="font-bold text-amber-900 text-xs">Catering Proposal Pending</h5>
                                  <p className="text-[10px] text-amber-700">No quotation has been drafted for this special inquiry yet. Compile items and pricing to send a proposal.</p>
                                </div>
                              </div>
                              <button
                                onClick={() => handleOpenQuoteModal(bulk)}
                                className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-4 py-2 rounded-lg font-bold text-xs shadow transition cursor-pointer flex items-center gap-1 whitespace-nowrap"
                              >
                                <Plus size={14} />
                                <span>Draft Proposal & Quote</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Admin Notes / Internal instructions */}
                        <div className="lg:col-span-4 space-y-4">
                          <div className="bg-brand-card/30 rounded-xl p-4 border border-dashed border-brand-gold/25">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] text-brand-brown/50 font-bold uppercase tracking-wider flex items-center gap-1">
                                <FileText size={12} />
                                <span>Internal Admin Notes</span>
                              </span>
                              {editingNotesId === bulk.id ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleSaveAdminNotes(bulk)}
                                    className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5 cursor-pointer bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200"
                                  >
                                    <Check size={10} />
                                    <span>Save</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingNotesId(null);
                                      setAdminNotesText('');
                                    }}
                                    className="text-[10px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-0.5 cursor-pointer bg-rose-50 px-2 py-0.5 rounded border border-rose-200"
                                  >
                                    <X size={10} />
                                    <span>Cancel</span>
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingNotesId(bulk.id);
                                    setAdminNotesText(bulk.adminNotes || '');
                                  }}
                                  className="text-[10px] font-bold text-brand-maroon hover:text-brand-gold flex items-center gap-0.5 cursor-pointer"
                                >
                                  <Edit size={10} />
                                  <span>Edit Notes</span>
                                </button>
                              )}
                            </div>
                            
                            {editingNotesId === bulk.id ? (
                              <textarea
                                value={adminNotesText}
                                onChange={(e) => setAdminNotesText(e.target.value)}
                                className="w-full p-2 border border-brand-gold/30 rounded-lg outline-none text-[11px] bg-white text-brand-brown focus:border-brand-maroon font-sans"
                                rows={3}
                                placeholder="Add internal notes about negotiation, production, specific kitchen instructions..."
                              />
                            ) : (
                              <p className="text-[11px] text-brand-brown/75 font-light leading-relaxed">
                                {bulk.adminNotes ? bulk.adminNotes : <span className="text-brand-brown/40 italic">No internal admin notes yet. Add instructions or call logs here.</span>}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Attachments Row */}
                      {bulk.files && bulk.files.length > 0 && (
                        <div className="mt-6 pt-4 border-t border-brand-gold/10">
                          <span className="text-[10px] text-brand-brown/50 block mb-2 font-bold uppercase tracking-wider">
                            Client Uploaded Attachments ({bulk.files.length})
                          </span>
                          <div className="flex flex-wrap gap-3">
                            {bulk.files.map((file, fIdx) => (
                              <div 
                                key={fIdx}
                                onClick={() => setSelectedRequestImage(file)}
                                className="group relative w-14 h-14 rounded-lg border border-brand-gold/20 bg-brand-ivory/20 overflow-hidden cursor-zoom-in shadow-xs hover:shadow transition"
                                title={`Click to view ${file.name}`}
                              >
                                <img 
                                  src={file.data} 
                                  alt={file.name} 
                                  className="w-full h-full object-cover transition duration-300 group-hover:scale-105" 
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                                  <Eye size={12} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
          </div>
        )}

        {/* ==========================================
            TAB 4: CUSTOMERS MANAGER
            ========================================== */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3">
              <h2 className="font-playfair font-bold text-3xl text-brand-brown">Registered Customers</h2>
              <span className="text-xs bg-brand-gold/15 text-brand-maroon px-3 py-1 rounded-full border border-brand-gold/25 font-bold">
                {customers.length} Patrons
              </span>
            </div>

            {/* Customers list table */}
            <div className="bg-brand-card rounded-2xl border border-brand-gold/15 shadow-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-brand-ivory/20 border-b border-brand-gold/15 font-bold text-brand-maroon">
                    <th className="p-4">Customer</th>
                    <th className="p-4">Contact Info</th>
                    <th className="p-4">Delivery Address</th>
                    <th className="p-4 text-center">Referral Code</th>
                    <th className="p-4 text-center">Joined Date</th>
                    <th className="p-4 text-center">Total Orders</th>
                    <th className="p-4 text-right">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gold/10 text-brand-brown/85 font-light">
                  {customers.map((user) => {
                    const userOrders = orders.filter(o => o.userId === user.uid);
                    const orderCount = userOrders.length;
                    const totalSpend = userOrders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.totalAmount, 0);

                    return (
                      <tr key={user.uid} className="hover:bg-brand-ivory/5">
                        <td className="p-4 font-semibold text-brand-brown text-sm">
                          {user.displayName || 'No Name'}
                          {user.role === 'admin' && (
                            <span className="ml-2 px-2 py-0.5 rounded text-[8px] bg-brand-gold text-brand-maroon font-bold">ADMIN</span>
                          )}
                        </td>
                        <td className="p-4 space-y-0.5">
                          <span className="block font-medium">{user.email}</span>
                          {user.phoneNumber && <span className="block text-[10px] text-brand-brown/60">{user.phoneNumber}</span>}
                        </td>
                        <td className="p-4 max-w-[200px] truncate" title={user.address || 'No address saved'}>
                          {user.address || <span className="text-brand-brown/40 italic">Not provided</span>}
                        </td>
                        <td className="p-4 text-center font-mono font-bold text-brand-maroon">{user.referralCode || 'N/A'}</td>
                        <td className="p-4 text-center">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                        </td>
                        <td className="p-4 text-center font-bold text-brand-gold">{orderCount}</td>
                        <td className="p-4 text-right font-sans font-extrabold text-brand-maroon text-sm">₹{totalSpend}</td>
                      </tr>
                    );
                  })}
                  {customers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-brand-brown/50 italic">
                        No registered customer accounts found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 5: COUPONS MANAGER
            ========================================== */}
        {activeTab === 'coupons' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3 flex-wrap gap-4">
              <h2 className="font-playfair font-bold text-3xl text-brand-brown">Offers & Festival Manager</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Coupons Table */}
              <div className="lg:col-span-8 space-y-6">
                <div className="flex justify-between items-center bg-brand-card p-4 rounded-xl border border-brand-gold/15">
                  <h3 className="font-playfair font-bold text-lg text-brand-brown">Discount Coupon Codes</h3>
                  <button
                    onClick={() => handleOpenCouponModal(null)}
                    className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-4 py-2 rounded-lg text-xs font-bold shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    <span>Create Coupon</span>
                  </button>
                </div>

                <div className="bg-brand-card rounded-2xl border border-brand-gold/15 shadow-sm overflow-hidden overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                    <thead>
                      <tr className="bg-brand-ivory/20 border-b border-brand-gold/15 font-bold text-brand-maroon">
                        <th className="p-4">Coupon Code</th>
                        <th className="p-4">Discount Value</th>
                        <th className="p-4">Min. Purchase Requirement</th>
                        <th className="p-4">Expiry Date</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-gold/10 text-brand-brown/85 font-light">
                      {coupons.map((coupon) => (
                        <tr key={coupon.id} className="hover:bg-brand-ivory/5">
                          <td className="p-4 font-bold font-mono text-brand-maroon text-sm">{coupon.id}</td>
                          <td className="p-4 font-semibold text-brand-brown">
                            {coupon.discountType === 'percentage' ? `${coupon.discountValue}% Off` : `₹${coupon.discountValue} Off`}
                          </td>
                          <td className="p-4 font-bold text-brand-brown">₹{coupon.minOrderAmount}</td>
                          <td className="p-4">{new Date(coupon.expiryDate).toLocaleDateString('en-IN')}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${
                              coupon.isActive 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}>
                              {coupon.isActive ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => handleOpenCouponModal(coupon)}
                                className="p-2 border border-brand-gold/20 hover:border-brand-gold text-brand-brown/60 hover:text-brand-maroon rounded-full bg-white cursor-pointer"
                                title="Edit Coupon"
                              >
                                <Edit size={12} />
                              </button>
                              <button
                                onClick={() => handleDeleteCoupon(coupon.id)}
                                className="p-2 border border-brand-gold/20 hover:border-rose-300 text-brand-brown/60 hover:text-rose-600 rounded-full bg-white cursor-pointer"
                                title="Delete Coupon"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: Festival Promotions */}
              <div className="lg:col-span-4 bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/10 pb-2 flex items-center gap-2">
                  <Sparkles size={18} className="text-brand-gold" />
                  <span>Festival Discount Settings</span>
                </h3>
                
                <form onSubmit={handleSaveSettingsSubmit} className="space-y-4">
                  <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-brand-brown">
                    <input
                      type="checkbox"
                      checked={settingsForm.festivalDiscountEnabled}
                      onChange={(e) => setSettingsForm({ ...settingsForm, festivalDiscountEnabled: e.target.checked })}
                      className="accent-brand-maroon w-4.5 h-4.5"
                    />
                    <span>Enable Global Festival Discount</span>
                  </label>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Festival Discount (%)</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.festivalDiscountPercent}
                      onChange={(e) => setSettingsForm({ ...settingsForm, festivalDiscountPercent: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                      placeholder="e.g. 10"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Festival Announcement Text</label>
                    <input
                      type="text"
                      required
                      value={settingsForm.festivalDiscountText}
                      onChange={(e) => setSettingsForm({ ...settingsForm, festivalDiscountText: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                      placeholder="e.g. Diwali Special: Flat 10% Off on all sweets!"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Top Bar Offer Message</label>
                    <input
                      type="text"
                      required
                      value={settingsForm.offers}
                      onChange={(e) => setSettingsForm({ ...settingsForm, offers: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                      placeholder="e.g. Free shipping on Mysore sweets above ₹500!"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory py-2.5 rounded-full font-bold text-xs shadow-md transition cursor-pointer"
                    >
                      Save Promotion Settings
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* ==========================================
            TAB 6: SHOP WEBSITE SETTINGS
            ========================================== */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center border-b border-brand-gold/20 pb-3">
              <h2 className="font-playfair font-bold text-3xl text-brand-brown">Website & Shop Rules Panel</h2>
            </div>

            <form onSubmit={handleSaveSettingsSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Contacts & Delivery charges rules (7 cols) */}
              <div className="lg:col-span-7 bg-brand-card p-6 md:p-8 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/10 pb-2">
                  Dynamic Business Rules
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Shop Name *</label>
                    <input
                      type="text"
                      required
                      value={settingsForm.shopName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, shopName: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Catering Phone *</label>
                    <input
                      type="text"
                      required
                      value={settingsForm.phoneNumber}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phoneNumber: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">WhatsApp Number *</label>
                    <input
                      type="text"
                      required
                      value={settingsForm.whatsAppNumber}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsAppNumber: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Opening Hours *</label>
                    <input
                      type="text"
                      required
                      value={settingsForm.openingHours}
                      onChange={(e) => setSettingsForm({ ...settingsForm, openingHours: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Shop Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white resize-none"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Google Maps Embed Source URL *</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.googleMapsLocation}
                    onChange={(e) => setSettingsForm({ ...settingsForm, googleMapsLocation: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    placeholder="https://www.google.com/maps/embed?pb=..."
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Heritage About Section Story Text *</label>
                  <textarea
                    rows={4}
                    required
                    value={settingsForm.aboutSection}
                    onChange={(e) => setSettingsForm({ ...settingsForm, aboutSection: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white resize-y"
                    placeholder="Describe the sweet shop's historical legacy..."
                  />
                </div>

                {/* Delivery Charge Rules */}
                <div className="border-t border-brand-gold/15 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Delivery Charges (INR) *</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.deliveryCharges}
                      onChange={(e) => setSettingsForm({ ...settingsForm, deliveryCharges: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-brown/70">Free Delivery Threshold (INR) *</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.freeDeliveryThreshold}
                      onChange={(e) => setSettingsForm({ ...settingsForm, freeDeliveryThreshold: e.target.value })}
                      className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-start">
                  <button
                    type="submit"
                    className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-8 py-3 rounded-full font-bold text-xs shadow-md transition cursor-pointer"
                  >
                    Save Business Rules
                  </button>
                </div>
              </div>

              {/* Banners slide manager (5 cols) */}
              <div className="lg:col-span-5 bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
                <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/10 pb-2">
                  Homepage Slider Banners
                </h3>
                
                <div className="space-y-3">
                  {settingsForm.homepageBanners.map((url, idx) => (
                    <div key={idx} className="flex gap-2 items-center border border-brand-gold/15 p-2 rounded-lg bg-brand-ivory/10">
                      <img src={url} className="w-12 h-12 object-cover rounded" />
                      <span className="text-[10px] text-brand-brown/65 truncate flex-1 font-mono">{url}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBanner(idx)}
                        className="p-1.5 text-brand-brown/40 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add banner form */}
                <div className="border-t border-brand-gold/15 pt-4 space-y-2">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70 block">Add Banner Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newBannerUrl}
                      onChange={(e) => setNewBannerUrl(e.target.value)}
                      className="flex-1 p-2.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white"
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                    <button
                      type="button"
                      onClick={handleAddBanner}
                      className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-4 py-2.5 rounded-lg text-xs font-bold shadow cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

            </form>
          </div>
        )}

      </main>

      {/* ==========================================
          MODAL A: PRODUCT CRUD (ADD/EDIT SWEET)
          ========================================== */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-brand-ivory w-full max-w-3xl rounded-3xl border-2 border-brand-gold p-6 md:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setProductModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:text-brand-maroon text-brand-brown/50"
            >
              <X size={24} />
            </button>

            <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/20 pb-2 mb-6">
              {editingProduct ? 'Edit Sweet Profile' : 'Add New Sweet to Catalog'}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Sweet Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    placeholder="e.g. Besan Laddu"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Category *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white cursor-pointer"
                  >
                    <option value="Laddu">Laddu</option>
                    <option value="Kaju Sweets">Kaju Sweets</option>
                    <option value="Milk Sweets">Milk Sweets</option>
                    <option value="Bengali Sweets">Bengali Sweets</option>
                    <option value="Halwa">Halwa</option>
                    <option value="Festival Specials">Festival Specials</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Product Image URL *</label>
                  <input
                    type="text"
                    required
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/70">Ingredients (comma separated) *</label>
                  <input
                    type="text"
                    required
                    value={productForm.ingredients}
                    onChange={(e) => setProductForm({ ...productForm, ingredients: e.target.value })}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white"
                    placeholder="e.g. Gram Flour, Ghee, Sugar, Cardamom"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase text-brand-brown/70">Product Description *</label>
                <textarea
                  rows={2}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-sm bg-white resize-none"
                  placeholder="Describe the sweet's flavor profile, heritage background, or textures..."
                />
              </div>

              {/* Toggles for display flags */}
              <div className="bg-brand-ivory p-4 rounded-xl border border-brand-gold/15 flex flex-wrap gap-6 text-xs font-bold text-brand-brown">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                    className="accent-brand-maroon"
                  />
                  <span>Flag as Featured Item</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.bestSeller}
                    onChange={(e) => setProductForm({ ...productForm, bestSeller: e.target.checked })}
                    className="accent-brand-maroon"
                  />
                  <span>Flag as Bestseller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.festivalSpecial}
                    onChange={(e) => setProductForm({ ...productForm, festivalSpecial: e.target.checked })}
                    className="accent-brand-maroon"
                  />
                  <span>Flag as Festival Special</span>
                </label>
              </div>

              {/* Weight Variant Price Matrix */}
              <div className="space-y-3">
                <span className="block text-[10px] font-bold uppercase text-brand-brown/70 border-b border-brand-gold/10 pb-1.5">
                  Weight Variant Pricing & Stock Matrix:
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {productForm.variants.map((variant, idx) => (
                    <div key={variant.weight} className="p-3 bg-white rounded-xl border border-brand-gold/15 space-y-2.5">
                      <span className="block text-center text-xs font-bold text-brand-maroon">{variant.weight} Variant</span>
                      
                      <div className="flex flex-col space-y-1">
                        <label className="text-[9px] uppercase text-brand-brown/50">Price (INR)</label>
                        <input
                          type="number"
                          required
                          value={variant.price}
                          onChange={(e) => {
                            const next = [...productForm.variants];
                            next[idx].price = e.target.value;
                            setProductForm({ ...productForm, variants: next });
                          }}
                          className="p-2 border border-brand-gold/25 rounded focus:border-brand-maroon outline-none text-xs text-center font-sans font-bold"
                          placeholder="₹ Price"
                        />
                      </div>

                      <div className="flex flex-col space-y-1">
                        <label className="text-[9px] uppercase text-brand-brown/50">Stock Count</label>
                        <input
                          type="number"
                          required
                          value={variant.stock}
                          onChange={(e) => {
                            const next = [...productForm.variants];
                            next[idx].stock = e.target.value;
                            setProductForm({ ...productForm, variants: next });
                          }}
                          className="p-2 border border-brand-gold/25 rounded focus:border-brand-maroon outline-none text-xs text-center font-sans font-bold"
                          placeholder="Qty"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-brand-gold/20">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-6 py-2.5 border border-brand-gold/30 rounded-full text-xs font-bold text-brand-brown hover:bg-brand-ivory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-8 py-2.5 rounded-full font-bold text-xs shadow"
                >
                  Save Sweet Profile
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL B: BULK CATERING QUOTATION BUILDER
          ========================================== */}
      {quoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-brand-ivory w-full max-w-2xl rounded-3xl border-2 border-brand-gold p-6 md:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setQuoteModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:text-brand-maroon text-brand-brown/50"
            >
              <X size={24} />
            </button>

            <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/20 pb-2 mb-4">
              Compile Catering Proposal Quotation
            </h3>

            {activeBulkRequest && (
              <div className="bg-brand-card p-3 rounded-lg border border-brand-gold/15 text-[10px] text-brand-brown mb-6 space-y-1 leading-relaxed">
                <p><span className="font-bold text-brand-maroon">Client</span>: {activeBulkRequest.customerDetails.name} | <span className="font-bold text-brand-maroon">Event</span>: {activeBulkRequest.eventType} ({new Date(activeBulkRequest.eventDate).toLocaleDateString('en-IN')})</p>
                <p><span className="font-bold text-brand-maroon">Requested Sweets</span>: {activeBulkRequest.requiredSweets.join(', ')}</p>
              </div>
            )}

            <div className="space-y-4">
              <span className="block text-[10px] font-bold uppercase text-brand-brown/70 border-b border-brand-gold/10 pb-1.5">
                Itemized Quotation Sweets:
              </span>
              
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {quoteItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border border-brand-gold/10">
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => handleQuoteItemChange(idx, 'name', e.target.value)}
                        className="w-full p-2 border border-brand-gold/25 rounded outline-none text-xs bg-brand-ivory/10"
                        placeholder="Sweet Description"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        required
                        value={item.weight}
                        onChange={(e) => handleQuoteItemChange(idx, 'weight', e.target.value)}
                        className="w-full p-2 border border-brand-gold/25 rounded outline-none text-xs text-center bg-white"
                        placeholder="Weight (e.g. 5kg)"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        required
                        value={item.price}
                        onChange={(e) => handleQuoteItemChange(idx, 'price', e.target.value)}
                        className="w-full p-2 border border-brand-gold/25 rounded outline-none text-xs text-center bg-white"
                        placeholder="₹ Rate"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        required
                        value={item.quantity}
                        onChange={(e) => handleQuoteItemChange(idx, 'quantity', e.target.value)}
                        className="w-full p-2 border border-brand-gold/25 rounded outline-none text-xs text-center bg-white"
                        placeholder="Qty"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-center">
                      <button
                        onClick={() => handleRemoveQuoteItem(idx)}
                        disabled={quoteItems.length === 1}
                        className="p-1 text-brand-brown/40 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddQuoteItem}
                className="text-[10px] font-bold text-brand-maroon hover:text-brand-gold flex items-center gap-1 cursor-pointer"
              >
                <PlusCircle size={12} />
                <span>Add Custom Sweet Row</span>
              </button>

              <div className="border-t border-brand-gold/15 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Logistics Fee */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Est. Logistics & Delivery Fee (INR)</label>
                  <input
                    type="number"
                    value={quoteLogistics}
                    onChange={(e) => setQuoteLogistics(e.target.value)}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white font-sans font-bold"
                  />
                </div>

                {/* Validity Expiry Date */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Quotation Valid Until *</label>
                  <input
                    type="date"
                    required
                    value={quoteExpiry}
                    onChange={(e) => setQuoteExpiry(e.target.value)}
                    className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white"
                  />
                </div>
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-brand-gold/20">
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(false)}
                  className="px-6 py-2.5 border border-brand-gold/30 rounded-full text-xs font-bold text-brand-brown hover:bg-brand-ivory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleGenerateQuote}
                  className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-8 py-2.5 rounded-full font-bold text-xs shadow flex items-center gap-1"
                >
                  <FileText size={12} />
                  <span>Generate & Send Proposal</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL C: COUPONS CRUD (ADD/EDIT PROMOS)
          ========================================== */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-brand-ivory w-full max-w-md rounded-3xl border-2 border-brand-gold p-6 shadow-2xl relative">
            
            <button 
              onClick={() => setCouponModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:text-brand-maroon text-brand-brown/50"
            >
              <X size={22} />
            </button>

            <h3 className="font-playfair font-bold text-xl text-brand-maroon border-b border-brand-gold/20 pb-2 mb-4">
              {editingCoupon ? 'Edit Coupon Code' : 'Create New Discount Coupon'}
            </h3>

            <form onSubmit={handleCouponSubmit} className="space-y-4">
              
              {/* Coupon Code */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase text-brand-brown/75">Coupon Code *</label>
                <input
                  type="text"
                  required
                  disabled={!!editingCoupon}
                  value={couponForm.id}
                  onChange={(e) => setCouponForm({ ...couponForm, id: e.target.value.toUpperCase() })}
                  className="p-3 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white font-mono font-bold uppercase disabled:bg-brand-ivory/20 disabled:text-brand-brown/40"
                  placeholder="e.g. SWEETS20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Discount Type */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Type *</label>
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="p-2.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white cursor-pointer"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Flat (₹)</option>
                  </select>
                </div>

                {/* Discount Value */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Value *</label>
                  <input
                    type="number"
                    required
                    value={couponForm.discountValue}
                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                    className="p-2.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white text-center font-sans font-bold"
                    placeholder="e.g. 20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Min order Amount */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Min Order Requirement *</label>
                  <input
                    type="number"
                    required
                    value={couponForm.minOrderAmount}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })}
                    className="p-2.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white text-center font-sans font-bold"
                    placeholder="₹ Min Amount"
                  />
                </div>

                {/* Expiry Date */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase text-brand-brown/75">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={couponForm.expiryDate}
                    onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                    className="p-2.5 rounded-lg border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs bg-white text-center"
                  />
                </div>
              </div>

              {/* Status toggle checkbox */}
              <label className="flex items-center gap-2 cursor-pointer pt-2 text-xs font-bold text-brand-brown">
                <input
                  type="checkbox"
                  checked={couponForm.isActive}
                  onChange={(e) => setCouponForm({ ...couponForm, isActive: e.target.checked })}
                  className="accent-brand-maroon w-4 h-4"
                />
                <span>Set Coupon Active immediately</span>
              </label>

              <div className="pt-4 flex justify-end gap-3 border-t border-brand-gold/20">
                <button
                  type="button"
                  onClick={() => setCouponModalOpen(false)}
                  className="px-6 py-2 border border-brand-gold/30 rounded-full text-xs font-bold text-brand-brown hover:bg-brand-ivory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory px-6 py-2 rounded-full font-bold text-xs shadow"
                >
                  Save Coupon
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Bulk Order Attachments */}
      {selectedRequestImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedRequestImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setSelectedRequestImage(null)}
              className="absolute -top-12 right-0 bg-white/10 text-white hover:bg-white/20 p-2 rounded-full cursor-pointer transition"
            >
              <X size={24} />
            </button>
            <img 
              src={selectedRequestImage.data} 
              alt={selectedRequestImage.name} 
              className="max-w-full max-h-[80vh] rounded-2xl border-2 border-brand-gold/40 object-contain shadow-2xl bg-brand-ivory/5" 
            />
            <p className="text-white font-bold mt-4 text-sm font-sans tracking-wide">{selectedRequestImage.name}</p>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
