import React, { useState } from 'react';
import { Search, ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [openItems, setOpenItems] = useState({});

  const faqData = [
    {
      q: "Do you ship sweets pan-India?",
      a: "Yes! We ship our vacuum-sealed sweets across India. Local deliveries in Mysore/Bangalore are completed within 4-12 hours, while outstation orders take 2-3 business days. Outstation packages are dispatched via reliable express air couriers.",
      cat: "shipping"
    },
    {
      q: "Are your sweets prepared in 100% pure ghee?",
      a: "Absolutely. TR Sweet House prides itself on heritage recipes. We use 100% premium cow ghee, organic ingredients, and zero artificial preservatives or vegetable hydrogenated fats. You will taste the rich dairy purity in every bite.",
      cat: "quality"
    },
    {
      q: "Can I customize a gift box for weddings?",
      a: "Yes! You can use our digital 'Custom Sweet Box Builder' directly on the site to select assortments. Choose from 250g, 500g, 1kg, or 2kg box sizes and add individual sweets in 50g increments. The price tally will update proportionally.",
      cat: "services"
    },
    {
      q: "How long can I store the sweets?",
      a: "Most of our dry sweets like Kaju Katli, Besan Laddu, and Mysore Pak have a shelf life of 15-20 days when refrigerated. Bengali milk-based cottage cheese sweets (Rasgulla, Rasmalai, Peda) should be refrigerated and consumed within 2-3 days.",
      cat: "quality"
    },
    {
      q: "Can I cancel my sweet order after placing it?",
      a: "You can cancel your order directly from your Customer Dashboard only if the status is in the 'Order Placed' or 'Accepted' stages. Once our kitchen team shifts the status to 'Preparing', the cancellation button is automatically locked to avoid wastage of fresh preparations.",
      cat: "orders"
    },
    {
      q: "What payment methods do you accept?",
      a: "We support two secure payment modes: Cash On Delivery (COD) at your doorstep, or secure Online Payments (including Credit/Debit Cards, UPI, Netbanking, and popular wallets) handled over 256-bit encrypted channels via Razorpay.",
      cat: "billing"
    },
    {
      q: "How does the Loyalty Rewards Program work?",
      a: "For every order you place, you earn 10% points back based on your subtotal (specifically, 1 point per ₹10 spent). Each point represents ₹1 cash value. You can apply points during checkout to receive direct cash discounts. Points are credited instantly on delivery.",
      cat: "services"
    },
    {
      q: "Do you cater for corporate events and large guest counts?",
      a: "Yes! We specialize in catering sweet boxes for weddings, corporate events, house warmings, and grand festivals. You can submit a catering request form under our Bulk Order section. Our administrative team will compile an itemized quotation proposal PDF for your review.",
      cat: "services"
    }
  ];

  const toggleItem = (idx) => {
    setOpenItems(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getFilteredFaqs = () => {
    return faqData.filter(item => {
      const matchQuery = item.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.a.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchCategory = activeCategory === 'All' || item.cat === activeCategory;
      
      return matchQuery && matchCategory;
    });
  };

  const filteredFaqs = getFilteredFaqs();

  const categories = [
    { label: "All Questions", value: "All" },
    { label: "Shipping & Delivery", value: "shipping" },
    { label: "Quality & Ingredients", value: "quality" },
    { label: "Orders & Cancellations", value: "orders" },
    { label: "Billing & Payments", value: "billing" },
    { label: "Special Services & Loyalty", value: "services" }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Common Inquiries</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Frequently Asked Questions
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Find fast answers about our sweet preparations, custom gift boxes, order tracking, and refund policies.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center mb-8 max-w-xl mx-auto w-full">
        <Search size={18} className="absolute left-4 text-brand-brown/50" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3.5 rounded-full border border-brand-gold/25 focus:border-brand-maroon outline-none text-xs sm:text-sm bg-white shadow-sm transition"
          placeholder="Search questions (e.g. shipping, ghee, refund, wedding...)"
        />
      </div>

      {/* Group filters */}
      <div className="flex flex-wrap gap-2 justify-center mb-8">
        {categories.map((c) => (
          <button
            key={c.value}
            onClick={() => setActiveCategory(c.value)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
              activeCategory === c.value
                ? 'bg-brand-maroon text-brand-ivory border-brand-maroon shadow-sm'
                : 'bg-white text-brand-brown border-brand-gold/15 hover:border-brand-gold'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Accordions List */}
      <div className="space-y-4 flex-1">
        {filteredFaqs.length === 0 ? (
          <div className="p-12 text-center bg-brand-card border rounded-2xl">
            <HelpCircle className="text-brand-gold/50 mx-auto mb-3" size={32} />
            <p className="text-sm text-brand-brown/60 font-light">
              No matching questions found. Try searching for different keywords.
            </p>
          </div>
        ) : (
          filteredFaqs.map((item, idx) => (
            <div key={idx} className="border border-brand-gold/15 bg-brand-card rounded-xl overflow-hidden shadow-sm">
              <button
                onClick={() => toggleItem(idx)}
                className="w-full text-left p-4 md:p-5 bg-brand-ivory/10 hover:bg-brand-ivory/30 font-playfair font-semibold text-brand-brown text-sm sm:text-base flex items-center justify-between transition cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown size={18} className={`text-brand-gold transform transition-transform duration-300 ${openItems[idx] ? 'rotate-180' : ''}`} />
              </button>
              <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
                openItems[idx] ? 'max-h-[300px] border-t border-brand-gold/10 bg-white' : 'max-h-0'
              }`}>
                <p className="p-4 md:p-5 text-xs md:text-sm text-brand-brown/70 leading-relaxed font-light">
                  {item.a}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer support prompt */}
      <div className="mt-12 p-6 bg-brand-ivory/20 border border-brand-gold/20 rounded-2xl text-center space-y-3">
        <h4 className="font-playfair font-bold text-lg text-brand-maroon">Still have questions?</h4>
        <p className="text-xs text-brand-brown/75 max-w-md mx-auto font-light leading-relaxed">
          Our customer care and catering coordinators are available daily from 9:00 AM to 10:00 PM. We will gladly clarify any concerns about ingredients, allergic profiles, or event pricing.
        </p>
        <Link 
          to="/#contact"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-maroon hover:text-brand-gold"
        >
          <span>Write to Kitchen Support</span>
          <ArrowRight size={12} />
        </Link>
      </div>

    </div>
  );
};

export default FAQ;
