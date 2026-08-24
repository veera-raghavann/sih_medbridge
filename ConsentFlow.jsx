const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect, useRef } from 'react';

import { Search, Loader2, ShieldCheck, KeyRound, Clock, Mail, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react';

export default function ConsentFlow({ doctor, onConsentGranted }) {
  const [step, setStep] = useState('search');
  const [healthId, setHealthId] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [consentId, setConsentId] = useState(null);
  const [citizenName, setCitizenName] = useState('');
  const [demoOtp, setDemoOtp] = useState(null);
  const [emailSent, setEmailSent] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [otpExpiry, setOtpExpiry] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (step === 'otp_sent' && otpExpiry) {
      const interval = setInterval(() => {
        const left = Math.max(0, Math.floor((new Date(otpExpiry).getTime() - Date.now()) / 1000));
        setTimeLeft(left);
        if (left <= 0) {
          setStep('search');
          setError('OTP expired. Please request again.');
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, otpExpiry]);

  const handleRequestOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      const response = await db.functions.invoke('requestConsent', {
        health_id: healthId,
        doctor_name: doctor.name,
        doctor_id: doctor.id,
      });
      const data = response.data;
      setConsentId(data.consent_request_id);
      setCitizenName(data.citizen_name);
      setOtpExpiry(data.otp_expiry);
      setDemoOtp(data.demo_fallback ? data.demo_otp : null);
      setEmailSent(!!data.email_sent);
      setSmsSent(!!data.sms_sent);
      setStep('otp_sent');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeydown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setStep('verifying');
    try {
      const otpStr = otp.join('');
      const response = await db.functions.invoke('verifyConsent', {
        consent_request_id: consentId,
        otp_code: otpStr,
        doctor_name: doctor.name,
        doctor_id: doctor.id,
      });
      setStep('success');
      setTimeout(() => onConsentGranted(response.data), 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Verification failed');
      setStep('otp_sent');
    }
  };

  const resetFlow = () => {
    setStep('search');
    setOtp(['', '', '', '', '', '']);
    setHealthId('');
    setConsentId(null);
    setCitizenName('');
    setError(null);
    setDemoOtp(null);
    setEmailSent(false);
    setSmsSent(false);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {['Search', 'Consent', 'Access'].map((label, idx) => {
          const stepNum = step === 'search' ? 0 : step === 'otp_sent' || step === 'verifying' ? 1 : 2;
          const active = idx <= stepNum;
          return (
            <React.Fragment key={label}>
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${active ? 'mb-gradient text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {idx + 1}
                </div>
                <span className={`text-xs font-medium ${active ? 'text-slate-700' : 'text-slate-400'}`}>{label}</span>
              </div>
              {idx < 2 && <div className={`w-12 h-px ${idx < stepNum ? 'bg-mb-teal' : 'bg-slate-200'} transition`} />}
            </React.Fragment>
          );
        })}
      </div>

      {step === 'search' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-xl bg-mb-teal/10 flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6 text-mb-teal" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Search Patient by ABHA ID</h3>
            <p className="text-sm text-slate-500 mt-1">Enter the citizen's 14-digit Health ID to request consent</p>
          </div>
          <input
            type="text" value={healthId} onChange={e => setHealthId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && healthId && handleRequestOtp()}
            className="w-full text-center text-lg font-mono tracking-wider rounded-lg border border-slate-300 px-3 py-3 focus:ring-2 focus:ring-mb-teal/30 focus:border-mb-teal outline-none transition mb-4"
            placeholder="XX-XXXX-XXXX-XXXX"
          />
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</div>}
          <button
            onClick={handleRequestOtp} disabled={!healthId || loading}
            className="w-full mb-gradient text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending OTP...</> : <><KeyRound className="w-4 h-4" /> Request Consent OTP</>}
          </button>
        </div>
      )}

      {step === 'otp_sent' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
              <Mail className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">OTP Sent to Patient</h3>
            <p className="text-sm text-slate-500 mt-1">
              An OTP has been sent to <span className="font-medium text-slate-700">{citizenName}</span>.
            </p>
            <div className="flex items-center justify-center gap-2 mt-2">
              {emailSent && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-2.5 py-1">
                  <Mail className="w-3 h-3" /> Email
                </span>
              )}
              {smsSent && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
                  <MessageSquare className="w-3 h-3" /> SMS
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-2">Ask the patient to share the 6-digit code with you.</p>
          </div>

          {demoOtp && (
            <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <div className="text-xs text-amber-800">
                <span className="font-medium">Demo Mode:</span> Email delivery unavailable for this citizen. OTP: <span className="font-mono font-bold text-base">{demoOtp}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className={`text-sm font-mono ${timeLeft < 60 ? 'text-amber-600' : 'text-slate-500'}`}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} remaining
            </span>
          </div>

          <div className="flex justify-center gap-2 mb-5">
            {otp.map((digit, idx) => (
              <input
                key={idx} ref={el => otpRefs.current[idx] = el}
                type="text" inputMode="numeric" maxLength={1}
                value={digit} onChange={e => handleOtpChange(idx, e.target.value)}
                onKeyDown={e => handleOtpKeydown(idx, e)}
                className="w-11 h-14 text-center text-xl font-bold rounded-lg border-2 border-slate-300 focus:border-mb-teal focus:ring-2 focus:ring-mb-teal/20 outline-none transition"
              />
            ))}
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</div>}

          <div className="flex gap-2">
            <button
              onClick={resetFlow}
              className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-lg hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleVerifyOtp} disabled={otp.some(d => !d)}
              className="flex-[2] mb-gradient text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition"
            >
              <ShieldCheck className="w-4 h-4" /> Verify & Open Session
            </button>
          </div>
        </div>
      )}

      {step === 'verifying' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center">
          <Loader2 className="w-10 h-10 text-mb-teal animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900">Verifying OTP...</h3>
          <p className="text-sm text-slate-500 mt-1">Opening consent session</p>
        </div>
      )}

      {step === 'success' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center">
          <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Consent Verified</h3>
          <p className="text-sm text-slate-500 mt-1">30-minute access session opened. Loading health records...</p>
        </div>
      )}
    </div>
  );
}