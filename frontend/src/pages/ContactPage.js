import React, { useState } from 'react';
import { MapPin, Phone, Clock, Mail, Send, Store } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.success('Message sent! We\'ll get back to you soon.');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setSending(false);
  };

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 to-primary-800 text-white py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-display text-4xl font-bold mb-3">Contact Us</h1>
          <p className="text-primary-100">We'd love to hear from you. Reach out anytime!</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 gap-10">
          {/* Info */}
          <div className="space-y-6">
            <div>
              <h2 className="section-title mb-6">Get in Touch</h2>
              <div className="space-y-4">
                {[
                  {
                    icon: <MapPin size={20} className="text-primary-600" />,
                    title: 'Store Address',
                    lines: ['3XM7+R8C, Vadipatti Main Rd,', 'Vadipatti, Tamil Nadu 625218']
                  },
                  {
                    icon: <Phone size={20} className="text-primary-600" />,
                    title: 'Phone',
                    lines: ['+91 XXXXX XXXXX', 'Mon–Sat 8:30am–9pm']
                  },
                  {
                    icon: <Mail size={20} className="text-primary-600" />,
                    title: 'Email',
                    lines: ['info@pandianstore.com']
                  },
                  {
                    icon: <Clock size={20} className="text-primary-600" />,
                    title: 'Store Hours',
                    lines: ['Mon – Sat: 8:30 AM – 9:00 PM', 'Sunday: 9:00 AM – 1:00 PM', 'Online Orders: 10:00 AM – 6:00 PM']
                  },
                ].map(item => (
                  <div key={item.title} className="flex gap-4 p-4 rounded-xl bg-stone-50 border border-stone-100">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-stone-800 text-sm mb-0.5">{item.title}</p>
                      {item.lines.map((l, i) => (
                        <p key={i} className="text-stone-500 text-sm">{l}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="rounded-2xl overflow-hidden h-52 border border-stone-200">
              <iframe
                title="Store Location"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src="https://www.google.com/maps?q=Vadipatti+Main+Road,+Vadipatti,+Tamil+Nadu+625218&output=embed"
              />
            </div>

            {/* Directions Button */}
            <a
              href="https://maps.google.com/?q=3XM7+R8C,+Vadipatti+Main+Rd,+Vadipatti,+Tamil+Nadu+625218"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <Store size={16} /> Get Directions on Google Maps
            </a>
          </div>

          {/* Contact Form */}
          <div className="card p-6 h-fit">
            <h3 className="font-display text-xl font-bold text-stone-800 mb-5">Send Us a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Your Name *</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Full name"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Phone</label>
                  <input
                    className="input-field"
                    placeholder="+91 XXXXX XXXXX"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  className="input-field"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Subject *</label>
                <select
                  required
                  className="input-field"
                  value={form.subject}
                  onChange={e => setForm({ ...form, subject: e.target.value })}
                >
                  <option value="">Select a topic</option>
                  <option value="order">Order Inquiry</option>
                  <option value="product">Product Question</option>
                  <option value="delivery">Delivery Issue</option>
                  <option value="return">Return / Refund</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Message *</label>
                <textarea
                  required
                  rows={5}
                  className="input-field resize-none"
                  placeholder="Tell us how we can help you..."
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <button type="submit" disabled={sending} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                <Send size={16} />
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
