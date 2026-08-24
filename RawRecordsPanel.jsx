const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import {
  Loader2, Search, AlertTriangle, Stethoscope, Pill, FlaskConical,
  Activity, Syringe, FileText, Building2, Calendar
} from 'lucide-react';

const RECORD_META = {
  allergy: { label: 'Allergy', icon: AlertTriangle },
  diagnosis: { label: 'Diagnosis', icon: Stethoscope },
  medication: { label: 'Medication', icon: Pill },
  lab: { label: 'Lab Result', icon: FlaskConical },
  vital: { label: 'Vital', icon: Activity },
  immunization: { label: 'Immunization', icon: Syringe },
  discharge: { label: 'Discharge', icon: FileText },
};

const TYPE_ORDER = ['allergy', 'diagnosis', 'medication', 'lab', 'vital', 'immunization', 'discharge'];

export default function RawRecordsPanel({ session }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const data = await db.entities.HealthRecord.filter(
          { citizen_id: session.citizen_id }, '-source_date', 100
        );
        setRecords(data || []);
      } catch {
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
  }, [session.citizen_id]);

  const filtered = records.filter(r => {
    if (typeFilter !== 'all' && r.record_type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return r.title?.toLowerCase().includes(q) ||
        r.source_hospital?.toLowerCase().includes(q) ||
        r.details?.toLowerCase().includes(q);
    }
    return true;
  });

  const availableTypes = TYPE_ORDER.filter(t => records.some(r => r.record_type === t));

  return (
    <div className="bg-white rounded-xl border border-slate-200">
      {/* Header + Search */}
      <div className="p-4 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Underlying Documents</h3>
            <p className="text-xs text-slate-500">{records.length} raw source records from linked hospitals</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search records..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:ring-2 focus:ring-mb-teal/30 focus:border-mb-teal outline-none"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${typeFilter === 'all' ? 'bg-mb-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              All ({records.length})
            </button>
            {availableTypes.map(type => {
              const meta = RECORD_META[type];
              const count = records.filter(r => r.record_type === type).length;
              return (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${typeFilter === type ? 'bg-mb-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {meta.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Records list */}
      <div className="p-4 max-h-[600px] overflow-y-auto scrollbar-thin">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-mb-teal animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-sm text-slate-400">
            No records match your filter.
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((record, idx) => {
              const meta = RECORD_META[record.record_type] || { icon: FileText, label: record.record_type };
              const Icon = meta.icon;
              return (
                <div key={idx} className="border border-slate-100 rounded-lg p-3 hover:border-slate-200 transition">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900">{record.title}</div>
                        <span className="text-[10px] uppercase tracking-wide text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded shrink-0">{meta.label}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {record.source_hospital}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(record.source_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{record.details}</p>
                      {record.structured_data && Object.keys(record.structured_data).length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-50">
                          <div className="flex flex-wrap gap-1.5">
                            {Object.entries(record.structured_data).map(([key, val]) => (
                              <span key={key} className="text-[10px] bg-slate-50 text-slate-600 px-1.5 py-0.5 rounded border border-slate-100">
                                <span className="font-medium text-slate-500">{key}:</span> {String(val)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}