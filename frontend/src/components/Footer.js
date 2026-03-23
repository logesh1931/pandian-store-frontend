import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Store, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                <Store size={18} className="text-white" />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-white leading-none">PANDIAN</div>
                <div className="text-[10px] text-primary-400 tracking-widest uppercase">Department Store</div>
              </div>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Your trusted neighbourhood department store in Vadipatti, Tamil Nadu. Serving the community with quality products since years.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              {[['/', 'Home'], ['/products', 'Shop'], ['/about', 'About Us'], ['/contact', 'Contact'], ['/orders', 'My Orders']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-stone-400 hover:text-primary-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Categories</h4>
            <ul className="space-y-2.5">
              {['Groceries', 'Clothing', 'Electronics', 'Home & Kitchen', 'Health & Beauty'].map(cat => (
                <li key={cat}>
                  <Link to={`/products?category=${cat}`} className="text-sm text-stone-400 hover:text-primary-400 transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Info */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Store Info</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-stone-400">
                <MapPin size={15} className="text-primary-400 mt-0.5 shrink-0" />
                <span>3XM7+R8C, Vadipatti Main Rd, Vadipatti, Tamil Nadu 625218</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-stone-400">
                <Phone size={15} className="text-primary-400 shrink-0" />
                <span>+91 XXXXX XXXXX</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-stone-400">
                <Mail size={15} className="text-primary-400 shrink-0" />
                <span>info@pandianstore.com</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-stone-400">
                <Clock size={15} className="text-primary-400 mt-0.5 shrink-0" />
                <div>
                  <div>Mon–Sat: 8:30am – 9:00pm</div>
                  <div>Sunday: 9:00am – 1:00pm</div>
                  <div className="text-primary-400 text-xs mt-1">Online: 10am – 6pm daily</div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-stone-500">© {new Date().getFullYear()} Pandian Store. All rights reserved.</p>
          <p className="text-xs text-stone-600">Vadipatti, Tamil Nadu, India</p>
        </div>
      </div>
    </footer>
  );
}
