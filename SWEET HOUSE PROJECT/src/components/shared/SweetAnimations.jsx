import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useSettings } from '../../context/SettingsContext';

// --- PREMIUM SVG SWEET DEFINITIONS ---

const SaffronLadduSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 md:w-16 md:h-16 drop-shadow-md select-none">
    <circle cx="50" cy="50" r="38" fill="url(#ladduGrad)" />
    {/* Textured specks */}
    <circle cx="38" cy="35" r="2.5" fill="#E65100" opacity="0.6" />
    <circle cx="45" cy="42" r="3" fill="#E65100" opacity="0.5" />
    <circle cx="55" cy="32" r="2" fill="#E65100" opacity="0.7" />
    <circle cx="62" cy="45" r="3" fill="#E65100" opacity="0.6" />
    <circle cx="48" cy="55" r="2.5" fill="#E65100" opacity="0.5" />
    <circle cx="38" cy="48" r="2" fill="#E65100" opacity="0.5" />
    {/* Pistachio slice garnish */}
    <ellipse cx="50" cy="30" rx="6" ry="3" fill="#81C784" transform="rotate(-15 50 30)" />
    <ellipse cx="48" cy="30" rx="3" ry="1.5" fill="#4CAF50" transform="rotate(-15 48 30)" />
    <defs>
      <radialGradient id="ladduGrad" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFF176" />
        <stop offset="60%" stopColor="#FFA000" />
        <stop offset="100%" stopColor="#E65100" />
      </radialGradient>
    </defs>
  </svg>
);

const KajuKatliSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 md:w-16 md:h-16 drop-shadow-md select-none">
    {/* Diamond Katli Shape */}
    <polygon points="50,15 85,50 50,85 15,50" fill="url(#katliGrad)" stroke="#B0BEC5" strokeWidth="0.5" />
    {/* Edible silver foil texture overlay */}
    <path d="M22,50 L40,32 L35,54 L52,40 L60,55 L75,45" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.7" strokeLinecap="round" />
    <path d="M42,22 L55,38 L48,55 L65,65" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
    <defs>
      <linearGradient id="katliGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ECEFF1" />
        <stop offset="35%" stopColor="#CFD8DC" />
        <stop offset="70%" stopColor="#B0BEC5" />
        <stop offset="100%" stopColor="#90A4AE" />
      </linearGradient>
    </defs>
  </svg>
);

const GulabJamunSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 md:w-16 md:h-16 drop-shadow-md select-none">
    <circle cx="50" cy="50" r="36" fill="url(#jamunGrad)" />
    {/* Shiny syrup reflection */}
    <path d="M30,30 Q45,22 62,32" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.25" />
    {/* Silver leaf specks */}
    <polygon points="45,45 50,42 48,47" fill="#ECEFF1" opacity="0.9" />
    <polygon points="35,55 38,53 36,57" fill="#ECEFF1" opacity="0.8" />
    <defs>
      <radialGradient id="jamunGrad" cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#8D6E63" />
        <stop offset="45%" stopColor="#4E342E" />
        <stop offset="85%" stopColor="#3E2723" />
        <stop offset="100%" stopColor="#1A0C0A" />
      </radialGradient>
    </defs>
  </svg>
);

const ConcentricJalebiSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 md:w-16 md:h-16 drop-shadow-md select-none">
    {/* Concentric glossy orange spiral */}
    <path 
      d="M50,50 C54,46 48,38 40,42 C30,48 42,65 52,58 C65,48 55,28 32,32 C8,36 18,72 58,70 C88,68 80,18 42,12" 
      fill="none" 
      stroke="url(#jalebiGrad)" 
      strokeWidth="9" 
      strokeLinecap="round" 
    />
    {/* Highlighting reflection overlay */}
    <path 
      d="M52,58 C65,48 55,28 32,32" 
      fill="none" 
      stroke="#FFF3E0" 
      strokeWidth="2" 
      strokeLinecap="round" 
      opacity="0.35" 
    />
    <defs>
      <linearGradient id="jalebiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF6D00" />
        <stop offset="50%" stopColor="#FF9100" />
        <stop offset="100%" stopColor="#E65100" />
      </linearGradient>
    </defs>
  </svg>
);

const GiftBoxSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 md:w-16 md:h-16 drop-shadow-md select-none">
    {/* Box Base */}
    <rect x="25" y="38" width="50" height="42" rx="4" fill="#7A0E12" />
    {/* Box Lid */}
    <rect x="21" y="28" width="58" height="12" rx="2" fill="#9C1A1E" />
    {/* Golden ribbon and bow */}
    <rect x="46" y="28" width="8" height="52" fill="#D4A017" />
    <rect x="25" y="54" width="50" height="6" fill="#D4A017" />
    {/* Ribbon Bow curves */}
    <path d="M50,28 C42,15 42,28 50,28 C58,28 58,15 50,28 Z" fill="#D4A017" />
    <circle cx="50" cy="28" r="4.5" fill="#F4D58D" />
  </svg>
);

// Array of SVG rendering helpers
const SWEET_COMPONENTS = [
  SaffronLadduSVG,
  KajuKatliSVG,
  GulabJamunSVG,
  ConcentricJalebiSVG,
  GiftBoxSVG
];

export const SweetAnimations = () => {
  const { settings } = useSettings();
  const containerRef = useRef(null);

  // Determine if festival discount mode is enabled
  const isFestival = settings?.festivalDiscountEnabled;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Select all floating sweet nodes
    const items = container.querySelectorAll('.floating-sweet');
    const ctx = gsap.context(() => {
      items.forEach((item) => {
        // Randomize initial position
        gsap.set(item, {
          x: `random(5, 95, 1)%`,
          y: `random(10, 85, 1)%`,
          scale: `random(0.5, 0.95)`,
          opacity: `random(0.08, 0.16)`
        });

        // Set up infinite drifting timeline
        gsap.to(item, {
          y: '+=random(-80, 80)',
          x: '+=random(-60, 60)',
          rotation: 'random(-180, 180)',
          duration: 'random(12, 22)',
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 'random(0, 5)'
        });
      });

      // Animate background glow spots
      const glows = container.querySelectorAll('.bg-glow-spot');
      glows.forEach((glow) => {
        gsap.to(glow, {
          x: '+=random(-120, 120)',
          y: '+=random(-100, 100)',
          scale: 'random(0.8, 1.4)',
          duration: 'random(15, 30)',
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      
      {/* 1. Slow drifting radial glowing background spots */}
      <div className="absolute top-[20%] left-[15%] w-64 h-64 rounded-full bg-brand-gold/4 blur-[120px] bg-glow-spot"></div>
      <div className="absolute top-[60%] right-[10%] w-80 h-80 rounded-full bg-brand-maroon/3 blur-[140px] bg-glow-spot"></div>
      <div className="absolute top-[80%] left-[25%] w-72 h-72 rounded-full bg-brand-gold/3 blur-[130px] bg-glow-spot"></div>
      <div className="absolute top-[40%] right-[30%] w-60 h-60 rounded-full bg-brand-gold/4 blur-[110px] bg-glow-spot"></div>

      {/* 2. Floating Sweet Particles (Drifting subtly in background) */}
      {[...Array(12)].map((_, index) => {
        // Choose SVG component based on index
        const SweetComponent = SWEET_COMPONENTS[index % SWEET_COMPONENTS.length];
        return (
          <div 
            key={index}
            className="absolute floating-sweet transition-transform duration-300"
            style={{ width: 'auto', height: 'auto' }}
          >
            <SweetComponent />
          </div>
        );
      })}

      {/* 3. Auspicious Hanging Marigold Flowers & Clay Diya Lanterns (Festival Mode Only) */}
      {isFestival && (
        <div className="absolute inset-x-0 top-0 h-44 z-10 select-none">
          {/* Marigold and Mango Leaves Garlands spanning the header */}
          <div className="absolute top-0 inset-x-0 flex justify-around opacity-95 animate-garland-bob">
            {[...Array(12)].map((_, i) => (
              <svg key={i} viewBox="0 0 40 100" className="w-6 md:w-10 h-24 md:h-36">
                {/* String */}
                <line x1="20" y1="0" x2="20" y2="80" stroke="#E65100" strokeWidth="1" strokeDasharray="2,2" />
                {/* Mango Leaf at the end */}
                <path d="M20,65 C10,75 16,95 20,100 C24,95 30,75 20,65 Z" fill="#2E7D32" />
                {/* Marigold Blossoms (Orange & Yellow Alternate) */}
                <circle cx="20" cy="18" r="8" fill="#F57C00" />
                <circle cx="20" cy="18" r="5" fill="#FFB74D" />
                
                <circle cx="20" cy="34" r="8" fill="#FBC02D" />
                <circle cx="20" cy="34" r="5" fill="#FFF59D" />
                
                <circle cx="20" cy="50" r="8" fill="#F57C00" />
                <circle cx="20" cy="50" r="5" fill="#FFB74D" />
              </svg>
            ))}
          </div>

          {/* Hanging Traditional Flickering Diya Clay Lamps at margins */}
          <div className="absolute top-4 left-4 md:left-12 flex flex-col items-center">
            <svg viewBox="0 0 60 100" className="w-12 h-20 md:w-16 md:h-28">
              {/* Hanging Gold Chain */}
              <line x1="30" y1="0" x2="30" y2="55" stroke="#D4A017" strokeWidth="2" />
              {/* Diya Clay Base */}
              <path d="M10,65 C10,80 50,80 50,65 C50,60 10,60 10,65 Z" fill="#A1887F" stroke="#5D4037" strokeWidth="1" />
              <path d="M22,63 C25,58 35,58 38,63 Z" fill="#D84315" />
              {/* Flickering Flame */}
              <path 
                d="M30,42 C27,52 30,58 30,58 C30,58 33,52 30,42 Z" 
                fill="#FF9100" 
                className="animate-diya-flame" 
              />
              <path 
                d="M30,47 C28.5,52 30,56 30,56 C30,56 31.5,52 30,47 Z" 
                fill="#FFD600" 
                className="animate-diya-flame"
              />
            </svg>
          </div>

          <div className="absolute top-4 right-4 md:right-12 flex flex-col items-center">
            <svg viewBox="0 0 60 100" className="w-12 h-20 md:w-16 md:h-28">
              {/* Hanging Gold Chain */}
              <line x1="30" y1="0" x2="30" y2="55" stroke="#D4A017" strokeWidth="2" />
              {/* Diya Clay Base */}
              <path d="M10,65 C10,80 50,80 50,65 C50,60 10,60 10,65 Z" fill="#A1887F" stroke="#5D4037" strokeWidth="1" />
              <path d="M22,63 C25,58 35,58 38,63 Z" fill="#D84315" />
              {/* Flickering Flame */}
              <path 
                d="M30,42 C27,52 30,58 30,58 C30,58 33,52 30,42 Z" 
                fill="#FF9100" 
                className="animate-diya-flame" 
              />
              <path 
                d="M30,47 C28.5,52 30,56 30,56 C30,56 31.5,52 30,47 Z" 
                fill="#FFD600" 
                className="animate-diya-flame"
              />
            </svg>
          </div>
        </div>
      )}

    </div>
  );
};

export default SweetAnimations;
