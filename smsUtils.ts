import { secrets } from "base44:runtime";

/**
 * Normalizes an Indian phone number to international format (+91XXXXXXXXXX).
 * Handles formats like: 9876543210, 09876543210, +919876543210, 91-9876543210.
 * Returns null if the number is not a valid 10-digit Indian mobile.
 */
function normalizeIndianPhone(raw: string): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return "+91" + digits;
}

/**
 * Sends an OTP message to a citizen's phone via textbee.dev SMS gateway.
 * Returns { sent: boolean, error?: string }.
 */
export async function sendOtpSms(
  rawPhone: string,
  otpCode: string,
  citizenName: string,
  doctorName: string
): Promise<{ sent: boolean; error?: string }> {
  const apiKey = secrets.get("TEXTBEE_API_KEY");
  const deviceId = secrets.get("TEXTBEE_DEVICE_ID");
  if (!apiKey || !deviceId) {
    return { sent: false, error: "Textbee credentials not configured" };
  }

  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    return { sent: false, error: "Invalid phone number" };
  }

  const message =
    `Dear ${citizenName}, your MedBridge consent OTP is ${otpCode}. ` +
    `Dr. ${doctorName} requested access to your ABHA health records. ` +
    `Valid for 10 minutes. Share only if you consent. — MedBridge`;

  try {
    const res = await fetch(
      `https://api.textbee.dev/api/v1/gateway/devices/${deviceId}/send-sms`,
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ recipients: [phone], message }),
      }
    );
    if (!res.ok) {
      const text = await res.text();
      return { sent: false, error: `Textbee error ${res.status}: ${text}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, error: err.message };
  }
}