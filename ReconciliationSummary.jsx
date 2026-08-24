const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import {
  Loader2, AlertTriangle, FileText, ChevronDown, ChevronUp,
  Stethoscope, Pill, FlaskConical, Activity, Syringe, ShieldAlert, Brain, Download
} from 'lucide-react';
import ConflictFlag from './ConflictFlag';
import { exportReconciliationToPdf } from '@/lib/exportReconciliation';

const SECTION_ICONS = {
  allergy: AlertTriangle,
  diagnosis: Stethoscope,
  medication: Pill,
  lab: FlaskConical,
  vital: Activity,
  immunization: Syringe,
  discharge: FileText,
};

function SectionCard({ section }) {
  const [expanded, setExpanded] = useState(true);
  const Icon = SECTION_ICONS[section.type] || FileText;
  const hasConflicts = section.conflicts && section.conflicts.length > 0;

  return (
    <div className={`bg-white rounded-xl border ${hasConflicts ? 'border-amber-200' : 'border-slate-200'} overflow-hidden`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition"
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${hasConflicts ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold text-slate-900">{section.label}</div>
            <div className="text-xs text-slate-400">
              {section.records?.length || 0} record(s)
              {hasConflicts && <span className="text-amber-600 font-medium"> · {section.conflicts.length} conflict(s)</span>}
            </div>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {hasConflicts && section.conflicts.map((conflict, idx) => (
            <ConflictFlag key={idx} conflict={conflict} />
          ))}
          <div className="space-y-2">
            {section.records?.map((record, idx) => (
              <div key={idx} className="flex gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800">{record.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {record.source} · {new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{record.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ReconciliationSummary({ session, doctor }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReconciliation = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await db.functions.invoke('reconcileRecords', {
          session_id: session.session_id,
          doctor_name: doctor.name,
          doctor_id: doctor.id,
        });
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to reconcile records');
      } finally {
        setLoading(false);
      }
    };
    fetchReconciliation();
  }, [session.session_id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="relative">
          <div className="w-16 h-16 rounded-xl mb-gradient flex items-center justify-center">
            <Brain className="w-8 h-8 text-white animate-pulse" />
          </div>
        </div>
        <Loader2 className="w-6 h-6 text-mb-teal animate-spin mt-6 mb-3" />
        <h3 className="text-lg font-bold text-slate-900">Reconciling Health Records</h3>
        <p className="text-sm text-slate-500 mt-1">Cross-referencing all linked documents for conflicts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  const recon = data?.reconciliation;
  if (!recon) return null;

  const handleExport = () => exportReconciliationToPdf(recon, data?.citizen, session, doctor);

  return (
    <div className="space-y-4">
      {/* Patient Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900">Patient Summary</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 hidden sm:inline">{recon.patient_summary?.total_records || data?.record_count || 0} records analyzed</span>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-mb-teal hover:text-mb-teal-light bg-mb-teal/5 hover:bg-mb-teal/10 px-3 py-1.5 rounded-lg border border-mb-teal/20 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Name</div>
            <div className="text-sm font-medium text-slate-800">{recon.patient_summary?.full_name || data?.citizen?.full_name}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Age</div>
            <div className="text-sm font-medium text-slate-800">{recon.patient_summary?.age || '—'}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Blood Group</div>
            <div className="text-sm font-medium text-slate-800">{recon.patient_summary?.blood_group || data?.citizen?.blood_group || '—'}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Health ID</div>
            <div className="text-sm font-mono font-medium text-slate-800">{session.citizen_id}</div>
          </div>
        </div>
      </div>

      {/* Overall Flags */}
      {recon.overall_flags && recon.overall_flags.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-5 h-5 text-amber-600" />
            <h3 className="text-sm font-bold text-amber-900">Safety Flags</h3>
          </div>
          <ul className="space-y-1.5">
            {recon.overall_flags.map((flag, idx) => (
              <li key={idx} className="text-sm text-amber-800 flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Reconciliation Notes */}
      {recon.reconciliation_notes && (
        <div className="bg-mb-teal/5 border border-mb-teal/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Brain className="w-4 h-4 text-mb-teal" />
            <h3 className="text-sm font-bold text-mb-teal">Reconciliation Assessment</h3>
          </div>
          <p className="text-sm text-slate-700">{recon.reconciliation_notes}</p>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-3">
        {recon.sections?.map((section, idx) => (
          <SectionCard key={idx} section={section} />
        ))}
      </div>
    </div>
  );
}