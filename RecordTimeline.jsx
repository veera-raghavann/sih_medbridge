import React from 'react';
import { Stethoscope, AlertTriangle, Pill, FlaskConical, Activity, Syringe, FileText } from 'lucide-react';
import { RECORD_TYPE_META } from '@/lib/medbridgeStorage';

const ICON_MAP = { Stethoscope, AlertTriangle, Pill, FlaskConical, Activity, Syringe, FileText };

export default function RecordTimeline({ records }) {
  if (!records || records.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No health records linked yet.</p>
      </div>
    );
  }

  const sorted = [...records].sort((a, b) =>
    new Date(b.source_date).getTime() - new Date(a.source_date).getTime()
  );

  return (
    <div className="space-y-3">
      {sorted.map((record, idx) => {
        const meta = RECORD_TYPE_META[record.record_type] || RECORD_TYPE_META.diagnosis;
        const Icon = ICON_MAP[meta.icon] || FileText;
        return (
          <div
            key={record.id || idx}
            className="flex gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:shadow-sm transition"
          >
            <div className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${meta.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">{record.title}</h4>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {meta.label} · {record.source_hospital}
                  </div>
                </div>
                <div className="text-xs text-slate-400 whitespace-nowrap font-mono">
                  {new Date(record.source_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{record.details}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}