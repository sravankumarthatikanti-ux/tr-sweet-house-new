import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Header */}
      <div className="text-center mb-8 md:mb-12 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">Security Trust</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Privacy Policy
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 mt-2">
          Effective Date: June 23, 2026. Review how we protect your personal and billing data.
        </p>
      </div>

      {/* Content */}
      <div className="bg-brand-card p-6 md:p-8 rounded-2xl border border-brand-gold/15 shadow-sm space-y-6 text-xs md:text-sm text-brand-brown/85 leading-relaxed font-light">
        <div className="flex items-center gap-3 border-b border-brand-gold/10 pb-3">
          <ShieldCheck className="text-brand-gold" size={24} />
          <h3 className="font-playfair font-bold text-xl text-brand-maroon">Our Data Safeguards</h3>
        </div>

        <p>
          At **TR Sweet House**, we hold your privacy in the highest regard. This Privacy Policy describes how we collect, utilize, and protect your personal information when you register, browse our sweet catalog, place orders, or use our digital services.
        </p>

        <h4 className="font-playfair font-bold text-base text-brand-maroon pt-2">1. Information We Collect</h4>
        <p>
          We collect personal data that you voluntarily supply to complete transactions or manage your customer profile:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>**Profile Metrics**: Name, email address, contact telephone number, and default delivery address.</li>
          <li>**Order Parameters**: Selected sweets, weight variants, coupon applications, loyalty balances, and delivery slot specifications.</li>
          <li>**Transaction Identifiers**: Unique payment IDs returned by the Razorpay online gateway. We *never* store credit card numbers or PINs on our servers.</li>
        </ul>

        <h4 className="font-playfair font-bold text-base text-brand-maroon pt-2">2. How We Utilize Data</h4>
        <p>
          Your data is used solely to run our business operations and enhance your shopping experience:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Fulfilling and tracking order packages (including visual timeline trackers and QR codes).</li>
          <li>Processing secure payments via Razorpay and calculating loyalty reward points.</li>
          <li>Dispatching transactional updates (via EmailJS) on order statuses.</li>
          <li>Providing custom catering quotations for weddings and bulk inquiries.</li>
        </ul>

        <h4 className="font-playfair font-bold text-base text-brand-maroon pt-2">3. Third-Party Integrations</h4>
        <p>
          We partner with leading, secure serverless cloud and payment partners to process transactions. These services operate under strict confidentiality clauses:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>**Firebase**: Authentications, Firestore databases, and media storage.</li>
          <li>**Razorpay**: Online transaction gateway. Operates under PCI-DSS compliance standards.</li>
          <li>**EmailJS**: Dispatches order and delivery notifications directly to your email inbox.</li>
        </ul>

        <h4 className="font-playfair font-bold text-base text-brand-maroon pt-2">4. Cookies & LocalStorage</h4>
        <p>
          We utilize browser `localStorage` to cache your shopping cart items, wishlist selections, and temporary login session tokens. This ensures a fast and fluid navigation experience. No tracking cookies or behavioral advertising trackers are injected into your browser.
        </p>

        <h4 className="font-playfair font-bold text-base text-brand-maroon pt-2">5. Updates & Compliance</h4>
        <p>
          We reserve the right to update this policy periodically to reflect operational changes in our digital kitchens. Any modifications will be posted here. If you have questions about your personal profiles, contact us at **contact@trsweethouse.com**.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
