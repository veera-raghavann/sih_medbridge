import React, { useState } from 'react';
import { Stethoscope, Loader2, Building2, BadgeCheck } from 'lucide-react';
import { storage } from '@/lib/medbridgeStorage';

export default function DoctorOnboarding({ onComplete }) {
  const [form, setForm] = useState({ name: '', hospital: '', registration: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.hospital || !form.registration) {
      setError('All fields are required for doctor verification.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      storage.setDoctor(form);
      setLoading(false);
      onComplete(form);
    }, 800);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-xl mb-gradient flex items-center justify-center mx-auto mb-3">
          <Stethoscope className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Doctor Verification</h1>
        <p className="text-sm text-slate-500">Enter your credentials to access MedBridge AI</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name *</label>
          <input
            type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-mb-teal/30 focus:border-mb-teal outline-none transition"
            placeholder="Dr. John Mathew"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> Hospital / Clinic *
          </label>
          <input
            type="text" value={form.hospital} onChange={e => setForm({ ...form, hospital: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-mb-teal/30 focus:border-mb-teal outline-none transition"
            placeholder="Christian Medical College, Vellore"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
            <BadgeCheck className="w-3.5 h-3.5" /> Medical Registration Number *
          </label>
          <input
            type="text" value={form.registration} onChange={e => setForm({ ...form, registration: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-mb-teal/30 focus:border-mb-teal outline-none transition"
            placeholder="KMC-XXXXXX"
          />
        </div>
        <p className="text-xs text-slate-400">
          Your identity is recorded in the consent audit trail for every patient record access.
        </p>
        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
        <button
          type="submit" disabled={loading}
          className="w-full mb-gradient text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-60 hover:opacity-90 transition"
        >
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</> : <>Verify & Continue</>}
        </button>
      </form>
    </div>
  );
}