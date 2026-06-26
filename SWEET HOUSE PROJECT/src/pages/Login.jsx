import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ShieldCheck, ArrowRight, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { isFirebaseEnabled } from '../services/firebase';
import Loader from '../components/shared/Loader';
import AnimatedSweetBackground from '../components/shared/AnimatedSweetBackground';

const Login = () => {
  const { login, loginWithGoogle, currentUser } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectPath = redirectTarget ? `/${redirectTarget}` : '/';

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'admin') {
        navigate('/admin-dashboard', { replace: true });
      } else {
        navigate(redirectPath, { replace: true });
      }
    }
  }, [currentUser, navigate, redirectPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    if (!isValidEmail(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      if (user?.role === 'admin') {
        showToast('Admin access granted. Redirecting...', 'success');
        navigate('/admin-dashboard', { replace: true });
      } else {
        showToast('Welcome back! Redirecting to your sweet shop.', 'success');
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      console.error(err);
      const message = err?.message || 'Login failed. Check your credentials or try again.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      showToast(`Welcome back, ${user.displayName || 'sweet customer'}!`, 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error(err);
      const message = err?.message || 'Google login is not available right now.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = useMemo(() => {
    if (!password) return 'Enter a strong password';
    const lengthScore = Math.min(password.length / 8, 1);
    const varietyScore = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/].reduce((count, regex) => count + (regex.test(password) ? 1 : 0), 0) / 4;
    const score = Math.round((lengthScore + varietyScore) * 50);
    if (score < 40) return 'Weak password';
    if (score < 70) return 'Good password';
    return 'Strong password';
  }, [password]);

  return (
    <AnimatedSweetBackground>
      <div className="w-full max-w-7xl px-4 py-10 sm:py-14 mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
          <div className="rounded-[36px] overflow-hidden border border-brand-gold/20 bg-brand-maroon/5 shadow-2xl shadow-brand-maroon/10 p-8 sm:p-10 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,223,156,0.28),_transparent_28%)] pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(128,44,11,0.14),_transparent_38%)] pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full justify-between gap-8">
              <div className="rounded-[32px] bg-brand-ivory/90 border border-brand-gold/20 p-7 shadow-inner shadow-brand-gold/10">
                <p className="text-[11px] uppercase tracking-[0.32em] text-brand-gold font-bold mb-4">Welcome to TR Sweet House</p>
                <h1 className="text-4xl md:text-5xl font-playfair font-black text-brand-maroon leading-tight">Premium signin, perfected for discerning sweet shoppers.</h1>
                <p className="mt-5 text-sm md:text-base text-brand-brown/75 max-w-xl leading-7">
                  Secure email and password access, dedicated admin routes, and a premium login experience designed for fast checkout and reliable account protection.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[28px] bg-brand-ivory/90 border border-brand-gold/20 p-6 shadow-sm">
                  <h2 className="text-sm uppercase tracking-[0.3em] text-brand-maroon font-bold mb-3">Customer first</h2>
                  <p className="text-sm text-brand-brown/75">Use your secure account to save favorites, access order history, and enjoy instant checkout.</p>
                </div>
                <div className="rounded-[28px] bg-brand-ivory/90 border border-brand-gold/20 p-6 shadow-sm">
                  <h2 className="text-sm uppercase tracking-[0.3em] text-brand-maroon font-bold mb-3">Admin access</h2>
                  <p className="text-sm text-brand-brown/75">Administrators should sign in through the separate admin portal for protected management flows.</p>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[36px] bg-brand-card border border-brand-gold/20 p-8 shadow-xl shadow-brand-maroon/10"
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/20 bg-brand-ivory/90 px-4 py-2 text-[11px] uppercase tracking-[0.32em] font-bold text-brand-maroon">
                <ShieldCheck size={16} className="text-brand-gold" />
                Secure Login
              </div>
              <h2 className="mt-6 text-3xl font-playfair font-black text-brand-brown">Email & Password Access</h2>
              <p className="mt-3 text-sm text-brand-brown/70">Enter your credentials below to continue shopping or manage store operations.</p>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-3xl text-xs font-semibold flex items-start gap-2 mb-5">
                <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2 text-left">
                <label className="block text-[10px] uppercase tracking-[0.28em] text-brand-brown/70 font-bold">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/60" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-3xl border border-brand-gold/20 bg-brand-ivory/90 px-14 py-4 text-sm text-brand-brown outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20"
                  />
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="block text-[10px] uppercase tracking-[0.28em] text-brand-brown/70 font-bold">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/60" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-3xl border border-brand-gold/20 bg-brand-ivory/90 px-14 py-4 text-sm text-brand-brown outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-brown/70 hover:text-brand-maroon"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-[11px] text-brand-brown/70">{passwordStrength}</p>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full rounded-3xl bg-brand-maroon text-brand-cream py-4 font-bold uppercase tracking-[0.15em] shadow-lg shadow-brand-maroon/15 hover:bg-brand-gold hover:text-brand-maroon transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </motion.button>
            </form>

            <div className="mt-6 space-y-4">
              {isFirebaseEnabled ? (
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full rounded-3xl border border-brand-gold/20 bg-brand-ivory/90 py-3 font-semibold text-sm text-brand-brown shadow-sm hover:border-brand-gold hover:bg-brand-gold/5 transition"
                >
                  Sign in with Google
                </button>
              ) : (
                <div className="rounded-3xl border border-brand-gold/20 bg-brand-ivory/90 py-3 text-center text-sm text-brand-brown/70 shadow-sm">
                  Google sign-in is available when Firebase is configured.
                </div>
              )}

              <div className="text-center text-xs text-brand-brown/60 space-y-2">
                <p>
                  <Link to="/forgot-password" className="font-semibold text-brand-maroon hover:text-brand-gold">Forgot password?</Link>
                </p>
                <p>
                  New to TR Sweet House? <Link to="/register" className="font-semibold text-brand-maroon hover:text-brand-gold">Create account</Link>
                </p>
                <p>
                  Need admin access? <Link to="/admin-login" className="font-semibold text-brand-maroon hover:text-brand-gold">Admin login</Link>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatedSweetBackground>
  );
};

export default Login;
