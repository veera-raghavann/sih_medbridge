import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Building2, Calendar, Lightbulb } from 'lucide-react';

const SEVERITY_META = {
  high: { label: 'High Priority', color: 'border-red-300 bg-red-50', badge: 'bg-red-500 text-white' },
  medium: { label: 'Medium Priority', color: 'border-amber-300 bg-amber-50', badge: 'bg-amber-500 text-white' },
  low: { label: 'Low Priority', color: 'border-yellow-200 bg-yellow-50', badge: 'bg-yellow-500 text-white' },
};

function ClaimCard({ claim, label }) {
  return (
    <div className="flex-1 bg-white rounded-lg border border-slate-200 p-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-2">{label}</div>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
        <Building2 className="w-3 h-3" />
        {claim.source}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
        <Calendar className="w-3 h-3" />
        {new Date(claim.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
      </div>
      <p className="text-sm text-slate-800 leading-relaxed">{claim.statement}</p>
    </div>
  );
}

export default function ConflictFlag({ conflict }) {
  const [expanded, setExpanded] = useState(true);
  const meta = SEVERITY_META[conflict.severity] || SEVERITY_META.medium;

  return (
    <div className={`rounded-xl border-2 ${meta.color} overflow-hidden`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 p-3 text-left"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${meta.badge}`}>
              {meta.label}
            </span>
            <span className="text-xs font-medium text-slate-600">Record Conflict</span>
          </div>
          <p className="text-sm font-medium text-slate-800 mt-1">{conflict.description}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <ClaimCard claim={conflict.claim_a} label="Source A" />
            <div className="flex items-center justify-center">
              <div className="text-xs font-bold text-amber-600 bg-amber-100 rounded-full px-2 py-1">VS</div>
            </div>
            <ClaimCard claim={conflict.claim_b} label="Source B" />
          </div>
          <div className="flex items-start gap-2 bg-mb-teal/5 border border-mb-teal/20 rounded-lg p-3">
            <Lightbulb className="w-4 h-4 text-mb-teal shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-mb-teal uppercase tracking-wide mb-0.5">Clinical Recommendation</div>
              <p className="text-sm text-slate-700">{conflict.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}