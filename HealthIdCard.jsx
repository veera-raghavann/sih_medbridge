import React from 'react';
import { ShieldCheck, Fingerprint, Droplet } from 'lucide-react';
import { calculateAge } from '@/lib/medbridgeStorage';

export default function HealthIdCard({ profile }) {
  if (!profile) return null;
  const age = profile.dob ? calculateAge(profile.dob) : null;

  return (
    <div className="relative overflow-hidden rounded-2xl abha-gradient text-white shadow-xl">
      <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-20 translate-x-20" />
      <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/5 translate-y-16 -translate-x-16" />
      <div className="relative p-6 sm:p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 text-white/80 text-xs font-medium uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              ABHA Health ID
            </div>
            <div className="text-white/50 text-[10px]">Government of India · ABDM</div>
          </div>
          <Fingerprint className="w-10 h-10 text-white/30" />
        </div>

        <div className="mb-6">
          <div className="text-3xl sm:text-4xl font-mono font-bold tracking-wider mb-1">
            {profile.health_id}
          </div>
          <div className="text-white/60 text-xs">14-digit Ayushman Bharat Health Account ID</div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/15">
          <div>
            <div className="text-white/50 text-[10px] uppercase tracking-wide mb-0.5">Name</div>
            <div className="text-sm font-medium truncate">{profile.full_name}</div>
          </div>
          <div>
            <div className="text-white/50 text-[10px] uppercase tracking-wide mb-0.5">Age / Gender</div>
            <div className="text-sm font-medium">{age ? `${age}y` : '—'} · {profile.gender}</div>
          </div>
          <div>
            <div className="text-white/50 text-[10px] uppercase tracking-wide mb-0.5">Blood Group</div>
            <div className="text-sm font-medium flex items-center gap-1">
              <Droplet className="w-3 h-3" /> {profile.blood_group || '—'}
            </div>
          </div>
          <div>
            <div className="text-white/50 text-[10px] uppercase tracking-wide mb-0.5">Aadhaar</div>
            <div className="text-sm font-medium font-mono">{profile.aadhaar_masked || 'Not linked'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}