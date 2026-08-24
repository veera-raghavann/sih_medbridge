const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useRef, useEffect } from 'react';

import {
  Send, Loader2, ShieldCheck, AlertTriangle, XCircle, Info,
  ChevronDown, ChevronUp, FileText, Brain, Lightbulb
} from 'lucide-react';
import { SAFETY_META } from '@/lib/medbridgeStorage';

const SAFETY_ICONS = {
  safe: ShieldCheck,
  caution: AlertTriangle,
  contraindicated: XCircle,
  informational: Info,
};

const SUGGESTED_QUERIES = [
  'Is it safe to prescribe amoxicillin?',
  'Any drug interactions with current medications?',
  'What allergies are documented for this patient?',
  'Are kidney function labs within safe range for prescribing?',
];

export default function ClinicalQuery({ session, doctor }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);

  const handleSubmit = async (q) => {
    const question = q || query;
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    setQuery(question);
    try {
      const response = await db.functions.invoke('clinicalQuery', {
        session_id: session.session_id,
        query: question,
        doctor_name: doctor.name,
        doctor_id: doctor.id,
      });
      setResult(response.data.result);
      setHistory(prev => [{ query: question, result: response.data.result }, ...prev].slice(0, 5));
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Query failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="mb-gradient p-4">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-5 h-5 text-white" />
          <h3 className="text-sm font-bold text-white">Clinical Query</h3>
        </div>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            disabled={loading}
            placeholder="Ask a clinical question about this patient..."
            className="flex-1 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40 px-3 py-2.5 text-sm focus:outline-none focus:bg-white/20 transition"
          />
          <button
            onClick={() => handleSubmit()}
            disabled={loading || !query.trim()}
            className="bg-mb-teal text-white rounded-lg px-4 py-2.5 flex items-center gap-1.5 disabled:opacity-50 hover:bg-mb-teal-light transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {SUGGESTED_QUERIES.map((q, idx) => (
            <button
              key={idx}
              onClick={() => { setQuery(q); handleSubmit(q); }}
              disabled={loading}
              className="text-xs text-white/70 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-2.5 py-1 transition disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{error}</div>
        )}

        {loading && !result && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-mb-teal animate-spin" />
            <span className="text-sm text-slate-500 ml-2">Analyzing patient records...</span>
          </div>
        )}

        {result && !loading && <ResultCard result={result} />}

        {history.length > 1 && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Previous Queries</div>
            {history.slice(1).map((item, idx) => (
              <ResultCard key={idx} result={item.result} query={item.query} compact />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultCard({ result, query, compact }) {
  const [showCitations, setShowCitations] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);
  const meta = SAFETY_META[result.safety_flag] || SAFETY_META.informational;
  const Icon = SAFETY_ICONS[result.safety_flag] || Info;

  return (
    <div className={`rounded-xl border ${meta.bg} p-4`}>
      {query && <div className="text-xs text-slate-500 mb-2 italic">"{query}"</div>}
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${meta.color} bg-white`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <span className={`text-xs font-bold uppercase tracking-wide ${meta.color}`}>
            {meta.label}
          </span>
        </div>
      </div>

      <p className="text-sm text-slate-800 leading-relaxed mb-3">{result.answer}</p>

      {result.recommendation && (
        <div className="flex items-start gap-2 bg-white rounded-lg p-3 mb-3 border border-slate-200">
          <Lightbulb className="w-4 h-4 text-mb-teal shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-semibold text-mb-teal uppercase tracking-wide mb-0.5">Recommendation</div>
            <p className="text-sm text-slate-700">{result.recommendation}</p>
          </div>
        </div>
      )}

      {result.conflicts_noted && result.conflicts_noted.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Conflicts Noted
          </div>
          <ul className="space-y-1">
            {result.conflicts_noted.map((c, idx) => (
              <li key={idx} className="text-xs text-amber-800">{c}</li>
            ))}
          </ul>
        </div>
      )}

      {!compact && (
        <>
          {result.reasoning && (
            <button
              onClick={() => setShowReasoning(!showReasoning)}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 mb-2"
            >
              {showReasoning ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {showReasoning ? 'Hide' : 'Show'} Reasoning
            </button>
          )}
          {showReasoning && result.reasoning && (
            <div className="text-xs text-slate-600 bg-slate-50 rounded-lg p-3 mb-2 leading-relaxed border border-slate-100">
              {result.reasoning}
            </div>
          )}

          {result.citations && result.citations.length > 0 && (
            <button
              onClick={() => setShowCitations(!showCitations)}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
            >
              {showCitations ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              Source Citations ({result.citations.length})
            </button>
          )}
          {showCitations && result.citations && (
            <div className="mt-2 space-y-2">
              {result.citations.map((cite, idx) => (
                <div key={idx} className="flex gap-2 text-xs bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-slate-700">{cite.title}</span>
                    <span className="text-slate-400"> · {cite.source} · {cite.date}</span>
                    {cite.relevance && <p className="text-slate-500 mt-0.5">{cite.relevance}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}