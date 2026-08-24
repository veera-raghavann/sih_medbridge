import React from 'react';
import { Sparkles, Brain } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MedBridgeLauncher() {
  return (
    <Link
      to="/medbridge"
      className="fixed bottom-6 left-6 z-50 group"
    >
      <div className="flex items-center gap-3 mb-gradient text-white rounded-full shadow-2xl pl-3 pr-5 py-3 hover:scale-105 transition-transform animate-pulse-glow">
        <div className="w-9 h-9 rounded-full bg-mb-teal flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div className="text-left">
          <div className="text-sm font-bold leading-none">MedBridge AI</div>
          <div className="text-[10px] text-white/60 leading-none mt-0.5 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            Reconciliation Tool
          </div>
        </div>
      </div>
    </Link>
  );
}