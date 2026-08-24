const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import AbhaHeader from '@/components/abha/AbhaHeader';
import {
  Users, Eye, MessageSquare, AlertTriangle, Activity, Shield,
  Loader2, Search, FileText, Clock, Brain, Stethoscope
} from 'lucide-react';

const EVENT_LABELS = {
  otp_requested: { label: 'OTP Requested', color: 'text-amber-600 bg-amber-50' },
  otp_verified: { label: 'OTP Verified', color: 'text-blue-600 bg-blue-50' },
  session_opened: { label: 'Session Opened', color: 'text-teal-600 bg-teal-50' },
  session_expired: { label: 'Session Expired', color: 'text-slate-500 bg-slate-50' },
  ai_query: { label: 'AI Query', color: 'text-purple-600 bg-purple-50' },
  record_viewed: { label: 'Record Viewed', color: 'text-indigo-600 bg-indigo-50' },
};

const SAFETY_BADGE = {
  safe: 'bg-green-100 text-green-700',
  caution: 'bg-amber-100 text-amber-700',
  contraindicated: 'bg-red-100 text-red-700',
  informational: 'bg-blue-100 text-blue-700',
};

export default function Admin() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('audit');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await db.functions.invoke('getAdminData', {});
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <AbhaHeader />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-abha-green animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <AbhaHeader />
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  const { audit_logs, citizens, sessions, queries, analytics } = data;

  const filteredLogs = audit_logs?.filter(log =>
    !search || log.details?.toLowerCase().includes(search.toLowerCase()) ||
    log.actor_name?.toLowerCase().includes(search.toLowerCase()) ||
    log.citizen_id?.includes(search)
  ) || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <AbhaHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Oversight</h1>
            <p className="text-sm text-slate-500 mt-0.5">Government operator dashboard · ABDM compliance audit</p>
          </div>
          <button
            onClick={fetchData}
            className="text-sm text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-1.5 bg-white transition"
          >
            Refresh
          </button>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-8">
          <StatCard icon={Users} label="Citizens" value={analytics.total_citizens} color="text-blue-600 bg-blue-50" />
          <StatCard icon={Eye} label="Total Sessions" value={analytics.total_sessions} color="text-teal-600 bg-teal-50" />
          <StatCard icon={Activity} label="Active Now" value={analytics.active_sessions} color="text-green-600 bg-green-50" />
          <StatCard icon={MessageSquare} label="AI Queries" value={analytics.total_queries} color="text-purple-600 bg-purple-50" />
          <StatCard icon={AlertTriangle} label="Conflict Rate" value={`${analytics.conflict_detection_rate}%`} color="text-amber-600 bg-amber-50" />
          <StatCard icon={Shield} label="Audit Events" value={analytics.total_audit_events} color="text-slate-600 bg-slate-100" />
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-4 border-b border-slate-200 overflow-x-auto">
          {[
            { key: 'audit', label: 'Audit Log', icon: Shield },
            { key: 'citizens', label: 'Citizens', icon: Users },
            { key: 'sessions', label: 'Sessions', icon: Eye },
            { key: 'queries', label: 'Query Log', icon: MessageSquare },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${tab === t.key ? 'border-abha-green text-abha-green' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Audit Log Tab */}
        {tab === 'audit' && (
          <div>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by doctor name, citizen ID, or details..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-abha-green/20 focus:border-abha-green transition"
              />
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Citizen</th>
                      <th className="px-4 py-3 hidden sm:table-cell">Details</th>
                      <th className="px-4 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLogs.map((log, idx) => {
                      const meta = EVENT_LABELS[log.event_type] || EVENT_LABELS.otp_requested;
                      return (
                        <tr key={log.id || idx} className="hover:bg-slate-50 transition">
                          <td className="px-4 py-3">
                            <span className={`inline-block text-xs font-medium px-2 py-1 rounded ${meta.color}`}>
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-700 font-medium">{log.actor_name}</td>
                          <td className="px-4 py-3 text-slate-500 font-mono text-xs">{log.citizen_id || '—'}</td>
                          <td className="px-4 py-3 text-slate-500 hidden sm:table-cell max-w-xs truncate">{log.details}</td>
                          <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                            {new Date(log.created_date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredLogs.length === 0 && (
                <div className="text-center py-12 text-slate-400 text-sm">No audit events found.</div>
              )}
            </div>
          </div>
        )}

        {/* Citizens Tab */}
        {tab === 'citizens' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="px-4 py-3">Health ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Email</th>
                    <th className="px-4 py-3 hidden md:table-cell">Blood</th>
                    <th className="px-4 py-3">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {citizens?.map((c, idx) => (
                    <tr key={c.id || idx} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{c.health_id}</td>
                      <td className="px-4 py-3 text-slate-700 font-medium">{c.full_name}</td>
                      <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">{c.email}</td>
                      <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{c.blood_group || '—'}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                        {new Date(c.created_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {citizens?.length === 0 && <div className="text-center py-12 text-slate-400 text-sm">No citizens registered.</div>}
          </div>
        )}

        {/* Sessions Tab */}
        {tab === 'sessions' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Started</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Expires</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions?.map((s, idx) => (
                    <tr key={s.id || idx} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <span className={`inline-block text-xs font-medium px-2 py-1 rounded ${s.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-medium">{s.doctor_name}</td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-xs">{s.citizen_id}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs hidden sm:table-cell whitespace-nowrap">
                        {new Date(s.started_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs hidden sm:table-cell whitespace-nowrap">
                        {new Date(s.expires_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {sessions?.length === 0 && <div className="text-center py-12 text-slate-400 text-sm">No sessions recorded.</div>}
          </div>
        )}

        {/* Queries Tab */}
        {tab === 'queries' && (
          <div className="space-y-3">
            {queries?.map((q, idx) => (
              <div key={q.id || idx} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 mb-1">"{q.query}"</div>
                    <div className="text-xs text-slate-500">
                      Dr. {q.doctor_name} · Patient {q.citizen_id}
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${SAFETY_BADGE[q.safety_flag] || SAFETY_BADGE.informational}`}>
                    {q.safety_flag}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{q.response}</p>
                <div className="text-xs text-slate-400 mt-2">
                  {new Date(q.created_date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            {queries?.length === 0 && <div className="text-center py-12 text-slate-400 text-sm">No AI queries logged.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} mb-2`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}