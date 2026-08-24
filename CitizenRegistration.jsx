const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { UserPlus, Loader2, Shield, CheckCircle2, FileText } from 'lucide-react';
import { storage } from '@/lib/medbridgeStorage';

export default function CitizenRegistration({ onRegistered, authUser }) {
  const [form, setForm] = useState({
    full_name: authUser?.full_name || '',
    dob: '',
    gender: 'male',
    blood_group: 'O+',
    phone: '',
    email: authUser?.email || '',
    aadhaar: '',
    address: '',
    load_demo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (authUser) {
      setForm(prev => ({ ...prev, email: authUser.email, full_name: authUser.full_name || prev.full_name }));
    }
  }, [authUser]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await db.functions.invoke('registerCitizen', form);
      storage.setCitizenHealthId(response.data.health_id);
      setSuccess(response.data);
      setTimeout(() => onRegistered(response.data.health_id), 2000);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-abha-green/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-abha-green" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">ABHA ID Created Successfully</h2>
          <p className="text-slate-500 mb-6">Your Health ID has been issued under the Ayushman Bharat Digital Mission.</p>
          <div className="abha-gradient rounded-xl p-6 text-white">
            <div className="text-xs text-white/70 uppercase tracking-wider mb-2">Your ABHA Health ID</div>
            <div className="text-3xl font-mono font-bold tracking-wider mb-3">{success.health_id}</div>
            {success.records_created > 0 && (
              <div className="text-sm text-white/80 flex items-center justify-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                {success.records_created} demo health records linked
              </div>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-4">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-xl abha-gradient flex items-center justify-center mx-auto mb-3">
          <UserPlus className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Create Your ABHA Health ID</h1>
        <p className="text-sm text-slate-500">Register to get your 14-digit Ayushman Bharat Health Account ID</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name *</label>
            <input
              type="text" name="full_name" value={form.full_name} onChange={handleChange} required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition"
              placeholder="As per Aadhaar"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date of Birth *</label>
            <input
              type="date" name="dob" value={form.dob} onChange={handleChange} required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Gender *</label>
            <select
              name="gender" value={form.gender} onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition bg-white"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Blood Group</label>
            <select
              name="blood_group" value={form.blood_group} onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition bg-white"
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
            <input
              type="email" name="email" value={form.email} onChange={handleChange} required
              disabled={!!authUser}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition disabled:bg-slate-100 disabled:text-slate-500"
              placeholder="you@example.com"
            />
            {authUser && <p className="text-xs text-slate-400 mt-1">Auto-filled from your registered account</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
            <input
              type="tel" name="phone" value={form.phone} onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition"
              placeholder="+91XXXXXXXXXX"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Aadhaar Number</label>
            <input
              type="text" name="aadhaar" value={form.aadhaar} onChange={handleChange} maxLength={12}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition"
              placeholder="123412341234"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Address</label>
          <textarea
            name="address" value={form.address} onChange={handleChange} rows={2}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-abha-green/30 focus:border-abha-green outline-none transition resize-none"
            placeholder="City, State, PIN"
          />
        </div>

        <label className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg cursor-pointer hover:bg-amber-50/80 transition">
          <input type="checkbox" name="load_demo" checked={form.load_demo} onChange={handleChange}
            className="mt-0.5 w-4 h-4 rounded accent-amber-600" />
          <div>
            <div className="text-sm font-medium text-amber-900">Load Demo Health Records</div>
            <div className="text-xs text-amber-700 mt-0.5">
              Link 17 pre-seeded records across AIIMS Delhi & Fortis Bengaluru — includes a deliberately conflicting allergy history for MedBridge AI reconciliation demo.
            </div>
          </div>
        </label>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
        )}

        <button
          type="submit" disabled={loading}
          className="w-full abha-gradient text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-60 hover:opacity-90 transition"
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Generating Health ID...</>
          ) : (
            <><Shield className="w-4 h-4" /> Create ABHA Health ID</>
          )}
        </button>
      </form>
    </div>
  );
}