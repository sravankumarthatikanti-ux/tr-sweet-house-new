import React, { Component } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an active runtime crash:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-brand-ivory flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white p-8 rounded-3xl border-2 border-brand-gold/20 shadow-xl space-y-6">
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center mx-auto shadow-inner">
              <ShieldAlert size={32} />
            </div>
            
            <h2 className="font-playfair font-bold text-2xl text-brand-maroon">Unexpected Sweet Crash</h2>
            
            <p className="text-xs text-brand-brown/75 leading-relaxed font-light">
              We encountered an unexpected technical glitch in our digital kitchen. Do not worry—your orders and balances remain perfectly safe.
            </p>

            <button
              onClick={this.handleReset}
              className="w-full py-3 bg-brand-maroon hover:bg-brand-gold hover:text-brand-maroon text-brand-ivory rounded-xl font-bold text-xs shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Return to Homepage</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
