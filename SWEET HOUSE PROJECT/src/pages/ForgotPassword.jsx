import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Sparkles, ArrowRight, ShieldCheck, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/shared/Loader';
import AnimatedSweetBackground from '../components/shared/AnimatedSweetBackground';

export const ForgotPassword = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError("Please provide your email address.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to submit request. Verify your email address.");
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
        
        {/* Brand Header */}
        <div className="text-center flex flex-col items-center">
          <Link to="/" className="inline-flex flex-col items-center gap-1.5 group">
            {/* Pulsing & Glowing Logo container */}
            <div className="relative mb-1">
              {/* Dash border rotating around logo */}
              <div className="absolute inset-0 -m-1 rounded-full border border-dashed border-brand-gold/45 animate-[spin_10s_linear_infinite]"></div>
              
              <div className="w-11 h-11 rounded-full bg-brand-gold flex items-center justify-center border border-brand-maroon/10 shadow animate-pulse">
                <Sparkles size={20} className="text-brand-maroon" />
              </div>
            </div>
            <span className="font-playfair font-black text-xl text-brand-maroon tracking-wider animate-[pulse_2.5s_ease-in-out_infinite]">TR SWEET HOUSE</span>
          </Link>
          <h2 className="font-playfair font-bold text-2xl text-brand-brown mt-3">Reset Password</h2>
          <p className="text-[10px] uppercase text-brand-gold font-bold tracking-widest mt-1">Recover your sweet account access</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs font-semibold flex items-start gap-2">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center space-y-3">
            <ShieldCheck size={40} className="text-emerald-600 mx-auto animate-bounce" />
            <h4 className="font-playfair font-bold text-lg">Reset Link Dispatched!</h4>
            <p className="text-xs text-emerald-700/80 font-light leading-relaxed">
              We have sent a secure password reset link to **{email}**. Please inspect your inbox (and spam folder) to reset your credentials.
            </p>
            <Link 
              to="/login"
              className="inline-block bg-brand-maroon text-brand-ivory px-6 py-2 rounded-full text-xs font-bold shadow mt-2"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          /* Form block */
          <div className="space-y-4">
            <p className="text-xs text-brand-brown/75 font-light leading-relaxed text-center">
              Provide your registered email address below. We will send a secure link to reset your account credentials immediately.
            </p>
            
            {loading ? (
              <Loader size="md" />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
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

                {/* Submit */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="btn-shine w-full py-3.5 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <span>Dispatched Reset Link</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                </motion.button>
              </form>
            )}
          </div>
        )}

        {/* Return link */}
        {!submitted && (
          <div className="text-center text-xs text-brand-brown/70 pt-2 border-t border-brand-gold/10">
            <Link to="/login" className="font-bold text-brand-maroon hover:text-brand-gold hover:underline">
              &larr; Return to Account Login
            </Link>
          </div>
        )}

      </motion.div>
    </AnimatedSweetBackground>
  );
};

export default ForgotPassword;
