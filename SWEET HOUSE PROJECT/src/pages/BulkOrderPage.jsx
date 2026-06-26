import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, Users, User, Send, Info, Upload, Check, 
  ArrowRight, Sparkles, MapPin, Phone, Mail, 
  Clock, Gift, Heart, Briefcase, Search, X, Eye, ShieldCheck
} from 'lucide-react';
import { dbService } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Loader from '../components/shared/Loader';

export const BulkOrderPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showToast } = useCart();

  // Database Catalog
  const [availableSweets, setAvailableSweets] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Form States
  const [formData, setFormData] = useState({
    fullName: currentUser?.displayName || '',
    mobileNumber: currentUser?.phoneNumber || '',
    emailAddress: currentUser?.email || '',
    quantity: '',
    unit: 'kg',
    deliveryDate: '',
    occasion: 'Wedding',
    customInstructions: '',
    deliveryPreference: 'pickup', // pickup, delivery
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPincode: '',
    packagingPreference: 'Standard Packaging',
    budgetRange: 'Under ₹5,000',
    preferredContact: 'Phone Call', // Phone Call, WhatsApp, Email
    consent: false
  });

  // Searchable Sweet Dropdown States
  const [selectedSweet, setSelectedSweet] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [otherSweetName, setOtherSweetName] = useState('');
  const dropdownRef = useRef(null);

  // File Upload States
  const [uploadedFiles, setUploadedFiles] = useState([]); // Array of { name, data (base64), type }
  const fileInputRef = useRef(null);

  // Validation & Submission States
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null); // Newly created request object

  // Form Anchor Scroll Target Ref
  const formSectionRef = useRef(null);

  // Load Sweets Catalog from DB and Handle Sweet Dropdown Click Outside
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await dbService.getProducts();
        // Exclude dry fruits if desired, keep sweet confections
        setAvailableSweets(Array.isArray(data) ? data.filter(p => p && p.category !== 'Dry Fruits') : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingCatalog(false);
      }
    };
    loadData();

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Occasions list
  const occasions = [
    "Wedding", "Birthday", "Housewarming", "Festival", 
    "Corporate Event", "Baby Shower", "Engagement", "Anniversary", "Other"
  ];
  
  // Packaging options
  const packagingOptions = [
    "Standard Packaging", "Premium Gift Box", "Luxury Wedding Packaging", 
    "Corporate Gift Packaging", "Eco-Friendly Packaging"
  ];

  // Budget options
  const budgetOptions = [
    "Under ₹5,000", "₹5,000–₹15,000", "₹15,000–₹30,000", "₹30,000+"
  ];

  // Smooth scroll to form section
  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // File upload change handler (converts files to base64)
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    files.forEach(file => {
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        showToast(`File ${file.name} is not supported. Upload JPG, PNG, or PDF only.`, "warning");
        return;
      }
      
      // Limit file size to 1.5MB for local storage compatibility
      if (file.size > 1500000) {
        showToast(`File ${file.name} is too large. Limit is 1.5MB.`, "warning");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedFiles(prev => [
          ...prev,
          {
            name: file.name,
            type: file.type,
            data: reader.result // Base64 string
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
    showToast("Files loaded for upload attachment.", "success");
  };

  // Remove uploaded file from local state
  const removeUploadedFile = (idx) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!formData.fullName.trim()) errors.fullName = "Full name is required.";
    if (!formData.mobileNumber.trim()) errors.mobileNumber = "Mobile number is required.";
    if (!selectedSweet) errors.sweet = "Please select a sweet variety.";
    if (selectedSweet === 'Other Sweet' && !otherSweetName.trim()) {
      errors.otherSweet = "Please specify the custom sweet name.";
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      errors.quantity = "Quantity must be greater than 0.";
    }
    if (!formData.deliveryDate) errors.deliveryDate = "Required delivery date is required.";

    // Address validation if delivery selected
    if (formData.deliveryPreference === 'delivery') {
      if (!formData.deliveryAddress.trim()) errors.deliveryAddress = "Delivery address is required.";
      if (!formData.deliveryCity.trim()) errors.deliveryCity = "City is required.";
      if (!formData.deliveryPincode.trim()) errors.deliveryPincode = "Pincode is required.";
    }

    if (!formData.consent) errors.consent = "You must agree to be contacted.";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit custom order request
  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      showToast("You must log in to submit a custom order request.", "warning");
      navigate('/login?redirect=bulk-order');
      return;
    }

    if (!validateForm()) {
      showToast("Please fill in all required fields correctly.", "warning");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalSweetName = selectedSweet === 'Other Sweet' ? otherSweetName : selectedSweet;

      // Compile delivery address based on preference
      const combinedAddress = formData.deliveryPreference === 'delivery'
        ? `${formData.deliveryAddress.trim()}, ${formData.deliveryCity.trim()} - ${formData.deliveryPincode.trim()}`
        : "Store Pickup";

      // Combine quantity and unit
      const quantityStr = `${formData.quantity} ${formData.unit}`;

      // Build payload matching existing db schema to maintain Admin Dashboard compatibility
      const orderPayload = {
        userId: currentUser.uid,
        customerDetails: {
          name: formData.fullName,
          phone: formData.mobileNumber,
          email: formData.emailAddress,
          company: "", // Prefilled empty for compatibility
          address: combinedAddress
        },
        eventType: formData.occasion,
        eventDate: formData.deliveryDate, // Both dates map to delivery date for compatibility
        deliveryDate: formData.deliveryDate,
        guestCount: 0, // Prefilled 0 for compatibility
        requiredSweets: [finalSweetName], // Saved as array with single sweet name
        quantityRequired: quantityStr,
        packagingPreference: formData.packagingPreference,
        notes: formData.customInstructions,
        budget: formData.budgetRange,
        files: uploadedFiles, // Base64 files array
        preferredContact: formData.preferredContact,
        deliveryPreference: formData.deliveryPreference,
        adminNotes: "",
        status: "Pending",
        createdAt: new Date().toISOString()
      };

      const result = await dbService.createBulkOrder(orderPayload);
      setSubmittedRequest(result);
      showToast("Custom sweet order request submitted successfully!", "success");
      
      // Clear form states
      setFormData({
        fullName: currentUser?.displayName || '',
        mobileNumber: currentUser?.phoneNumber || '',
        emailAddress: currentUser?.email || '',
        quantity: '',
        unit: 'kg',
        deliveryDate: '',
        occasion: 'Wedding',
        customInstructions: '',
        deliveryPreference: 'pickup',
        deliveryAddress: '',
        deliveryCity: '',
        deliveryPincode: '',
        packagingPreference: 'Standard Packaging',
        budgetRange: 'Under ₹5,000',
        preferredContact: 'Phone Call',
        consent: false
      });
      setSelectedSweet('');
      setSearchQuery('');
      setOtherSweetName('');
      setUploadedFiles([]);
      setFormErrors({});
    } catch (err) {
      console.error(err);
      showToast("Failed to submit custom request. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter sweets list dynamically on search text
  const filteredSweets = availableSweets.filter(sweet =>
    sweet && sweet.name && sweet.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full bg-brand-cream bg-mandala min-h-screen">
      
      {/* 1. WARM & WELCOMING HERO SECTION */}
      <section className="relative py-20 md:py-28 bg-brand-maroon-dark overflow-hidden w-full text-center border-b-2 border-brand-gold/35">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-mandala animate-spin-slow"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-brand-maroon-dark via-transparent to-brand-maroon-dark z-10"></div>
        <div className="absolute inset-0 bg-black/30 z-10"></div>

        <div className="relative z-20 max-w-4xl mx-auto px-4 space-y-6">
          <div className="inline-flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/30 px-5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-brand-gold">
            <Sparkles size={12} className="animate-pulse" />
            <span>Est. 1924 • Heritage Sweets</span>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-playfair font-black text-brand-cream leading-tight max-w-3xl mx-auto">
            Custom Sweet Orders Made Just for Your Celebration
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-brand-cream/85 font-light max-w-2xl mx-auto leading-relaxed font-sans">
            Since 1924, TR Sweet House has been preparing authentic traditional sweets for weddings, festivals, family functions, corporate gifting, birthdays, housewarming ceremonies, and other special occasions. Tell us your requirements, and our team will contact you with the best quotation and preparation plan.
          </p>
          
          <div className="pt-4">
            <button
              onClick={scrollToForm}
              className="bg-brand-gold hover:bg-brand-gold-hover text-brand-maroon px-8 py-3.5 rounded-full text-xs font-black uppercase tracking-widest shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer inline-flex items-center gap-2"
            >
              <span>Submit Your Request</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 2. MAIN FORM WORKSPACE */}
      <div ref={formSectionRef} className="max-w-4xl mx-auto px-4 py-16 w-full">
        
        {submittedRequest ? (
          /* SUCCESS STATE OVERLAY CARD */
          <div className="bg-white border-2 border-brand-gold/30 p-8 md:p-12 rounded-[32px] text-center flex flex-col items-center gap-6 max-w-2xl mx-auto shadow-xl animate-fade-in-up">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 animate-bounce shadow-inner">
              <ShieldCheck size={36} />
            </div>
            
            <h2 className="font-playfair font-black text-3xl text-brand-maroon">Thank You!</h2>
            <p className="font-sans font-bold text-sm text-brand-chocolate/80 -mt-2">
              Your custom sweet request has been received successfully.
            </p>
            
            <div className="bg-brand-cream/40 px-6 py-3 rounded-2xl border border-brand-gold/15 flex flex-col items-center gap-1 mt-2">
              <span className="text-[10px] text-brand-brown/50 uppercase tracking-widest font-black">Your Unique Request ID</span>
              <span className="font-mono font-black text-lg text-brand-maroon tracking-wide">{submittedRequest.id}</span>
            </div>

            <p className="text-xs md:text-sm text-brand-brown/70 leading-relaxed font-light max-w-md">
              Our team will review your requirements and contact you within <span className="font-bold text-brand-maroon">24 hours</span> to discuss pricing, availability, and delivery.
            </p>
            
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-cream px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest shadow transition duration-300 cursor-pointer"
            >
              Return to Home
            </button>
          </div>
        ) : (
          /* THE CLEAN SIMPLIFIED FORM CARD */
          <div className="bg-white p-6 md:p-10 rounded-[32px] border border-brand-gold/15 shadow-lg space-y-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.01] pointer-events-none bg-mandala"></div>

            {/* Form Title */}
            <div className="border-b border-brand-gold/15 pb-4">
              <h2 className="font-playfair font-black text-2xl text-brand-maroon flex items-center gap-2">
                <Gift size={22} className="text-brand-gold" />
                <span>Custom Sweet Order Request</span>
              </h2>
              <p className="text-xs text-brand-brown/60 mt-1 font-light font-sans">
                Fill in the details below to request customized confections for your special occasion. Required fields are marked with an asterisk (*).
              </p>
            </div>

            {loadingCatalog ? (
              <div className="py-12 flex justify-center">
                <Loader />
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="space-y-8">
                
                {/* SECTION 1: CUSTOMER INFORMATION */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <User size={16} className="text-brand-gold" />
                    <span>Customer Information</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Full Name *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className={`p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                          formErrors.fullName ? 'border-rose-500' : 'border-brand-gold/20'
                        }`}
                        placeholder="Enter your full name"
                      />
                      {formErrors.fullName && <span className="text-[9px] text-rose-500 font-bold">{formErrors.fullName}</span>}
                    </div>

                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Mobile Number *</label>
                      <input 
                        type="tel" 
                        required
                        value={formData.mobileNumber}
                        onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                        className={`p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                          formErrors.mobileNumber ? 'border-rose-500' : 'border-brand-gold/20'
                        }`}
                        placeholder="10-digit mobile number"
                      />
                      {formErrors.mobileNumber && <span className="text-[9px] text-rose-500 font-bold">{formErrors.mobileNumber}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Email Address (Optional)</label>
                    <input 
                      type="email"
                      value={formData.emailAddress}
                      onChange={(e) => setFormData({ ...formData, emailAddress: e.target.value })}
                      className="p-3 rounded-xl border border-brand-gold/20 outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                {/* SECTION 2: ORDER DETAILS */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <Sparkles size={16} className="text-brand-gold" />
                    <span>Order Details</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Searchable dropdown */}
                    <div className="flex flex-col space-y-1 relative" ref={dropdownRef}>
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Sweet Name *</label>
                      <div className="relative">
                        <input
                          type="text"
                          required={selectedSweet !== 'Other Sweet'}
                          value={searchQuery}
                          onFocus={() => setDropdownOpen(true)}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setSelectedSweet(''); // Clear selected sweet to force selection
                            setDropdownOpen(true);
                          }}
                          placeholder="Search for a sweet or type 'Other'..."
                          className={`w-full p-3 pr-10 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                            formErrors.sweet ? 'border-rose-500' : 'border-brand-gold/20'
                          }`}
                        />
                        <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-brown/40 pointer-events-none" />
                      </div>
                      
                      {dropdownOpen && (
                        <div className="absolute top-[100%] left-0 right-0 mt-1 bg-white border border-brand-gold/20 rounded-xl shadow-lg z-50 max-h-[200px] overflow-y-auto">
                          {filteredSweets.map((sweet, index) => (
                            <button
                              key={sweet.id || index}
                              type="button"
                              onClick={() => {
                                setSelectedSweet(sweet.name);
                                setSearchQuery(sweet.name);
                                setDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 text-xs hover:bg-brand-gold/10 text-brand-brown transition"
                            >
                              {sweet.name}
                            </button>
                          ))}
                          
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSweet('Other Sweet');
                              setSearchQuery('Other Sweet (Specify)');
                              setDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-xs hover:bg-brand-gold/15 text-brand-maroon font-bold border-t border-brand-gold/10 transition bg-brand-ivory/20"
                          >
                            + Other Sweet (Specify)
                          </button>

                          {filteredSweets.length === 0 && (
                            <div className="px-4 py-3 text-xs text-brand-brown/50 italic">
                              No matching sweets found. Click "Other Sweet" below to specify.
                            </div>
                          )}
                        </div>
                      )}
                      {formErrors.sweet && <span className="text-[9px] text-rose-500 font-bold">{formErrors.sweet}</span>}
                    </div>

                    {/* Quantity required */}
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Quantity Required *</label>
                      <div className="flex rounded-xl border border-brand-gold/20 bg-white overflow-hidden focus-within:border-brand-maroon transition">
                        <input
                          type="number"
                          required
                          min="1"
                          value={formData.quantity}
                          onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                          className="flex-1 p-3 outline-none text-xs bg-white text-brand-brown"
                          placeholder="e.g. 50"
                        />
                        <select
                          value={formData.unit}
                          onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                          className="bg-brand-cream/45 text-brand-maroon font-bold text-xs px-3 border-l border-brand-gold/20 focus:outline-none cursor-pointer"
                        >
                          <option value="kg">kg</option>
                          <option value="boxes">boxes</option>
                          <option value="pieces">pieces</option>
                        </select>
                      </div>
                      {formErrors.quantity && <span className="text-[9px] text-rose-500 font-bold">{formErrors.quantity}</span>}
                    </div>
                  </div>

                  {/* Specify Other Sweet Input (Conditional) */}
                  {selectedSweet === 'Other Sweet' && (
                    <div className="flex flex-col space-y-1 mt-2 animate-fade-in-down">
                      <label className="text-[10px] font-bold uppercase text-brand-maroon font-sans">Specify Other Sweet Name *</label>
                      <input
                        type="text"
                        required
                        value={otherSweetName}
                        onChange={(e) => setOtherSweetName(e.target.value)}
                        className={`p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                          formErrors.otherSweet ? 'border-rose-500' : 'border-brand-gold/20'
                        }`}
                        placeholder="Enter the name of the sweet (e.g., Kobbari Lauz)"
                      />
                      {formErrors.otherSweet && <span className="text-[9px] text-rose-500 font-bold">{formErrors.otherSweet}</span>}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Required Delivery Date *</label>
                      <div className="relative">
                        <input
                          type="date"
                          required
                          value={formData.deliveryDate}
                          onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                          className={`w-full p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                            formErrors.deliveryDate ? 'border-rose-500' : 'border-brand-gold/20'
                          }`}
                        />
                      </div>
                      {formErrors.deliveryDate && <span className="text-[9px] text-rose-500 font-bold">{formErrors.deliveryDate}</span>}
                    </div>

                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Occasion</label>
                      <select
                        value={formData.occasion}
                        onChange={(e) => setFormData({ ...formData, occasion: e.target.value })}
                        className="p-3 rounded-xl border border-brand-gold/20 outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition cursor-pointer"
                      >
                        {occasions.map((occ, idx) => (
                          <option key={idx} value={occ}>{occ}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: CUSTOM PREPARATION INSTRUCTIONS */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <Info size={16} className="text-brand-gold" />
                    <span>Custom Preparation Instructions</span>
                  </h3>
                  
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Custom Instructions & Requirements</label>
                    <textarea
                      value={formData.customInstructions}
                      onChange={(e) => setFormData({ ...formData, customInstructions: e.target.value })}
                      rows={4}
                      className="p-3 rounded-xl border border-brand-gold/20 outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition font-sans"
                      placeholder="Describe your custom preparation preferences (e.g. Less sugar, Pure ghee only, Dry fruit rich, Jain preparation, No artificial colors, Extra cashews, Premium gift packing, Traditional Andhra style, Any other custom instructions...)"
                    />
                  </div>
                </div>

                {/* SECTION 4: DELIVERY PREFERENCE */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <MapPin size={16} className="text-brand-gold" />
                    <span>Delivery Preference</span>
                  </h3>
                  
                  <div className="flex gap-6 pt-1">
                    <label className="flex items-center gap-2 text-xs font-bold text-brand-brown cursor-pointer">
                      <input
                        type="radio"
                        name="deliveryPreference"
                        value="delivery"
                        checked={formData.deliveryPreference === 'delivery'}
                        onChange={(e) => setFormData({ ...formData, deliveryPreference: e.target.value })}
                        className="accent-brand-maroon w-4 h-4"
                      />
                      <span>Home Delivery</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-brand-brown cursor-pointer">
                      <input
                        type="radio"
                        name="deliveryPreference"
                        value="pickup"
                        checked={formData.deliveryPreference === 'pickup'}
                        onChange={(e) => setFormData({ ...formData, deliveryPreference: e.target.value })}
                        className="accent-brand-maroon w-4 h-4"
                      />
                      <span>Customer Will Pick Up From Store</span>
                    </label>
                  </div>

                  {/* DYNAMIC HOME DELIVERY ADDRESS FIELDS */}
                  {formData.deliveryPreference === 'delivery' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 animate-fade-in-down mt-4">
                      <div className="md:col-span-6 flex flex-col space-y-1">
                        <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Complete Delivery Address *</label>
                        <input
                          type="text"
                          required
                          value={formData.deliveryAddress}
                          onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                          className={`p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                            formErrors.deliveryAddress ? 'border-rose-500' : 'border-brand-gold/20'
                          }`}
                          placeholder="House/Plot No, Street Name, Area..."
                        />
                        {formErrors.deliveryAddress && <span className="text-[9px] text-rose-500 font-bold">{formErrors.deliveryAddress}</span>}
                      </div>
                      <div className="md:col-span-3 flex flex-col space-y-1">
                        <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">City *</label>
                        <input
                          type="text"
                          required
                          value={formData.deliveryCity}
                          onChange={(e) => setFormData({ ...formData, deliveryCity: e.target.value })}
                          className={`p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                            formErrors.deliveryCity ? 'border-rose-500' : 'border-brand-gold/20'
                          }`}
                          placeholder="e.g. Hyderabad"
                        />
                        {formErrors.deliveryCity && <span className="text-[9px] text-rose-500 font-bold">{formErrors.deliveryCity}</span>}
                      </div>
                      <div className="md:col-span-3 flex flex-col space-y-1">
                        <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Pincode *</label>
                        <input
                          type="text"
                          required
                          value={formData.deliveryPincode}
                          onChange={(e) => setFormData({ ...formData, deliveryPincode: e.target.value })}
                          className={`p-3 rounded-xl border outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition ${
                            formErrors.deliveryPincode ? 'border-rose-500' : 'border-brand-gold/20'
                          }`}
                          placeholder="e.g. 500001"
                        />
                        {formErrors.deliveryPincode && <span className="text-[9px] text-rose-500 font-bold">{formErrors.deliveryPincode}</span>}
                      </div>
                    </div>
                  )}
                </div>

                {/* SECTION 5: PACKAGING & BUDGET */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <Gift size={16} className="text-brand-gold" />
                    <span>Packaging & Budget</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Packaging Preference</label>
                      <select
                        value={formData.packagingPreference}
                        onChange={(e) => setFormData({ ...formData, packagingPreference: e.target.value })}
                        className="p-3 rounded-xl border border-brand-gold/20 outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition cursor-pointer"
                      >
                        {packagingOptions.map((pack, idx) => (
                          <option key={idx} value={pack}>{pack}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Budget Range (Optional)</label>
                      <select
                        value={formData.budgetRange}
                        onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                        className="p-3 rounded-xl border border-brand-gold/20 outline-none text-xs bg-white text-brand-brown focus:border-brand-maroon transition cursor-pointer"
                      >
                        {budgetOptions.map((bud, idx) => (
                          <option key={idx} value={bud}>{bud}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 6: FILE UPLOAD (OPTIONAL) */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <Upload size={16} className="text-brand-gold" />
                    <span>File Upload (Optional)</span>
                  </h3>
                  
                  <span className="text-[10px] text-brand-brown/50 leading-relaxed block font-light -mt-2">
                    Upload reference images, sweet samples, packaging inspiration, invitation card, or company logo (Supported formats: JPG, PNG, PDF. Max size: 1.5MB).
                  </span>

                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-brand-gold/25 rounded-2xl p-6 bg-brand-cream/10 hover:bg-brand-cream/20 transition duration-300 relative">
                    <input
                      type="file"
                      multiple
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <Upload className="text-brand-gold mb-2" size={28} />
                    <span className="text-xs font-bold text-brand-maroon font-sans">Click or Drag Files here to attach</span>
                    <span className="text-[9px] text-brand-brown/50 mt-1">Accepts multiple files (up to 1.5MB per file)</span>
                  </div>

                  {/* List of uploaded files */}
                  {uploadedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {uploadedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-brand-cream/35 border border-brand-gold/15 px-3 py-1.5 rounded-xl text-[10px] font-bold text-brand-brown animate-fade-in-up">
                          <span className="max-w-[150px] truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeUploadedFile(idx)}
                            className="text-rose-500 hover:text-rose-600 p-0.5 rounded-full hover:bg-rose-50 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SECTION 7: PREFERRED CONTACT & CONSENT */}
                <div className="space-y-4">
                  <h3 className="font-playfair font-bold text-sm text-brand-maroon flex items-center gap-2 border-b border-brand-gold/10 pb-1.5">
                    <Phone size={16} className="text-brand-gold" />
                    <span>Contact & Confirmation</span>
                  </h3>
                  
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase text-brand-chocolate/75 font-sans">Preferred Contact Method</label>
                    <div className="flex flex-wrap gap-6 pt-1">
                      {["Phone Call", "WhatsApp", "Email"].map((method, idx) => (
                        <label key={idx} className="flex items-center gap-2 text-xs font-bold text-brand-brown cursor-pointer">
                          <input
                            type="radio"
                            name="preferredContact"
                            value={method}
                            checked={formData.preferredContact === method}
                            onChange={(e) => setFormData({ ...formData, preferredContact: e.target.value })}
                            className="accent-brand-maroon w-4 h-4"
                          />
                          <span>{method}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 text-xs text-brand-brown cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consent}
                        onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                        className="accent-brand-maroon w-4 h-4 mt-0.5 shrink-0"
                      />
                      <span className="font-light leading-relaxed">
                        I agree to be contacted by TR Sweet House regarding this custom order request. *
                      </span>
                    </label>
                    {formErrors.consent && <span className="text-[9px] text-rose-500 font-bold block mt-1">{formErrors.consent}</span>}
                  </div>
                </div>

                {/* SUBMIT BUTTON */}
                <div className="pt-6 border-t border-brand-gold/15">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-cream py-4 rounded-full text-xs font-black uppercase tracking-widest shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader size="xs" />
                        <span>Submitting Your Request...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Submit Custom Order Request</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}
          </div>
        )}
        
      </div>

    </div>
  );
};

export default BulkOrderPage;
