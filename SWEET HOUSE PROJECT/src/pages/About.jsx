import React from 'react';
import { Award, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export const About = () => {
  const { settings } = useSettings();
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 w-full flex-1 flex flex-col">
      {/* Header */}
      <div className="text-center mb-12 md:mb-16 royal-border">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">A Centennial Legacy</span>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-brand-brown mt-1">
          Our Sweet Journey
        </h1>
        <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
          Discover the history, culinary mission, and quality standards that define TR Sweet House.
        </p>
      </div>

      {/* Grid: Story text and visual callout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center mb-16">
        
        {/* Story Text (7 cols) */}
        <div className="md:col-span-7 space-y-6">
          <h2 className="font-playfair font-bold text-3xl text-brand-maroon">
            The Story of TR Sweet House
          </h2>
          {settings?.aboutSection ? (
            <p className="text-sm md:text-base text-brand-brown/85 font-light leading-relaxed whitespace-pre-line">
              {settings.aboutSection}
            </p>
          ) : (
            <>
              <p className="text-sm md:text-base text-brand-brown/85 font-light leading-relaxed">
                In 1924, in the historic city of Mysore, Karnataka, a humble sweet artisan named Sri T. Ramachandran established the foundations of what would become a royal family legacy. Guided by a passion for slow-cooking and pure ingredients, he crafted unique, aromatic delicacies that caught the attention of the royal palace.
              </p>
              <p className="text-sm md:text-base text-brand-brown/85 font-light leading-relaxed">
                For decades, TR Sweet House has remained committed to these ancestral secrets. Every single batch of our Motichoor Laddu and Mysore Pak is prepared exactly as it was a century ago—roasting premium gram flour in sizzling pans of pure cow ghee, slow-simmering organic sugars, and grinding fresh cardamoms by hand.
              </p>
              <p className="text-sm md:text-base text-brand-brown/85 font-light leading-relaxed">
                Today, we are proud to transform our offline kitchen heritage into a premium digital storefront, allowing sweet connoisseurs across India to experience the authentic taste of royal traditions delivered fresh to their doors.
              </p>
            </>
          )}
        </div>

        {/* Visual Callout Box (5 cols) */}
        <div className="md:col-span-5 bg-brand-maroon text-brand-ivory p-8 rounded-3xl border-2 border-brand-gold relative overflow-hidden shadow-xl text-center flex flex-col items-center justify-center min-h-[300px]">
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#D4AF37_1.5px,transparent_1.5px)] [background-size:20px_20px]"></div>
          
          <div className="w-16 h-16 rounded-full bg-brand-gold/25 border border-brand-gold/45 text-brand-gold flex items-center justify-center shadow mb-6">
            <Sparkles size={32} />
          </div>
          
          <h4 className="font-playfair text-brand-gold text-2xl font-bold tracking-wider">ESTABLISHED 1924</h4>
          <p className="text-[10px] text-brand-ivory/60 uppercase tracking-widest mt-1">100+ Years of Handcrafted Perfection</p>
          
          <p className="text-xs text-brand-ivory/80 leading-relaxed font-light mt-4 max-w-xs">
            "Taste is not just a sense; it is a memory of home, festivals, and royal lineages. We cook to preserve that memory."
          </p>
        </div>

      </div>

      {/* Culinary Mission & Trust Badges */}
      <section className="border-t border-brand-gold/20 pt-12">
        <div className="text-center mb-8 md:mb-12 royal-border">
          <h2 className="text-2xl md:text-3xl font-playfair font-bold text-brand-brown">
            Our Quality Commitments
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/10 shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-brand-maroon/10 text-brand-maroon flex items-center justify-center mb-4">
              <Award size={24} />
            </div>
            <h4 className="font-playfair font-bold text-lg text-brand-brown mb-2">Heritage Recipe Preservation</h4>
            <p className="text-xs text-brand-brown/75 leading-relaxed font-light">
              We never cut corners or alter ingredients. Our chefs slow-simmer milk and roast flours using original 1920s ratios to ensure nostalgic authenticity in every bite.
            </p>
          </div>

          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/10 shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-brand-maroon/10 text-brand-maroon flex items-center justify-center mb-4">
              <ShieldCheck size={24} className="text-brand-maroon" />
            </div>
            <h4 className="font-playfair font-bold text-lg text-brand-brown mb-2">100% Ghee & Organic Milk</h4>
            <p className="text-xs text-brand-brown/75 leading-relaxed font-light">
              We source our fresh dairy milk and organic cow ghee directly from local agricultural cooperatives in Karnataka, guaranteeing pure, hormone-free ingredients.
            </p>
          </div>

          <div className="bg-brand-card p-6 rounded-2xl border border-brand-gold/10 shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-brand-maroon/10 text-brand-maroon flex items-center justify-center mb-4">
              <Heart size={24} />
            </div>
            <h4 className="font-playfair font-bold text-lg text-brand-brown mb-2">Preservative-Free Hygiene</h4>
            <p className="text-xs text-brand-brown/75 leading-relaxed font-light">
              No chemical colorings, artificial taste enhancers, or chemical extenders are used. Sweets are packed in advanced sanitary vacuum seals to preserve fresh shelf lives naturally.
            </p>
          </div>

        </div>
      </section>

      {/* Dynamic Find Us / Map Section */}
      <section className="border-t border-brand-gold/20 pt-12 mt-12 mb-6">
        <div className="text-center mb-8 royal-border">
          <h2 className="text-2xl md:text-3xl font-playfair font-bold text-brand-brown">
            Visit Our Historic Sweet Shop
          </h2>
          <p className="text-xs md:text-sm text-brand-brown/60 max-w-lg mx-auto mt-2">
            Step into Mysore's legacy and taste sweets prepared fresh in our heritage kitchens.
          </p>
        </div>

        <div className="w-full h-80 md:h-[400px] rounded-3xl overflow-hidden border-2 border-brand-gold shadow-md">
          <iframe
            src={settings?.googleMapsLocation || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3898.118949168536!2d76.65287661537233!3d12.30516329130198!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baf703cf9555555%3A0x6b45a2784534f3b8!2sMysore%20Palace!5e0!3m2!1sen!2sin!4v1689254000000!5m2!1sen!2sin"}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="TR Sweet House Location Map"
          ></iframe>
        </div>
      </section>

    </div>
  );
};

export default About;
