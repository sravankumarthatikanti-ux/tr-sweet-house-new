import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// --- PREMIUM SVG SWEET DEFINITIONS ---

export const SaffronLadduSVG = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 md:w-14 md:h-14 drop-shadow-md select-none">
    <circle cx="50" cy="50" r="38" fill="url(#loginLadduGrad)" />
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
      <radialGradient id="loginLadduGrad" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFF176" />
        <stop offset="60%" stopColor="#FFA000" />
        <stop offset="100%" stopColor="#E65100" />
      </radialGradient>
    </defs>
  </svg>
);

export const KajuKatliSVG = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 md:w-14 md:h-14 drop-shadow-md select-none">
    <polygon points="50,15 85,50 50,85 15,50" fill="url(#loginKatliGrad)" stroke="#B0BEC5" strokeWidth="0.5" />
    <path d="M22,50 L40,32 L35,54 L52,40 L60,55 L75,45" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.7" strokeLinecap="round" />
    <path d="M42,22 L55,38 L48,55 L65,65" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
    <defs>
      <linearGradient id="loginKatliGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ECEFF1" />
        <stop offset="35%" stopColor="#CFD8DC" />
        <stop offset="70%" stopColor="#B0BEC5" />
        <stop offset="100%" stopColor="#90A4AE" />
      </linearGradient>
    </defs>
  </svg>
);

export const GulabJamunSVG = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 md:w-14 md:h-14 drop-shadow-md select-none">
    <circle cx="50" cy="50" r="36" fill="url(#loginJamunGrad)" />
    <path d="M30,30 Q45,22 62,32" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.25" />
    <polygon points="45,45 50,42 48,47" fill="#ECEFF1" opacity="0.9" />
    <polygon points="35,55 38,53 36,57" fill="#ECEFF1" opacity="0.8" />
    <defs>
      <radialGradient id="loginJamunGrad" cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#8D6E63" />
        <stop offset="45%" stopColor="#4E342E" />
        <stop offset="85%" stopColor="#3E2723" />
        <stop offset="100%" stopColor="#1A0C0A" />
      </radialGradient>
    </defs>
  </svg>
);

export const ConcentricJalebiSVG = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 md:w-14 md:h-14 drop-shadow-md select-none">
    <path 
      d="M50,50 C54,46 48,38 40,42 C30,48 42,65 52,58 C65,48 55,28 32,32 C8,36 18,72 58,70 C88,68 80,18 42,12" 
      fill="none" 
      stroke="url(#loginJalebiGrad)" 
      strokeWidth="9" 
      strokeLinecap="round" 
    />
    <path 
      d="M52,58 C65,48 55,28 32,32" 
      fill="none" 
      stroke="#FFF3E0" 
      strokeWidth="2" 
      strokeLinecap="round" 
      opacity="0.35" 
    />
    <defs>
      <linearGradient id="loginJalebiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF6D00" />
        <stop offset="50%" stopColor="#FF9100" />
        <stop offset="100%" stopColor="#E65100" />
      </linearGradient>
    </defs>
  </svg>
);

export const GiftBoxSVG = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 md:w-14 md:h-14 drop-shadow-md select-none">
    <rect x="25" y="38" width="50" height="42" rx="4" fill="#7A0E12" />
    <rect x="21" y="28" width="58" height="12" rx="2" fill="#9C1A1E" />
    <rect x="46" y="28" width="8" height="52" fill="#D4A017" />
    <rect x="25" y="54" width="50" height="6" fill="#D4A017" />
    <path d="M50,28 C42,15 42,28 50,28 C58,28 58,15 50,28 Z" fill="#D4A017" />
    <circle cx="50" cy="28" r="4.5" fill="#F4D58D" />
  </svg>
);

const SWEET_COMPONENTS = [
  SaffronLadduSVG,
  KajuKatliSVG,
  GulabJamunSVG,
  ConcentricJalebiSVG,
  GiftBoxSVG
];

export const FloatingSweets = ({ count = 8 }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = container.querySelectorAll('.floating-sweet');
    const ctx = gsap.context(() => {
      items.forEach((item) => {
        // Randomize initial states
        gsap.set(item, {
          x: `random(5, 95)%`,
          y: `random(5, 95)%`,
          scale: `random(0.45, 0.85)`,
          opacity: `random(0.06, 0.12)`,
          rotation: `random(-30, 30)`
        });

        // Set up custom continuous drifting timeline
        gsap.to(item, {
          x: '+=random(-70, 70)',
          y: '+=random(-70, 70)',
          rotation: 'random(-180, 180)',
          duration: 'random(14, 24)',
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 'random(0, 4)'
        });
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {[...Array(count)].map((_, index) => {
        const SweetComp = SWEET_COMPONENTS[index % SWEET_COMPONENTS.length];
        return (
          <div key={index} className="absolute floating-sweet select-none">
            <SweetComp />
          </div>
        );
      })}
    </div>
  );
};

export default FloatingSweets;
