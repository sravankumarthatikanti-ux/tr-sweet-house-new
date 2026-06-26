import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ShieldCheck, ArrowRight, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/shared/Loader';
import AnimatedSweetBackground from '../components/shared/AnimatedSweetBackground';

const AdminLogin = () => {
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser && currentUser.role === 'admin') {
      navigate('/admin-dashboard', { replace: true });
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      if (user?.role === 'admin') {
        navigate('/admin-dashboard', { replace: true });
      } else {
        navigate('/unauthorized', { replace: true });
      }
    } catch (err) {
      console.error(err);
      setError(err?.message || 'Unable to sign in. Verify your admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedSweetBackground>
      <div className="w-full max-w-6xl mx-auto px-4 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.9fr] gap-10 items-center">
          <div className="relative overflow-hidden rounded-[36px] border border-brand-gold/20 bg-brand-maroon/5 shadow-2xl shadow-brand-maroon/10 px-8 py-10 lg:px-12 lg:py-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(246,191,67,0.16),_transparent_36%)] pointer-events-none"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(138,43,33,0.12),_transparent_34%)] pointer-events-none"></div>
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-3 rounded-full border border-brand-gold/30 bg-brand-cream/90 px-4 py-2 text-[11px] uppercase tracking-widest text-brand-maroon font-bold shadow-sm">
                <ShieldCheck size={16} className="text-brand-gold" />
                Admin Access Only
              </div>
              <h1 className="mt-8 text-4xl md:text-5xl font-playfair font-black text-brand-maroon leading-tight">TR Sweet House Admin Portal</h1>
              <p className="mt-6 text-sm md:text-base text-brand-brown/80 max-w-lg leading-7">
                Sign in with your organization credentials to manage special orders, inventory, and premium customer requests.
              </p>
              <div className="mt-10 grid gap-4 text-sm text-brand-chocolate/80">
                <div className="rounded-3xl border border-brand-gold/15 bg-brand-ivory/80 p-5 shadow-inner">
                  <p className="font-semibold text-brand-maroon">Secure Admin Rules</p>
                  <ul className="mt-3 space-y-2 list-disc pl-5">
                    <li>Keep admin access private and do not share credentials.</li>
                    <li>Admin routes are protected separately from customer shopping.</li>
                    <li>Log out after every administrative session.</li>
                  </ul>
                </div>
                <p className="text-xs uppercase tracking-[0.28em] font-bold text-brand-gold/80">Only use this page if you manage store operations</p>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="bg-brand-card rounded-[36px] border border-brand-gold/20 p-8 shadow-xl shadow-brand-maroon/10 relative z-10"
          >
            <div className="text-center mb-8">
              <p className="text-[10px] uppercase tracking-[0.32em] text-brand-gold font-bold mb-3">Admin Login</p>
              <h2 className="text-3xl font-playfair font-black text-brand-brown">Secure Access</h2>
              <p className="mt-3 text-sm text-brand-brown/70">Enter your administrative email and password to continue.</p>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-3xl text-xs font-semibold flex items-start gap-2 mb-6">
                <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <Loader size="md" />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2 text-left">
                  <label className="block text-[10px] uppercase tracking-[0.35em] text-brand-brown/70 font-bold">Admin Email</label>
                  <div className="relative group">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/50" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@trsweethouse.com"
                      className="w-full rounded-3xl border border-brand-gold/20 bg-brand-ivory/80 px-12 py-3 text-sm text-brand-brown outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/30"
                    />
                  </div>
                </div>

                <div className="space-y-2 text-left">
                  <label className="block text-[10px] uppercase tracking-[0.35em] text-brand-brown/70 font-bold">Password</label>
                  <div className="relative group">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/50" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your secure password"
                      className="w-full rounded-3xl border border-brand-gold/20 bg-brand-ivory/80 px-12 py-3 text-sm text-brand-brown outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/30"
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full rounded-3xl bg-brand-maroon text-brand-cream py-3.5 font-bold uppercase tracking-[0.18em] shadow-lg shadow-brand-maroon/20 hover:bg-brand-gold hover:text-brand-maroon transition-colors duration-300 flex items-center justify-center gap-2"
                >
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </motion.button>
              </form>
            )}

            <div className="mt-6 text-center text-xs text-brand-brown/60">
              <p>If you are a customer, use the standard <Link to="/login" className="font-bold text-brand-maroon hover:text-brand-gold">customer login</Link> instead.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatedSweetBackground>
  );
};

export default AdminLogin;
