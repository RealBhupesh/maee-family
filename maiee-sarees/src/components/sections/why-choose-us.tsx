import React from 'react';
import { Truck, RefreshCcw, Shield, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

const WhyChooseUs = () => {
  const features = [
    {
      icon: <Award className="w-5 h-5" />,
      title: "Master Handwoven",
      description: "Crafted by award-winning artisans"
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Silk Mark Certified",
      description: "100% genuine heritage handloom"
    },
    {
      icon: <Truck className="w-5 h-5" />,
      title: "Global Concierge",
      description: "Complimentary worldwide shipping"
    },
    {
      icon: <RefreshCcw className="w-5 h-5" />,
      title: "Personal Curations",
      description: "Bespoke selection assistance"
    }
  ];

    return (
      <section className="py-12 md:py-16 bg-white border-y border-border/40 relative overflow-hidden">
        {/* Subtle Background Accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-maroon/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2" />
  
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border/30 border border-border/30 rounded-2xl md:rounded-[32px] overflow-hidden bg-white shadow-premium">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className={cn(
                  "group flex flex-col items-center text-center p-6 md:p-10 transition-all duration-500 hover:bg-ivory/30",
                )}
              >
              <div className="mb-6 relative">
                <div className="w-12 h-12 rounded-full bg-maroon/5 flex items-center justify-center text-maroon group-hover:scale-110 transition-transform duration-500">
                  {feature.icon}
                </div>
                <div className="absolute inset-0 bg-maroon/20 rounded-full blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500" />
              </div>
              
              <h3 className="text-[14px] font-sans font-black uppercase tracking-[0.25em] text-charcoal mb-3">
                {feature.title}
              </h3>
              <p className="text-[13px] font-sans text-charcoal/50 leading-relaxed font-light">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
