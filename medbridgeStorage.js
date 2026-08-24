// Local storage helpers for MedBridge citizen/doctor identity persistence

export const storage = {
  getCitizenHealthId: () => localStorage.getItem('medbridge_citizen_health_id'),
  setCitizenHealthId: (id) => localStorage.setItem('medbridge_citizen_health_id', id),
  clearCitizen: () => localStorage.removeItem('medbridge_citizen_health_id'),

  getDoctor: () => {
    const raw = localStorage.getItem('medbridge_doctor');
    return raw ? JSON.parse(raw) : null;
  },
  setDoctor: (doctor) => {
    const id = 'doc_' + doctor.name.toLowerCase().replace(/\s/g, '_');
    localStorage.setItem('medbridge_doctor', JSON.stringify({ ...doctor, id }));
  },
  clearDoctor: () => localStorage.removeItem('medbridge_doctor'),
};

export function calculateAge(dob) {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

export const RECORD_TYPE_META = {
  diagnosis: { label: 'Diagnosis', icon: 'Stethoscope', color: 'text-blue-600 bg-blue-50' },
  allergy: { label: 'Allergy', icon: 'AlertTriangle', color: 'text-amber-600 bg-amber-50' },
  medication: { label: 'Medication', icon: 'Pill', color: 'text-purple-600 bg-purple-50' },
  lab: { label: 'Lab Test', icon: 'FlaskConical', color: 'text-teal-600 bg-teal-50' },
  vital: { label: 'Vital Sign', icon: 'Activity', color: 'text-rose-600 bg-rose-50' },
  immunization: { label: 'Immunization', icon: 'Syringe', color: 'text-green-600 bg-green-50' },
  discharge: { label: 'Discharge Summary', icon: 'FileText', color: 'text-slate-600 bg-slate-50' },
};

export const SAFETY_META = {
  safe: { label: 'Safe', color: 'text-green-700', bg: 'bg-green-100 border-green-300', icon: 'ShieldCheck' },
  caution: { label: 'Caution', color: 'text-amber-700', bg: 'bg-amber-100 border-amber-300', icon: 'AlertTriangle' },
  contraindicated: { label: 'Contraindicated', color: 'text-red-700', bg: 'bg-red-100 border-red-300', icon: 'XCircle' },
  informational: { label: 'Informational', color: 'text-blue-700', bg: 'bg-blue-100 border-blue-300', icon: 'Info' },
};