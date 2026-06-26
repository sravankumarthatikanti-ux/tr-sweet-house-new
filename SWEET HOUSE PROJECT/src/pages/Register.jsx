import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Lock, Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Loader from '../components/shared/Loader';
import AnimatedSweetBackground from '../components/shared/AnimatedSweetBackground';

export const Register = () => {
  const { register } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const passwordStrength = useMemo(() => {
    if (!password) return 'Create a strong password with letters, numbers, and symbols.';
    const lengthScore = Math.min(password.length / 8, 1);
    const varietyScore = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/].reduce((count, regex) => count + (regex.test(password) ? 1 : 0), 0) / 4;
    const score = Math.round((lengthScore + varietyScore) * 50);
    if (score < 40) return 'Weak password — add uppercase, numbers, or symbols.';
    if (score < 70) return 'Good password — almost ready.';
    return 'Strong password — ready for sweet account protection.';
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all required fields.');
      showToast('Please complete all fields.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      showToast('Passwords do not match.', 'error');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    setLoading(true);
    try {
      await register(email.trim(), password, name.trim());
      showToast('Account created successfully. Welcome!', 'success');
      navigate(redirectTarget ? `/${redirectTarget}` : '/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      const message = err?.message || 'Failed to create account. Email may already be registered.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedSweetBackground>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -4 }}
        className="w-full max-w-md bg-brand-card rounded-3xl border-2 border-brand-gold/20 p-8 shadow-xl relative z-10 space-y-6 hover:border-brand-gold/40 transition-all duration-500 luxury-card-glow"
      >
        <div className="text-center flex flex-col items-center">
          <Link to="/" className="inline-flex flex-col items-center gap-1.5 group">
            <div className="relative mb-1">
              <div className="absolute inset-0 -m-1 rounded-full border border-dashed border-brand-gold/45 animate-[spin_10s_linear_infinite]" />
              <div className="w-11 h-11 rounded-full bg-brand-gold flex items-center justify-center border border-brand-maroon/10 shadow animate-pulse">
                <Sparkles size={20} className="text-brand-maroon" />
              </div>
            </div>
            <span className="font-playfair font-black text-xl text-brand-maroon tracking-wider animate-[pulse_2.5s_ease-in-out_infinite]">TR SWEET HOUSE</span>
          </Link>
          <h2 className="font-playfair font-bold text-2xl text-brand-brown mt-3">Create Account</h2>
          <p className="text-[10px] uppercase text-brand-gold font-bold tracking-widest mt-1">Join the royal sweet family</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs font-semibold flex items-start gap-2">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <Loader size="md" />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] font-bold uppercase text-brand-brown/70">Full Name *</label>
              <div className="relative flex items-center group">
                <User size={16} className="absolute left-3.5 text-brand-brown/55 group-focus-within:translate-x-1 transition-transform duration-300" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-gold/20 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/30 outline-none text-sm bg-brand-ivory/10 transition-all duration-300 shadow-inner focus:shadow-gold-luxury"
                  placeholder="e.g. Ananya Sharma"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[10px] font-bold uppercase text-brand-brown/70">Email Address *</label>
              <div className="relative flex items-center group">
                <Mail size={16} className="absolute left-3.5 text-brand-brown/55 group-focus-within:translate-x-1 transition-transform duration-300" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-gold/20 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/30 outline-none text-sm bg-brand-ivory/10 transition-all duration-300 shadow-inner focus:shadow-gold-luxury"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[10px] font-bold uppercase text-brand-brown/70">Password *</label>
              <div className="relative flex items-center group">
                <Lock size={16} className="absolute left-3.5 text-brand-brown/55 group-focus-within:translate-x-1 transition-transform duration-300" />
                <input
                  type="password"
                  required
                  value={password}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-gold/20 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/30 outline-none text-sm bg-brand-ivory/10 transition-all duration-300 shadow-inner focus:shadow-gold-luxury"
                  placeholder="Min. 6 characters"
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <p className="text-[11px] text-brand-brown/70">{passwordStrength}</p>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[10px] font-bold uppercase text-brand-brown/70">Confirm Password *</label>
              <div className="relative flex items-center group">
                <Lock size={16} className="absolute left-3.5 text-brand-brown/55 group-focus-within:translate-x-1 transition-transform duration-300" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-gold/20 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/30 outline-none text-sm bg-brand-ivory/10 transition-all duration-300 shadow-inner focus:shadow-gold-luxury"
                  placeholder="••••••••"
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="btn-shine w-full py-3.5 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Register Account</span>
              <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform duration-300" />
            </motion.button>
          </form>
        )}

        <div className="text-center text-xs text-brand-brown/70 pt-2 border-t border-brand-gold/10">
          <span>Already have an account? </span>
          <Link to="/login" className="font-bold text-brand-maroon hover:text-brand-gold hover:underline">
            Login Here &rarr;
          </Link>
        </div>
      </motion.div>
    </AnimatedSweetBackground>
  );
};

export default Register;
