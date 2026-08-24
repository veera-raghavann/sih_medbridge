const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import AbhaHeader from '@/components/abha/AbhaHeader';
import HealthIdCard from '@/components/abha/HealthIdCard';
import CitizenRegistration from '@/components/abha/CitizenRegistration';
import RecordTimeline from '@/components/abha/RecordTimeline';
import AccessHistory from '@/components/abha/AccessHistory';
import MedBridgeLauncher from '@/components/MedBridgeLauncher';
import { storage } from '@/lib/medbridgeStorage';
import { FileText, History, LogOut, Loader2, RefreshCw, Mail, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AbhaPortal() {
  const [healthId, setHealthId] = useState(null);
  const [citizenData, setCitizenData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('records');
  const [error, setError] = useState(null);
  const [isAuthed, setIsAuthed] = useState(false);
  const [authUser, setAuthUser] = useState(null);

  useEffect(() => {
    const id = storage.getCitizenHealthId();
    setHealthId(id);
    if (id) fetchCitizenData(id);
    else setLoading(false);
    db.auth.isAuthenticated().then(authed => {
      setIsAuthed(authed);
      if (authed) db.auth.me().then(setAuthUser).catch(() => {});
    });
  }, []);

  const fetchCitizenData = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await db.functions.invoke('getCitizenData', { health_id: id });
      setCitizenData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegistered = (id) => {
    setHealthId(id);
    fetchCitizenData(id);
  };

  const handleLogout = () => {
    storage.clearCitizen();
    setHealthId(null);
    setCitizenData(null);
  };

  if (!healthId) {
    return (
      <div className="min-h-screen bg-abha-bg">
        <AbhaHeader />
        {!isAuthed && (
          <div className="max-w-2xl mx-auto px-4 mt-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2 text-sm text-blue-800">
                <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                <span>For <strong>real OTP email delivery</strong> during the consent demo, register as an app user first with the same email you'll use for your ABHA profile.</span>
              </div>
              <Link to="/register" className="text-sm font-medium text-blue-600 hover:underline whitespace-nowrap shrink-0">Register →</Link>
            </div>
          </div>
        )}
        {isAuthed && authUser && (
          <div className="max-w-2xl mx-auto px-4 mt-6">
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2 text-sm text-green-800">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Signed in as <strong>{authUser.email}</strong> — OTP emails will be delivered to this address.</span>
            </div>
          </div>
        )}
        <CitizenRegistration onRegistered={handleRegistered} authUser={authUser} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-abha-bg">
        <AbhaHeader />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-abha-green animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-abha-bg">
        <AbhaHeader />
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={handleLogout}
            className="text-sm text-slate-600 hover:text-slate-800 underline"
          >
            Reset and register again
          </button>
        </div>
      </div>
    );
  }

  const { profile, records, access_history, sessions } = citizenData || {};

  return (
    <div className="min-h-screen bg-abha-bg">
      <AbhaHeader />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Health Dashboard</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchCitizenData(healthId)}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg px-3 py-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 border border-slate-200 rounded-lg px-3 py-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Switch User
            </button>
          </div>
        </div>

        <div className="mb-6">
          <HealthIdCard profile={profile} />
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold text-slate-900">{records?.length || 0}</div>
            <div className="text-xs text-slate-500 mt-0.5">Linked Records</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold text-slate-900">{access_history?.length || 0}</div>
            <div className="text-xs text-slate-500 mt-0.5">Access Events</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold text-slate-900">{sessions?.filter(s => s.status === 'active').length || 0}</div>
            <div className="text-xs text-slate-500 mt-0.5">Active Sessions</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold text-slate-900">{sessions?.length || 0}</div>
            <div className="text-xs text-slate-500 mt-0.5">Total Sessions</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-4 border-b border-slate-200">
          <button
            onClick={() => setTab('records')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition ${tab === 'records' ? 'border-abha-green text-abha-green' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <FileText className="w-4 h-4" /> Health Records
          </button>
          <button
            onClick={() => setTab('access')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition ${tab === 'access' ? 'border-abha-green text-abha-green' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <History className="w-4 h-4" /> Access History
          </button>
        </div>

        {tab === 'records' && <RecordTimeline records={records} />}
        {tab === 'access' && <AccessHistory accessHistory={access_history} sessions={sessions} />}
      </div>

      <MedBridgeLauncher />
    </div>
  );
}