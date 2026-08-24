import React from 'react';
import { Brain, ArrowLeft, Stethoscope, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MedBridgeHeader({ doctor, onSignOut }) {
  return (
    <header className="mb-gradient text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 text-white/60 hover:text-white transition">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-xs hidden sm:inline">Back to ABHA</span>
            </Link>
            <div className="w-px h-6 bg-white/15" />
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-mb-teal flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-heading font-bold text-lg leading-none">MedBridge</div>
                <div className="text-[10px] text-white/50 leading-none mt-0.5">AI Health Record Reconciliation</div>
              </div>
            </div>
          </div>
          {doctor && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <div className="w-7 h-7 rounded-full bg-mb-teal/20 flex items-center justify-center">
                  <Stethoscope className="w-4 h-4 text-mb-teal-light" />
                </div>
                <div className="text-right">
                  <div className="text-xs font-medium leading-none">{doctor.name}</div>
                  <div className="text-[10px] text-white/50 leading-none mt-0.5">{doctor.hospital}</div>
                </div>
              </div>
              <Link
                to="/admin"
                className="text-xs text-white/50 hover:text-white border border-white/15 rounded-md px-2.5 py-1 transition"
              >
                Admin
              </Link>
              <button
                onClick={onSignOut}
                className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white border border-white/15 hover:border-white/30 rounded-md px-2.5 py-1 transition"
                title="Sign out — re-enter credentials next time"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}