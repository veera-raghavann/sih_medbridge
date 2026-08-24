import React, { useState, useEffect } from 'react';
import MedBridgeHeader from '@/components/medbridge/MedBridgeHeader';
import DoctorOnboarding from '@/components/medbridge/DoctorOnboarding';
import ConsentFlow from '@/components/medbridge/ConsentFlow';
import SessionHeader from '@/components/medbridge/SessionHeader';
import ReconciliationSummary from '@/components/medbridge/ReconciliationSummary';
import ClinicalQuery from '@/components/medbridge/ClinicalQuery';
import RawRecordsPanel from '@/components/medbridge/RawRecordsPanel';
import { storage } from '@/lib/medbridgeStorage';
import { Brain, ArrowRight, Stethoscope, FileSearch, MessageSquare, FolderOpen, Columns2, Rows3 } from 'lucide-react';

export default function MedBridge() {
  const [doctor, setDoctor] = useState(null);
  const [session, setSession] = useState(null);
  const [splitView, setSplitView] = useState(false);

  useEffect(() => {
    setDoctor(storage.getDoctor());
  }, []);

  const handleDoctorComplete = (doc) => {
    setDoctor(storage.getDoctor());
  };

  const handleConsentGranted = (sessionData) => {
    setSession(sessionData);
  };

  const handleExitSession = () => {
    setSession(null);
  };

  const handleSignOut = () => {
    storage.clearDoctor();
    setDoctor(null);
    setSession(null);
  };

  if (!doctor) {
    return (
      <div className="min-h-screen bg-mb-clinical">
        <MedBridgeHeader doctor={null} onSignOut={handleSignOut} />
        <DoctorOnboarding onComplete={handleDoctorComplete} />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-mb-clinical">
        <MedBridgeHeader doctor={doctor} onSignOut={handleSignOut} />
        <ConsentFlow doctor={doctor} onConsentGranted={handleConsentGranted} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mb-clinical">
      <MedBridgeHeader doctor={doctor} onSignOut={handleSignOut} />
      <SessionHeader session={session} onExit={handleExitSession} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* View mode toggle */}
        <div className="flex items-center justify-between mb-5">
          <div className="text-sm text-slate-500">
            <span className="font-medium text-slate-700">{session.citizen_name}</span>
            <span className="text-slate-300 mx-1.5">·</span>
            <span className="font-mono text-xs">{session.citizen_id}</span>
          </div>
          <div className="inline-flex bg-white rounded-lg border border-slate-200 p-0.5">
            <button
              onClick={() => setSplitView(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition ${!splitView ? 'bg-mb-navy text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Rows3 className="w-3.5 h-3.5" /> Stacked
            </button>
            <button
              onClick={() => setSplitView(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition ${splitView ? 'bg-mb-navy text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Columns2 className="w-3.5 h-3.5" /> Split View
            </button>
          </div>
        </div>

        {splitView ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: AI Summary + Clinical Query */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-mb-teal/10 flex items-center justify-center">
                    <FileSearch className="w-4 h-4 text-mb-teal" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">AI Reconciliation Summary</h2>
                    <p className="text-xs text-slate-500">Cross-referenced health records with conflict detection</p>
                  </div>
                </div>
                <ReconciliationSummary session={session} doctor={doctor} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-mb-navy/10 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-mb-navy" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Clinical Query</h2>
                    <p className="text-xs text-slate-500">Ask questions about this patient</p>
                  </div>
                </div>
                <ClinicalQuery session={session} doctor={doctor} />
              </div>
            </div>

            {/* Right: Source Documents (sticky, independently scrollable) */}
            <div className="lg:sticky lg:top-32 lg:self-start">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <FolderOpen className="w-4 h-4 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Source Documents</h2>
                  <p className="text-xs text-slate-500">Original health records for side-by-side verification</p>
                </div>
              </div>
              <RawRecordsPanel session={session} />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-mb-teal/10 flex items-center justify-center">
                    <FileSearch className="w-4 h-4 text-mb-teal" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">AI Reconciliation Summary</h2>
                    <p className="text-xs text-slate-500">Cross-referenced health records with conflict detection</p>
                  </div>
                </div>
                <ReconciliationSummary session={session} doctor={doctor} />
              </div>
              <div className="lg:col-span-2">
                <div className="lg:sticky lg:top-32">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-mb-navy/10 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-mb-navy" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Clinical Query</h2>
                      <p className="text-xs text-slate-500">Ask questions about this patient</p>
                    </div>
                  </div>
                  <ClinicalQuery session={session} doctor={doctor} />
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <FolderOpen className="w-4 h-4 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Source Documents</h2>
                  <p className="text-xs text-slate-500">Original health records from linked hospitals and clinics</p>
                </div>
              </div>
              <RawRecordsPanel session={session} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}