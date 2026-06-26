/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          maroon: "#7A0E12", // Royal Maroon
          "maroon-dark": "#5A0A0D", // Deep Heritage Red
          gold: "#D4A017", // Premium Gold
          "gold-hover": "#F4D58D", // Soft Gold (hover)
          "gold-soft": "#F4D58D", // Soft Gold
          ivory: "#FFF8EE", // Cream
          cream: "#FFF8EE", // Cream
          brown: "#2C1810", // Dark Chocolate
          chocolate: "#2C1810", // Dark Chocolate
          card: "#FFFFFF",
        }
      },
      fontFamily: {
        playfair: ["'Playfair Display'", 'serif'],
        sans: ["'Poppins'", 'sans-serif'],
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        }
      }
    },
  },
  plugins: [],
}
