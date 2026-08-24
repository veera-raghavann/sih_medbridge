// Shared utilities for MedBridge health record system

/**
 * Generates a 14-digit ABHA-format Health ID: XX-XXXX-XXXX-XXXX
 */
export function generateHealthId(): string {
  const segment = (len: number): string => {
    let s = '';
    for (let i = 0; i < len; i++) {
      s += Math.floor(Math.random() * 10).toString();
    }
    return s;
  };
  return `${segment(2)}-${segment(4)}-${segment(4)}-${segment(4)}`;
}

/**
 * Generates a 6-digit OTP code
 */
export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generates an OTP expiry timestamp (10 minutes from now)
 */
export function generateOtpExpiry(): string {
  return new Date(Date.now() + 10 * 60 * 1000).toISOString();
}

/**
 * Generates a session expiry timestamp (30 minutes from now)
 */
export function generateSessionExpiry(): string {
  return new Date(Date.now() + 30 * 60 * 1000).toISOString();
}

/**
 * Checks if an OTP is still valid (not expired)
 */
export function isOtpValid(expiryIso: string): boolean {
  return new Date(expiryIso).getTime() > Date.now();
}

/**
 * Checks if a session is still active (not expired)
 */
export function isSessionActive(expiresAtIso: string): boolean {
  return new Date(expiresAtIso).getTime() > Date.now();
}

/**
 * Masks an Aadhaar number, showing only last 4 digits
 */
export function maskAadhaar(aadhaar: string): string {
  const digits = aadhaar.replace(/\D/g, '');
  if (digits.length < 4) return aadhaar;
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

/**
 * Calculates age from date of birth
 */
export function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}