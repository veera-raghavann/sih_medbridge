import React, { useState, useEffect } from 'react';
import { Clock, User, ShieldCheck, LogOut, Timer } from 'lucide-react';

export default function SessionHeader({ session, onExit }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const update = () => {
      const left = Math.max(0, Math.floor((new Date(session.expires_at).getTime() - Date.now()) / 1000));
      setTimeLeft(left);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [session.expires_at]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = (timeLeft % 60).toString().padStart(2, '0');
  const isLow = timeLeft < 300;

  return (
    <div className="mb-gradient text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-green-400" />
              </div>
              <div>
                <div className="text-xs text-white/50 leading-none">Consent Active</div>
                <div className="text-sm font-medium leading-none mt-0.5 flex items-center gap-1.5">
                  <User className="w-3 h-3" />
                  {session.citizen_name}
                </div>
              </div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-white/15" />
            <div className="hidden sm:block">
              <div className="text-xs text-white/50 leading-none">Health ID</div>
              <div className="text-sm font-mono font-medium leading-none mt-0.5">{session.citizen_id}</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-1.5 ${isLow ? 'text-amber-400' : 'text-white/80'}`}>
              <Timer className="w-4 h-4" />
              <span className="font-mono font-medium text-sm">{minutes}:{seconds}</span>
              <span className="text-xs text-white/50">remaining</span>
            </div>
            <button
              onClick={onExit}
              className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white border border-white/15 rounded-md px-2.5 py-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> End Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}