import React from 'react';
import { Eye, Clock, FileQuestion, ShieldCheck, History, FileText } from 'lucide-react';

const EVENT_META = {
  otp_requested: { label: 'Consent Requested', icon: FileQuestion, color: 'text-amber-600 bg-amber-50' },
  otp_verified: { label: 'OTP Verified', icon: ShieldCheck, color: 'text-blue-600 bg-blue-50' },
  session_opened: { label: 'Session Opened', icon: Eye, color: 'text-teal-600 bg-teal-50' },
  session_expired: { label: 'Session Expired', icon: Clock, color: 'text-slate-500 bg-slate-50' },
  ai_query: { label: 'AI Query Made', icon: FileQuestion, color: 'text-purple-600 bg-purple-50' },
  record_viewed: { label: 'Records Viewed', icon: Eye, color: 'text-indigo-600 bg-indigo-50' },
};

export default function AccessHistory({ accessHistory, sessions }) {
  if (!accessHistory || accessHistory.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <History className="w-10 h-10 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No access requests yet.</p>
        <p className="text-xs mt-1">When a doctor requests access to your records, it will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {accessHistory.map((log, idx) => {
        const meta = EVENT_META[log.event_type] || EVENT_META.otp_requested;
        const Icon = meta.icon;
        return (
          <div key={log.id || idx} className="flex gap-3 p-3 bg-white border border-slate-200 rounded-lg">
            <div className={`shrink-0 w-8 h-8 rounded-md flex items-center justify-center ${meta.color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">{meta.label}</span>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {new Date(log.created_date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{log.details}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}