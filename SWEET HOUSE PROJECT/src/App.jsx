import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { CartProvider } from './context/CartContext';
import { ContactProvider } from './context/ContactContext';

// Shared Layout Components
import Navbar from './components/shared/Navbar';
import Footer from './components/shared/Footer';
import Loader from './components/shared/Loader';
import ContactPanel from './components/shared/ContactPanel';
import ContactFloatingButtons from './components/shared/ContactFloatingButtons';

// Pages
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import BoxBuilderPage from './pages/BoxBuilderPage';
import BulkOrderPage from './pages/BulkOrderPage';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import OrderTrackingPage from './pages/OrderTrackingPage';
import About from './pages/About';
import FAQ from './pages/FAQ';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import CustomerDashboard from './pages/CustomerDashboard';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import AdminLogin from './pages/AdminLogin';

// Dashboard & Panels
import AdminDashboard from './pages/AdminDashboard';

// Unauthorized Fallback
const UnauthorizedPage = () => (
  <div className="min-h-screen bg-brand-ivory flex flex-col items-center justify-center p-6 text-center">
    <h1 className="text-4xl font-playfair font-bold text-brand-maroon mb-4">Access Denied</h1>
    <p className="text-brand-brown/80 mb-6 max-w-md">
      You do not have permission to view this page. If you are an administrator, please log in with your admin credentials.
    </p>
    <Navigate to="/login" replace />
  </div>
);

// --- SCROLL TO TOP ROUTE TRIGGER ---
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // If navigating to home page with a hash, let the navbar handle the scroll
    if (pathname === '/' && hash) return;
    
    // Otherwise scroll to top
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

// --- CUSTOMER ROUTE GUARD ---
const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) return <Loader fullPage size="lg" />;

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== 'customer') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// --- ADMIN ROUTE GUARD ---
const AdminRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) return <Loader fullPage size="lg" />;

  if (!currentUser) {
    return <Navigate to="/admin-login" replace />;
  }

  if (currentUser.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// --- CORE LAYOUT WRAPPER ---
const Layout = ({ children }) => {
  const { settings } = useSettings();
  const spacerClass = settings?.festivalDiscountEnabled ? 'h-[116px]' : 'h-[80px]';
  return (
    <div className="min-h-screen flex flex-col bg-brand-ivory text-brand-brown">
      <Navbar />
      {/* Spacer to push content below fixed navbar */}
      <div className={spacerClass}></div>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export const App = () => {
  return (
    <AuthProvider>
      <SettingsProvider>
        <CartProvider>
          <ContactProvider>
            <Router>
              <ScrollToTop />
              <ContactFloatingButtons />
              <ContactPanel />
              <Routes>
              {/* PUBLIC ROUTES (With Layout) */}
              <Route path="/" element={<Layout><Home /></Layout>} />
              <Route path="/products" element={<Layout><Products /></Layout>} />
              <Route path="/product/:id" element={<Layout><ProductDetails /></Layout>} />
              <Route path="/box-builder" element={<Layout><BoxBuilderPage /></Layout>} />
              <Route path="/bulk-order" element={<Layout><BulkOrderPage /></Layout>} />
              <Route path="/about" element={<Layout><About /></Layout>} />
              <Route path="/faq" element={<Layout><FAQ /></Layout>} />
              <Route path="/privacy" element={<Layout><PrivacyPolicy /></Layout>} />
              <Route path="/terms" element={<Layout><TermsConditions /></Layout>} />
              
              {/* AUTH ROUTES (No Layout, custom designs) */}
              <Route path="/login" element={<Login />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* PROTECTED CUSTOMER ROUTES (With Layout) */}
              <Route path="/cart" element={<Layout><CartPage /></Layout>} />
              <Route 
                path="/checkout" 
                element={
                  <ProtectedRoute>
                    <Layout><Checkout /></Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/track/:orderId" 
                element={
                  <ProtectedRoute>
                    <Layout><OrderTrackingPage /></Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Layout><CustomerDashboard /></Layout>
                  </ProtectedRoute>
                } 
              />

              {/* PROTECTED ADMIN ROUTES (No shared client Layout, uses Admin Sidebar) */}
              <Route 
                path="/admin/*" 
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                } 
              />
              <Route 
                path="/admin-dashboard" 
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                } 
              />

              {/* FALLBACK REDIRECT */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Router>
          </ContactProvider>
        </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  );
};

export default App;
