import React from 'react';
import { Shield, HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AbhaHeader() {
  return (
    <header className="abha-gradient text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center backdrop-blur-sm">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <div className="font-heading font-bold text-lg leading-none tracking-tight">ABHA</div>
              <div className="text-[10px] text-white/70 leading-none mt-0.5">Ayushman Bharat Health Account</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <span className="text-white/90 font-medium">Health ID</span>
            <span className="text-white/70">Records</span>
            <span className="text-white/70">Consent</span>
            <span className="text-white/70">Profile</span>
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-white/80">
              <Shield className="w-3.5 h-3.5" />
              <span>Government of India</span>
            </div>
            <Link
              to="/admin"
              className="text-xs text-white/70 hover:text-white border border-white/20 rounded-md px-3 py-1.5 transition"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}