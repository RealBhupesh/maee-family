"use client"

import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { STORE_CONTACT, WHATSAPP_URL } from '@/lib/store-config';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    alert('Thank you for your message! We will get back to you soon.');
    setFormData({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      {/* Banner */}
      <section className="relative py-20 md:py-32 bg-charcoal overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/images/banners/contact-banner.jpg"
            alt="Heritage Silk Saree"
            fill
            className="object-cover"
          />
        </div>
        <div className="container relative mx-auto px-4 md:px-8 text-center space-y-4">
          <span className="text-gold font-sans text-[11px] uppercase tracking-[0.4em] font-bold">Connect With Us</span>
          <h1 className="text-4xl md:text-6xl font-display text-white italic font-light">We&apos;re Here to Help</h1>
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-12 py-16 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">

          {/* Contact Info Cards */}
          <div className="space-y-12">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-display text-maroon italic font-light">Get in Touch</h2>
              <p className="text-charcoal/70 font-sans text-[16px] leading-relaxed max-w-md">
                Have a question about our heritage weaves or need assistance with your order?
                Our textile experts are ready to assist you with a personalized touch.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[ 
                { icon: <Mail size={20} />, label: 'Email', value: STORE_CONTACT.email, href: `mailto:${STORE_CONTACT.email}` },
                { icon: <Phone size={20} />, label: 'Phone', value: STORE_CONTACT.phoneDisplay, href: `tel:${STORE_CONTACT.phoneE164}` },
                { icon: <MessageCircle size={20} />, label: 'WhatsApp', value: STORE_CONTACT.phoneDisplay, href: WHATSAPP_URL },
                { icon: <Clock size={20} />, label: 'Hours', value: 'Mon-Sat: 10AM-8PM', href: null },
              ].map((item, idx) => (
                <div key={idx} className="p-8 bg-white rounded-2xl border border-border/50 shadow-premium hover:shadow-premium-hover transition-all duration-500 group">
                  <div className="size-12 bg-ivory text-maroon rounded-full flex items-center justify-center mb-6 group-hover:bg-maroon group-hover:text-white transition-all duration-500">
                    {item.icon}
                  </div>
                  <h3 className="text-[11px] font-sans font-bold uppercase tracking-widest text-charcoal/40 mb-2">{item.label}</h3>
                  {item.href ? (
                    <a href={item.href} className="text-[15px] font-sans font-semibold text-charcoal hover:text-teal transition-colors">
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-[15px] font-sans font-semibold text-charcoal">{item.value}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="p-8 rounded-2xl bg-teal/5 border border-teal/10 flex items-start gap-6">
              <div className="size-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm text-teal">
                <MapPin size={22} />
              </div>
              <div>
                <h3 className="text-[13px] font-sans font-bold uppercase tracking-widest text-teal mb-2">Visit Our Boutique</h3>
                <p className="text-charcoal/70 font-sans text-[15px] leading-relaxed">
                  {STORE_CONTACT.address}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="bg-white rounded-[2rem] shadow-premium p-8 md:p-12 border border-border/30 h-fit">
            <h2 className="text-2xl font-display text-maroon mb-8">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-sans font-bold uppercase tracking-widest text-charcoal/40 ml-4">Full Name</label>
                  <Input
                    placeholder="Enter your name"
                    className="rounded-full h-14 px-8 border-border/50 focus:bg-ivory/50 transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-sans font-bold uppercase tracking-widest text-charcoal/40 ml-4">Email Address</label>
                  <Input
                    type="email"
                    placeholder="Email address"
                    className="rounded-full h-14 px-8 border-border/50 focus:bg-ivory/50 transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-sans font-bold uppercase tracking-widest text-charcoal/40 ml-4">Phone Number</label>
                <Input
                  placeholder="+91 00000 00000"
                  className="rounded-full h-14 px-8 border-border/50 focus:bg-ivory/50 transition-all"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-sans font-bold uppercase tracking-widest text-charcoal/40 ml-4">Your Message</label>
                <Textarea
                  placeholder="How can we help you today?"
                  className="rounded-2xl min-h-[150px] px-8 py-6 border-border/50 focus:bg-ivory/50 transition-all resize-none"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full rounded-full h-16 bg-maroon text-white hover:bg-teal shadow-lg text-[13px] uppercase tracking-[0.2em] font-bold transition-all">
                <span>Send Message</span>
                <Send size={18} className="ml-3" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
