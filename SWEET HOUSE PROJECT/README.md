# TR Sweet House - Premium Full-Stack Web Application

TR Sweet House is an elegant, production-ready, serverless e-commerce platform designed for a traditional Indian sweet shop. It bridges centennial culinary heritage with modern digital commerce, providing customers with an immersive single-page scrolling experience, a custom sweet box builder, real-time order tracking with QR codes, downloadable PDF invoices, loyalty point rewards, and comprehensive administrative dashboards.

---

## 👑 Tech Stack & Architecture

This application is built with a **100% serverless, zero-backend architecture**, ensuring fast loading times, zero server maintenance costs, and exceptional security by connecting the frontend directly to secure cloud microservices.

### Frontend
* **ReactJS (Vite)**: Ultra-fast Hot Module Replacement (HMR) and optimized bundler.
* **React Router DOM**: Client-side routing with role-based guard protections.
* **Tailwind CSS (v3)**: Custom luxury branding utility engine.
* **Lucide Icons**: Premium, responsive vector icons.
* **Recharts**: Rich vector graphs for administrative sales analytics.

### Third-Party Microservices & SDKs
* **Firebase (Auth, Firestore, Storage)**: Serverless user database, document store, and media storage.
* **Razorpay Checkout SDK**: Integrated online payment gateway.
* **EmailJS**: Direct client-side email dispatch on order status triggers.
* **jsPDF**: Clients-side vector compiler for downloadable tax invoices and catering quotations.
* **QRCode**: Real-time QR code generation for secure package tracking.

---

## 🎨 Luxury Brand Design System
The visual aesthetics are custom-tailored to represent a high-end royal sweet brand, combining modern white cards and spacing with deep traditional Indian hues:

* **Royal Maroon (`#7B1113`)**: Used for brand markers, primary CTAs, and bold highlights.
* **Royal Gold (`#D4AF37`)**: Gold border accents, star ratings, ribbons, and active selections.
* **Gold Hover (`#E6C15A`)**: Vibrant hover states for interactive elements.
* **Ivory Background (`#FFF8E7`)**: Off-white, organic background canvas for optimal readability.
* **Dark Brown Text (`#3E2723`)**: Soft, warm dark typography avoiding harsh blacks.
* **Pure White Cards (`#FFFFFF`)**: Glassmorphic borders and glowing gold card backings.

---

## 📁 Complete Folder Structure
```
TR Sweet House (Workspace Root)
│   package.json
│   vite.config.js
│   tailwind.config.js
│   postcss.config.js
│   index.html
│   .env.example
│   README.md
│
└───src
    │   main.jsx
    │   index.css
    │   App.jsx
    │   App.css
    │
    ├───components
    │   └───shared
    │           Navbar.jsx            (Sticky frosted-glass navigation & scroll observers)
    │           Footer.jsx            (Luxury themed sitemap and contact details)
    │           ProductCard.jsx       (Catalog item card with stock badges & wishlists)
    │           StarRating.jsx        (Interactive rating rendering engine)
    │           Loader.jsx            (Royal themed loading spinners)
    │           ErrorBoundary.jsx     (Technical crash safety wrapper)
    │
    ├───context
    │       AuthContext.jsx          (Role-based Auth: Admin vs Customer, handles dual-mode)
    │       CartContext.jsx          (Cart arrays, weight variant splitting, coupons, loyalty)
    │       SettingsContext.jsx      (Loads shop rules and banners dynamically from db)
    │
    ├───pages
    │   │   Home.jsx                 (Single-page 13-section scrolling homepage hub)
    │   │   Products.jsx             (Catalog with search auto-suggestions, sidebars, sorting)
    │   │   ProductDetails.jsx       (Variant stock badges, review engine, ingredient lists)
    │   │   BoxBuilderPage.jsx       (Interactive sweet box mixer with live weight bars)
    │   │   BulkOrderPage.jsx        (Royal catering request forms for weddings/corporate)
    │   │   CartPage.jsx             (Active cart list, loyalty sliders, save-for-later shelves)
    │   │   Checkout.jsx             (Slot pickers, gift forms, COD vs Razorpay gateway)
    │   │   OrderTrackingPage.jsx    (Visual timeline steps, QR ordering ticket, invoice downloader)
    │   │   About.jsx                (Our story, culinary mission, quality commitments)
    │   │   FAQ.jsx                  (Searchable frequently asked questions)
    │   │   PrivacyPolicy.jsx        (Legal privacy terms)
    │   │   TermsConditions.jsx      (Legal terms of service)
    │   │   Login.jsx                (Auth login sheet with demo credentials notice)
    │   │   Register.jsx             (Profile sign-up forms with referral code generators)
    │   │   ForgotPassword.jsx       (Password recovery form)
    │   │   AdminDashboard.jsx       (Admin console: Recharts, products CRUD, order manager, quotes, settings)
    │
    └───services
            firebase.js              (Firebase client initialization driver)
            db.js                    (Unified CRUD layer supporting automatic database seeding)
            email.js                 (EmailJS notification dispatcher)
            invoice.js               (jsPDF invoice and quotation builder)
```

---

## 🔄 Dual-Mode Database Layer (Zero Configuration Setup)

To allow immediate local testing and inspection of **every single feature** without requiring a Firebase project on boot, we have designed a custom **Dual-Mode Database Layer**:

1. **Local Sandbox Mode (Default Fallback)**:
   * If the `.env` file is missing or contains placeholder credentials, the application automatically runs in **Local Mode**.
   * Emulates Firestore, Firebase Auth, and Firebase Storage using `localStorage` and memory drivers.
   * **Seeded Admin Account**: You can immediately log in as the administrator using:
     * **Email**: `admin@trsweethouse.com`
     * **Password**: `admin123`
   * All CRUD actions, product additions, orders, custom box mixing, bulk quotation generations, and setting updates work instantly and persist across page refreshes.
   * **Razorpay / EmailJS Sandbox**: Payment gateways run in simulated modes, allowing card checkouts to succeed, and notifications print beautifully styled logs in the browser console.
2. **Production Firebase Mode**:
   * Simply populate the `.env` file with valid Firebase, Razorpay, and EmailJS API keys.
   * The application automatically detects the credentials on boot and seamlessly transitions to live cloud databases, cloud storage, live email dispatchers, and live payment gates.

---

## 🚀 Step-by-Step Setup Guide

### 1. Prerequisites
Ensure you have **Node.js** installed on your system.
* If you are on a Modern Windows machine and need to install Node.js:
  ```powershell
  winget install OpenJS.NodeJS.LTS
  ```
  *(Restart your terminal to load the new PATH variables).*

### 2. Installation
1. Clone or copy the project files to your local folder.
2. Open your terminal in the project workspace root and run:
   ```bash
   npm install
   ```

### 3. Run Locally (Development Server)
Launch the local development server:
```bash
npm run dev
```
* The terminal will print a local URL (usually `http://localhost:5173`). Open this link in your browser to explore the sweet shop.

### 4. Database Seeding Versioning (`v2_12_sweets`)
The database seeding is fully automated and version-tracked. 
* On first launch, the app reads the metadata version. If it does not match `v2_12_sweets` (or is missing), it automatically clears outstation products and seeds **exactly 12 premium Indian sweets** complete with descriptions, ingredients, correct CDN image matches, and custom weight-price matrices, alongside active coupons and default shop configurations.

---

## 📦 Production Deployment Guide

### 1. Compile the Build
To compile the entire application into a minified, production-ready static bundle:
```bash
npm run build
```
This compiles all modules into a `dist/` folder. The bundle is fully optimized and code-split for fast loading.

### 2. Deploying to Vercel (Recommended)
1. Install the Vercel CLI: `npm install -g vercel`
2. Run `vercel` in the workspace root.
3. Follow the CLI prompts to link your project.
4. Add your `.env` environmental variables in the Vercel Dashboard under **Project Settings > Environment Variables**.
5. Vercel will provide a secure production URL.

### 3. Deploying to Netlify
1. Create a free account on [Netlify](https://netlify.com).
2. Click **Add New Site > Import an existing project** and link your repository (GitHub/GitLab), or install the Netlify CLI and run `netlify deploy`.
3. Set the **Build Command** to `npm run build` and the **Publish Directory** to `dist`.
4. Add your environmental variables in Netlify's **Site Settings > Environment Variables**.

### 4. Deploying to Firebase Hosting
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Run `firebase login` and `firebase init`.
3. Select **Hosting: Configure files for Firebase Hosting**.
4. Set the public directory to `dist` and configure as a single-page app (write `y` for rewrite all URLs to `/index.html`).
5. Run `npm run build && firebase deploy` to launch.
