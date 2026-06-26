import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Plus, Minus, ShoppingBag, Trash2, HelpCircle, AlertCircle } from 'lucide-react';
import { dbService } from '../services/db';
import { useCart } from '../context/CartContext';
import Loader from '../components/shared/Loader';

export const BoxBuilderPage = () => {
  const navigate = useNavigate();
  const { addToCart, showToast } = useCart();

  // State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Builder configuration states
  const [selectedCapacity, setSelectedCapacity] = useState(500); // 250, 500, 1000, 2000 grams
  const [boxAssortment, setBoxAssortment] = useState({}); // mapping { productId: weightInGrams }
  const [boxStyle, setBoxStyle] = useState('classic-gold');

  const boxStyles = [
    { id: 'classic-gold', name: "Classic Gold-Embossed Box", price: 40, img: "https://vellankifoods.com/cdn/shop/files/Vellankis-19.jpg?v=1758804175", desc: "Heritage golden sweet box decorated with traditional floral engravings." },
    { id: 'shahi-velvet', name: "Royal Shahi Velvet Gifting Box", price: 120, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcGIGmIdv76EFygOc0rv-ppOuxalS8leD-PBNiYyQcaadgXOMee7fsHUA&s=10", desc: "Luxurious crimson velvet box with gold metallic borders and satin linings." },
    { id: 'maharaja-wood', name: "Maharaja Wooden Carved Box", price: 180, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTojYo5-mwQM4ZkK978HyafBFZNYugWGXManbs4t2MF05zXOArZv_AhIB2r&s=10", desc: "Exquisite polished wooden hamper box carved with royal court legacy details." },
    { id: 'utsav-tin', name: "Heritage Utsav Tin Box", price: 100, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1YIYCKtIfUESESjpUPZnPFZI3SvqQ7ciMBq04qYHj2lCD-wse9z-EOgc&s=10", desc: "Reusable heritage metal tin box decorated with vibrant mandala celebratory motifs." },
    { id: 'imperial-mayur', name: "Imperial Mayur Blue Box", price: 150, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbTDrWM_u-QPN5MWzcl-LNOQiPPGPoWfZ3L2WOkp_2Vg&s=10", desc: "Vibrant royal blue and gold brocade chest box symbolizing prosperity and joy." },
    { id: 'eco-bamboo', name: "Eco-Luxe Handwoven Bamboo Hamper", price: 80, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTI8o1uP5glKgIZ6L37MUCEcH3wLdhrk2CHXk7L0MKT_b3YvKpNb6hbpro&s=10", desc: "Handcrafted eco-friendly bamboo basket tied with auspicious traditional threads." }
  ];

  const boxSizes = [
    { label: "250g Box", value: 250 },
    { label: "500g Box", value: 500 },
    { label: "1kg Box", value: 1000 },
    { label: "2kg Box", value: 2000 },
  ];

  // Fetch sweets
  useEffect(() => {
    const loadSweets = async () => {
      try {
        const data = await dbService.getProducts();
        // Only include products that are in stock
        const inStockSweets = data.filter(p => p.variants.some(v => v.stock > 0));
        setProducts(inStockSweets);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadSweets();
  }, []);

  // Handle capacity change (resets assortment if capacity shrinks)
  const handleCapacityChange = (capacity) => {
    setSelectedCapacity(capacity);
    setBoxAssortment({}); // Clear box to avoid overfills on shrink
  };

  // Add/Remove sweet weight in box (50g increments)
  const adjustSweetWeight = (productId, amount) => {
    const currentWeight = calculateCurrentWeight();
    const currentSweetWeight = boxAssortment[productId] || 0;
    
    if (amount > 0) {
      // Check if adding exceeds capacity
      if (currentWeight + amount > selectedCapacity) {
        showToast("Cannot exceed box capacity. Shrink another sweet or select a larger box!", "warning");
        return;
      }
      setBoxAssortment(prev => ({
        ...prev,
        [productId]: currentSweetWeight + amount
      }));
    } else {
      const nextWeight = currentSweetWeight + amount;
      if (nextWeight <= 0) {
        // Delete key
        const nextAssort = { ...boxAssortment };
        delete nextAssort[productId];
        setBoxAssortment(nextAssort);
      } else {
        setBoxAssortment(prev => ({
          ...prev,
          [productId]: nextWeight
        }));
      }
    }
  };

  const removeSweetFully = (productId) => {
    const nextAssort = { ...boxAssortment };
    delete nextAssort[productId];
    setBoxAssortment(nextAssort);
  };

  // --- CALCULATORS ---
  const calculateCurrentWeight = () => {
    return Object.values(boxAssortment).reduce((sum, w) => sum + w, 0);
  };

  const currentWeight = calculateCurrentWeight();
  const weightRemaining = selectedCapacity - currentWeight;
  const isBoxFull = currentWeight === selectedCapacity;

  // Proportional pricing: (weight_added / 1000) * 1kg_price
  const calculateProportionalPrice = (product, grams) => {
    // Find the 1kg price variant
    const oneKgVariant = product.variants.find(v => v.weight === "1kg");
    const pricePerGram = oneKgVariant 
      ? oneKgVariant.price / 1000 
      : product.variants[0].price / parseInt(product.variants[0].weight); // fallback math

    return Math.round(pricePerGram * grams);
  };

  const calculateTotalPrice = () => {
    let total = 0;
    Object.entries(boxAssortment).forEach(([prodId, grams]) => {
      const product = products.find(p => p.id === prodId);
      if (product) {
        total += calculateProportionalPrice(product, grams);
      }
    });
    if (total > 0) {
      const selectedStyleObj = boxStyles.find(s => s.id === boxStyle) || boxStyles[0];
      total += selectedStyleObj.price;
    }
    return total;
  };

  const totalPrice = calculateTotalPrice();

  // Add the custom box to the e-commerce cart
  const handleAddBoxToCart = () => {
    if (!isBoxFull) return;

    // Create a sweet details description
    const itemNamesList = [];
    const boxDetailsArray = [];

    Object.entries(boxAssortment).forEach(([prodId, grams]) => {
      const product = products.find(p => p.id === prodId);
      if (product) {
        itemNamesList.push(`${grams}g ${product.name}`);
        boxDetailsArray.push({
          productId: product.id,
          name: product.name,
          weightGrams: grams,
          image: product.image
        });
      }
    });

    const boxSizeLabel = selectedCapacity >= 1000 ? `${selectedCapacity/1000}kg` : `${selectedCapacity}g`;
    
    // Virtual product representing the custom box
    const selectedStyleObj = boxStyles.find(s => s.id === boxStyle) || boxStyles[0];
    const customBoxProduct = {
      id: `custom-box-${Date.now()}`,
      name: `${selectedStyleObj.name} (${boxSizeLabel})`,
      category: "Custom Box",
      description: `Custom sweet box in [${selectedStyleObj.name}] containing: ${itemNamesList.join(', ')}`,
      image: selectedStyleObj.img, // box preview
    };

    addToCart(customBoxProduct, boxSizeLabel, totalPrice, 1, true, boxDetailsArray);
    showToast(`Your Custom ${boxSizeLabel} ${selectedStyleObj.name} has been added to the cart!`, 'success');
    
    // Clear builder and navigate to cart
    setBoxAssortment({});
    navigate('/cart');
  };

  if (loading) return <Loader fullPage size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Interactive Packaging</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Custom Sweet Box Builder
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Design your own premium gift box! Select a box size, add your favorite sweets in 50g increments, and track live weights and pricing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Sweets Picker Grid (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Step 1: Select Box Size */}
          <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-3">
            <h3 className="font-playfair font-bold text-lg text-brand-maroon flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-gold/20 text-brand-maroon flex items-center justify-center font-bold text-xs">1</span>
              <span>Select Box Capacity</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {boxSizes.map((size) => (
                <button
                  key={size.value}
                  onClick={() => handleCapacityChange(size.value)}
                  className={`p-3.5 rounded-xl border text-center font-bold text-sm transition-all cursor-pointer ${
                    selectedCapacity === size.value
                      ? 'bg-brand-maroon text-brand-ivory border-brand-maroon shadow'
                      : 'bg-white text-brand-brown border-brand-gold/20 hover:border-brand-gold'
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 1.5: Select Premium Box Design */}
          <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-3">
            <h3 className="font-playfair font-bold text-lg text-brand-maroon flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-gold/20 text-brand-maroon flex items-center justify-center font-bold text-xs">1.5</span>
              <span>Choose Premium Gift Box Style</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {boxStyles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setBoxStyle(style.id)}
                  className={`p-3.5 rounded-xl border flex gap-3 text-left transition-all cursor-pointer items-center ${
                    boxStyle === style.id
                      ? 'border-brand-maroon bg-brand-maroon/5'
                      : 'bg-white border-brand-gold/10 hover:border-brand-gold/30'
                  }`}
                >
                  <img src={style.img} alt={style.name} className="w-14 h-14 object-cover rounded-lg border border-brand-gold/10 shrink-0" />
                  <div className="min-w-0">
                    <h4 className="font-bold text-brand-brown text-xs sm:text-sm truncate">{style.name}</h4>
                    <p className="text-[10px] text-brand-brown/60 line-clamp-1 mt-0.5 font-light leading-none">{style.desc}</p>
                    <span className="text-[10px] text-brand-maroon font-bold block mt-1.5">
                      {style.price === 30 ? 'Standard (+₹30)' : `Premium (+₹${style.price})`}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Add Sweets */}
          <div className="bg-brand-card p-5 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <h3 className="font-playfair font-bold text-lg text-brand-maroon flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-gold/20 text-brand-maroon flex items-center justify-center font-bold text-xs">2</span>
              <span>Mix Your Sweets (in 50g steps)</span>
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {products.map((sweet) => {
                const grams = boxAssortment[sweet.id] || 0;
                return (
                  <div 
                    key={sweet.id}
                    className={`p-3.5 rounded-xl border flex gap-3 items-center transition-all ${
                      grams > 0 
                        ? 'border-brand-gold bg-brand-gold/5' 
                        : 'border-brand-gold/10 hover:border-brand-gold/30 bg-white'
                    }`}
                  >
                    <img src={sweet.image} alt={sweet.name} className="w-16 h-16 object-cover rounded-lg border border-brand-gold/10" />
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-brand-brown text-xs sm:text-sm truncate">{sweet.name}</h4>
                      <span className="text-[10px] text-brand-gold font-bold block">{sweet.category}</span>
                      <span className="text-[10px] text-brand-brown/60 block font-sans">
                        ₹{calculateProportionalPrice(sweet, 100)} / 100g
                      </span>
                    </div>

                    {/* Plus / Minus adjust */}
                    <div className="flex items-center gap-1.5 shrink-0 bg-brand-ivory/25 p-1 rounded-full border border-brand-gold/10">
                      <button
                        onClick={() => adjustSweetWeight(sweet.id, -50)}
                        disabled={grams === 0}
                        className="w-7 h-7 rounded-full bg-white flex items-center justify-center border border-brand-gold/15 hover:bg-brand-maroon hover:text-brand-ivory transition disabled:opacity-30 cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-brand-brown">
                        {grams}g
                      </span>
                      <button
                        onClick={() => adjustSweetWeight(sweet.id, 50)}
                        disabled={isBoxFull}
                        className="w-7 h-7 rounded-full bg-white flex items-center justify-center border border-brand-gold/15 hover:bg-brand-maroon hover:text-brand-ivory transition disabled:opacity-30 cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Side: Live Box Compilation Summary (5 cols) */}
        <div className="lg:col-span-5 bg-brand-card p-6 md:p-8 rounded-3xl border-2 border-brand-gold/25 shadow-lg space-y-6 sticky top-24">
          <h3 className="font-playfair font-bold text-2xl text-brand-maroon border-b border-brand-gold/15 pb-2 flex items-center gap-2">
            <Gift size={22} className="text-brand-gold" />
            <span>My Box Compartments</span>
          </h3>

          {/* Visual Progress Bar Capacity */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-brand-brown">
              <span>Box Weight Tally</span>
              <span className={isBoxFull ? "text-emerald-700" : "text-brand-maroon"}>
                {currentWeight}g / {selectedCapacity}g
              </span>
            </div>
            
            {/* Multi-layered custom visual progress bar */}
            <div className="w-full h-5 rounded-full bg-brand-ivory border border-brand-gold/25 overflow-hidden flex shadow-inner p-0.5">
              {Object.entries(boxAssortment).map(([prodId, grams]) => {
                const product = products.find(p => p.id === prodId);
                const widthPercent = (grams / selectedCapacity) * 100;
                if (widthPercent === 0) return null;
                
                return (
                  <div
                    key={prodId}
                    style={{ width: `${widthPercent}%` }}
                    className="h-full bg-brand-maroon border-r border-brand-gold/30 first:rounded-l-full last:rounded-r-full hover:brightness-110 transition-all duration-300"
                    title={`${product?.name}: ${grams}g`}
                  ></div>
                );
              })}
              {weightRemaining > 0 && (
                <div 
                  style={{ width: `${(weightRemaining/selectedCapacity)*100}%` }} 
                  className="h-full bg-transparent"
                ></div>
              )}
            </div>
          </div>

          {/* Compartment Items list */}
          {Object.keys(boxAssortment).length === 0 ? (
            <div className="py-12 text-center bg-brand-ivory/10 rounded-2xl border border-dashed border-brand-gold/30 flex flex-col items-center justify-center gap-3">
              <span className="text-brand-gold text-3xl">🫙</span>
              <p className="text-xs text-brand-brown/65 font-light max-w-xs">
                Your box is currently empty. Mix and add sweets from the left catalog panel to begin packaging your assortment.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-brand-gold/10 max-h-[220px] overflow-y-auto pr-1">
              {Object.entries(boxAssortment).map(([prodId, grams]) => {
                const product = products.find(p => p.id === prodId);
                if (!product) return null;
                const cost = calculateProportionalPrice(product, grams);

                return (
                  <li key={prodId} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <img src={product.image} className="w-8 h-8 object-cover rounded border" />
                      <div>
                        <span className="font-semibold text-brand-brown block">{product.name}</span>
                        <span className="text-[10px] text-brand-brown/50">{grams}g in box</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-sans font-bold text-brand-maroon">₹{cost}</span>
                      <button
                        onClick={() => removeSweetFully(prodId)}
                        className="p-1 text-brand-brown/45 hover:text-brand-maroon transition cursor-pointer"
                        title="Remove Sweet"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Pricing Tally Block */}
          {currentWeight > 0 && (
            <div className="bg-brand-ivory/25 p-4 rounded-2xl border border-brand-gold/15 space-y-2.5 text-xs text-brand-brown">
              <div className="flex justify-between">
                <span>Sweets Assortment:</span>
                <span>₹{totalPrice - (boxStyles.find(s => s.id === boxStyle)?.price || 30)}</span>
              </div>
              <div className="flex justify-between">
                <span>Packaging ({boxStyles.find(s => s.id === boxStyle)?.name || 'Box'}):</span>
                <span>₹{boxStyles.find(s => s.id === boxStyle)?.price || 30}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-brand-maroon border-t border-brand-gold/10 pt-2.5">
                <span>Total Package Cost:</span>
                <span>₹{totalPrice}</span>
              </div>
            </div>
          )}

          {/* Warnings & Help Badges */}
          {weightRemaining > 0 && currentWeight > 0 && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3.5 rounded-xl text-xs flex gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <p className="font-light leading-relaxed">
                Add another **{weightRemaining}g** of sweets to seal your box. The box must be filled to exactly 100% capacity before adding to cart.
              </p>
            </div>
          )}

          {/* Add Box to Cart Button */}
          <button
            onClick={handleAddBoxToCart}
            disabled={!isBoxFull}
            className={`w-full py-4 rounded-full font-bold text-sm shadow-xl flex items-center justify-center gap-2 transform active:scale-95 transition-all duration-300 cursor-pointer ${
              isBoxFull
                ? 'bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory'
                : 'bg-brand-brown/10 text-brand-brown/40 border border-brand-brown/15 cursor-not-allowed'
            }`}
          >
            <ShoppingBag size={18} />
            <span>{isBoxFull ? "Seal Box & Add to Cart" : "Fill Box to Add"}</span>
          </button>

        </div>

      </div>
    </div>
  );
};

export default BoxBuilderPage;
