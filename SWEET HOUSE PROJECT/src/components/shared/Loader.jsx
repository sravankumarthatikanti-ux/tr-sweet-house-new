import React from 'react';

export const Loader = ({ fullPage = false, size = "md" }) => {
  const sizeClasses = {
    sm: "w-6 h-6 border-2",
    md: "w-12 h-12 border-4",
    lg: "w-20 h-20 border-8"
  };

  const containerClasses = fullPage 
    ? "fixed inset-0 z-50 flex items-center justify-center bg-brand-ivory/80 backdrop-blur-sm"
    : "flex flex-col items-center justify-center p-8";

  return (
    <div className={containerClasses}>
      <div className="relative flex items-center justify-center">
        {/* Outer Glowing Gold Ring */}
        <div className={`absolute rounded-full border-t-transparent border-r-transparent border-brand-gold animate-spin ${
          size === 'sm' ? 'w-8 h-8 border' : size === 'md' ? 'w-16 h-16 border-2' : 'w-24 h-24 border-4'
        }`}></div>
        
        {/* Inner Rich Maroon Spinner */}
        <div className={`rounded-full border-b-transparent border-l-transparent border-brand-maroon animate-spin ${sizeClasses[size]}`}></div>
        
        {/* Center Golden Core */}
        <div className={`absolute rounded-full bg-brand-gold animate-pulse ${
          size === 'sm' ? 'w-2 h-2' : size === 'md' ? 'w-4 h-4' : 'w-6 h-6'
        }`}></div>
      </div>
      {fullPage && (
        <p className="mt-6 font-playfair font-semibold text-lg text-brand-maroon tracking-wider animate-pulse">
          TR SWEET HOUSE
        </p>
      )}
    </div>
  );
};

export default Loader;
