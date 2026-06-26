import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  CheckCircle2, Clock, Truck, Package, Box, 
  MapPin, Phone, Download, ArrowLeft, AlertCircle, XCircle 
} from 'lucide-react';
import QRCode from 'qrcode';
import { dbService } from '../services/db';
import Loader from '../components/shared/Loader';
import { generateInvoicePDF } from '../services/invoice';
import { useCart } from '../context/CartContext';

export const OrderTrackingPage = () => {
  const { orderId } = useParams();
  const { showToast } = useCart();
  
  // States
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState(false);

  const qrCanvasRef = useRef(null);

  const loadOrder = async () => {
    try {
      const data = await dbService.getOrderById(orderId);
      setOrder(data);

      // Compile QR code of current tracking page URL
      if (data) {
        const currentUrl = window.location.href;
        const qrDataUrl = await QRCode.toDataURL(currentUrl, {
          width: 150,
          margin: 2,
          color: {
            dark: '#7B1113', // Brand Maroon
            light: '#FFF8E7' // Brand Ivory
          }
        });
        setQrCodeUrl(qrDataUrl);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const handleDownloadInvoice = () => {
    if (!order) return;
    generateInvoicePDF(order);
  };

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel your sweet order? This action cannot be undone.")) {
      return;
    }
    
    setCancelLoading(true);
    try {
      const success = await dbService.cancelOrder(orderId);
      if (success) {
        setCancelSuccess(true);
        showToast("Your sweet order has been cancelled successfully.", "success");
        // Reload order
        loadOrder();
      } else {
        showToast("Order cancellation failed. The kitchen may have already started preparing your sweets.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Error cancelling order.", "error");
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) return <Loader fullPage size="lg" />;

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 bg-brand-card border border-brand-gold/15 rounded-2xl text-center space-y-4">
        <AlertCircle size={40} className="text-brand-maroon mx-auto" />
        <h2 className="font-playfair text-xl font-bold">Order Not Found</h2>
        <p className="text-xs text-brand-brown/70 leading-relaxed">
          The order ID **{orderId}** could not be located in our systems.
        </p>
        <Link to="/products" className="inline-block bg-brand-maroon text-brand-ivory px-6 py-2 rounded-full text-xs font-bold shadow">
          Browse Sweet Catalog
        </Link>
      </div>
    );
  }

  // Visual Timeline Status Map
  const statuses = ["Pending", "Preparing", "Ready", "Delivered"];
  
  // Normalize current order status for index mapping
  let normalizedStatus = order.status;
  if (order.status === "Order Placed" || order.status === "Accepted") {
    normalizedStatus = "Pending";
  } else if (order.status === "Packed" || order.status === "Out For Delivery") {
    normalizedStatus = "Ready";
  }
  const currentIdx = statuses.indexOf(normalizedStatus);

  const getStatusIcon = (statusName, isActive, isCompleted) => {
    const size = 22;
    const activeColor = "text-brand-maroon";
    const completedColor = "text-emerald-700";
    const inactiveColor = "text-brand-brown/30";

    const color = isCompleted ? completedColor : isActive ? activeColor : inactiveColor;

    switch (statusName) {
      case "Pending": return <Clock size={size} className={color} />;
      case "Preparing": return <Box size={size} className={color} />;
      case "Ready": return <Package size={size} className={color} />;
      case "Delivered": return <CheckCircle2 size={size} className={color} />;
      default: return <Clock size={size} className={color} />;
    }
  };

  const isCancelled = order.status === "Cancelled";
  
  // Order cancellation policy: only allowed in Placed, Accepted, or Pending stages
  const canCancel = !isCancelled && (order.status === "Order Placed" || order.status === "Accepted" || order.status === "Pending");

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Back Button */}
      <Link 
        to="/products"
        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-maroon hover:text-brand-gold transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        <span>Continue Shopping</span>
      </Link>

      {/* Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Real-Time Tracker</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Track Your Sweet Package
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Verify your sweet package status and download your tax invoice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Timeline & Items Details (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Visual Timeline Card */}
          <div className="bg-brand-card p-6 md:p-8 rounded-2xl border border-brand-gold/15 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-brand-gold/10 pb-3 flex-wrap gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-brand-gold">Order Tracking ID</span>
                <h3 className="font-sans font-extrabold text-xl text-brand-maroon">{order.id}</h3>
              </div>
              <span className={`px-4 py-1 rounded-full text-xs font-bold border shadow-sm ${
                isCancelled 
                  ? 'bg-rose-100 text-rose-800 border-rose-200' 
                  : order.status === 'Delivered' 
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                    : 'bg-brand-gold/15 text-brand-maroon border-brand-gold/25 animate-pulse'
              }`}>
                {order.status}
              </span>
            </div>

            {isCancelled ? (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-5 rounded-xl text-xs flex gap-2.5 items-start">
                <XCircle size={20} className="shrink-0 text-rose-600 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Order Cancelled</h4>
                  <p className="font-light mt-1">This order has been cancelled and sweet stock has been restored to the kitchen. Payment refunds, if any, will be processed back within 3-5 business days.</p>
                </div>
              </div>
            ) : (
              /* Timeline Stepper */
              <div className="relative pt-4 pb-2">
                {/* Horizontal connector line on desktop, vertical on mobile */}
                <div className="absolute top-[34px] left-[19px] md:left-6 right-[19px] md:right-6 h-[2px] bg-brand-gold/15 -z-0 hidden md:block"></div>
                {/* Active progress bar overlay */}
                <div 
                  style={{ width: `${(currentIdx / (statuses.length - 1)) * 100}%` }}
                  className="absolute top-[34px] left-6 h-[2px] bg-emerald-700 -z-0 hidden md:block transition-all duration-1000"
                ></div>

                <div className="grid grid-cols-1 md:grid-cols-6 gap-6 md:gap-2 relative z-10">
                  {statuses.map((statusName, idx) => {
                    const isCompleted = currentIdx > idx;
                    const isActive = currentIdx === idx;
                    
                    return (
                      <div key={statusName} className="flex md:flex-col items-center text-center gap-3 md:gap-2">
                        {/* Dot indicator */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-sm shrink-0 transition-all duration-300 ${
                          isCompleted 
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-800' 
                            : isActive 
                              ? 'bg-brand-maroon border-brand-maroon text-brand-ivory ring-4 ring-brand-gold/20' 
                              : 'bg-white border-brand-gold/15 text-brand-brown/40'
                        }`}>
                          {getStatusIcon(statusName, isActive, isCompleted)}
                        </div>
                        
                        {/* Label */}
                        <div className="text-left md:text-center">
                          <span className={`block text-xs font-bold leading-tight ${
                            isActive ? 'text-brand-maroon' : isCompleted ? 'text-emerald-700' : 'text-brand-brown/40'
                          }`}>
                            {statusName}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sweet Itemizations Card */}
          <div className="bg-brand-card p-6 md:p-8 rounded-2xl border border-brand-gold/15 shadow-sm space-y-4">
            <h3 className="font-playfair font-bold text-xl text-brand-brown border-b border-brand-gold/10 pb-2">
              Itemized Sweet Packages
            </h3>
            <ul className="divide-y divide-brand-gold/10">
              {order.items.map((item, idx) => (
                <li key={idx} className="py-3.5 flex justify-between items-center text-xs sm:text-sm text-brand-brown">
                  <div className="flex items-center gap-3">
                    <img src={item.image} className="w-10 h-10 object-cover rounded-lg border border-brand-gold/10" />
                    <div>
                      <span className="font-bold block">{item.name}</span>
                      <span className="text-[10px] text-brand-brown/50">Variant: {item.weight}</span>
                    </div>
                  </div>
                  <div className="text-right font-sans font-bold">
                    <span>₹{item.price} x {item.quantity} = </span>
                    <span className="text-brand-maroon font-extrabold">₹{item.price * item.quantity}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Right Side: QR Scanner Target & Invoice Downloader (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* QR Code Card */}
          <div className="bg-brand-card p-6 rounded-2xl border-2 border-brand-gold/25 shadow-lg flex flex-col items-center text-center space-y-4">
            <h4 className="font-playfair font-bold text-lg text-brand-maroon border-b border-brand-gold/15 pb-1.5 w-full">
              QR Order Ticket
            </h4>
            
            {qrCodeUrl ? (
              <div className="p-3 bg-brand-ivory rounded-xl border border-brand-gold/35 shadow-inner">
                <img src={qrCodeUrl} alt="Order QR Ticket" className="w-36 h-36" />
              </div>
            ) : (
              <div className="w-36 h-36 bg-brand-ivory rounded-xl border animate-pulse"></div>
            )}

            <p className="text-[10px] text-brand-brown/70 leading-relaxed font-light max-w-[200px]">
              Scan this QR code on any mobile device to immediately view this order tracking dashboard.
            </p>
          </div>

          {/* Billing Summary & Invoice Download */}
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/15 shadow-sm space-y-5">
            <h4 className="font-playfair font-bold text-lg text-brand-maroon border-b border-brand-gold/10 pb-1.5">
              Billing Summary
            </h4>
            
            <div className="space-y-2 text-xs text-brand-brown">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{order.subtotal}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>Deductions:</span>
                  <span>- ₹{order.discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charges:</span>
                <span>{order.deliveryCharges === 0 ? 'FREE' : `₹${order.deliveryCharges}`}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-brand-maroon border-t border-brand-gold/10 pt-2">
                <span>Total Amount:</span>
                <span>₹{order.totalAmount}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-3">
              {/* PDF Download Button */}
              <button
                onClick={handleDownloadInvoice}
                className="w-full py-3 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory border border-brand-maroon rounded-full font-bold text-xs shadow hover:scale-103 transform transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download size={14} />
                <span>Download Tax Invoice PDF</span>
              </button>

              {/* Cancel Order Button */}
              {canCancel && (
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelLoading}
                  className="w-full py-3 bg-transparent hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-300 rounded-full font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <XCircle size={14} />
                  <span>{cancelLoading ? 'Cancelling...' : 'Cancel Order'}</span>
                </button>
              )}

              {/* Preparation locked notice */}
              {!canCancel && !isCancelled && order.status !== 'Delivered' && (
                <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-[10px] text-amber-800 font-light flex gap-1.5">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>Your sweets are currently in production or dispatched. Cancellation is locked.</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrderTrackingPage;
