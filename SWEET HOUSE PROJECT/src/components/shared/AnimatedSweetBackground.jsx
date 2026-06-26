import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import FloatingSweets from './FloatingSweets';

export const AnimatedSweetBackground = ({ children }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Drifting sparkles
    const sparkles = container.querySelectorAll('.bg-sparkle');
    const ctx = gsap.context(() => {
      sparkles.forEach((sparkle) => {
        // Randomize initial positions
        gsap.set(sparkle, {
          x: `random(5, 95)%`,
          y: `random(10, 95)%`,
          scale: `random(0.3, 0.75)`,
          opacity: `random(0.12, 0.35)`,
          rotation: `random(-15, 15)`
        });

        // Drift upward infinitely
        gsap.to(sparkle, {
          y: '-=random(120, 220)',
          x: '+=random(-30, 30)',
          opacity: 0,
          rotation: '+=random(90, 270)',
          duration: 'random(9, 17)',
          repeat: -1,
          ease: 'none',
          delay: 'random(0, 9)'
        });
      });

      // Animate background glow spots slow drifts
      const glows = container.querySelectorAll('.bg-glow-blur');
      glows.forEach((glow) => {
        gsap.to(glow, {
          x: '+=random(-90, 90)',
          y: '+=random(-90, 90)',
          scale: 'random(0.85, 1.3)',
          duration: 'random(14, 25)',
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-brand-cream bg-mandala">
      {/* 1. Subtle warm radial glowing spots */}
      <div className="absolute top-[15%] left-[10%] w-72 h-72 rounded-full bg-brand-maroon/4 blur-[110px] pointer-events-none z-0 bg-glow-blur"></div>
      <div className="absolute bottom-[20%] right-[5%] w-80 h-80 rounded-full bg-brand-gold/6 blur-[130px] pointer-events-none z-0 bg-glow-blur"></div>
      <div className="absolute top-[50%] left-[45%] w-60 h-60 rounded-full bg-brand-gold/4 blur-[100px] pointer-events-none z-0 bg-glow-blur"></div>
      
      {/* 2. Royal Warm Gradient Blend */}
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-maroon/[0.04] via-transparent to-brand-gold/[0.07] pointer-events-none z-0"></div>

      {/* 3. Reusable Drifting Sweet Icons */}
      <FloatingSweets count={9} />

      {/* 4. Slow Moving Golden Sparkles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {[...Array(22)].map((_, i) => (
          <svg
            key={i}
            className="absolute bg-sparkle text-brand-gold-soft"
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="currentColor"
          >
            <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" />
          </svg>
        ))}
      </div>

      {/* 5. Centered Auth Card Container */}
      <div className="relative z-10 w-full flex items-center justify-center p-4">
        {children}
      </div>
    </div>
  );
};

export default AnimatedSweetBackground;
