import twilio from 'twilio';

const SID = process.env.TWILIO_ACCOUNT_SID || '';
const TOKEN = process.env.TWILIO_AUTH_TOKEN || '';
const FROM_SMS = process.env.TWILIO_FROM_SMS || '';
const FROM_VOICE = process.env.TWILIO_FROM_VOICE || FROM_SMS;
const WHITELIST = (process.env.TWILIO_WHITELIST || '').split(',').map(s => s.trim()).filter(Boolean);

export const twilioEnabled = !!(SID && TOKEN && (FROM_SMS || FROM_VOICE));
export const client = twilioEnabled ? twilio(SID, TOKEN) : (null as any);

function isAllowed(dest: string) {
  // If no whitelist configured, allow all destinations by default (per user request)
  if (!WHITELIST.length) return true;
  return WHITELIST.includes(dest);
}

export async function sendSms(to: string, body: string) {
  if (!twilioEnabled) throw new Error('Twilio not configured');
  if (!isAllowed(to)) throw new Error('Destination not allowed');
  return client.messages.create({ from: FROM_SMS, to, body });
}

export async function placeCall(to: string, twimlUrl: string) {
  if (!twilioEnabled) throw new Error('Twilio not configured');
  if (!isAllowed(to)) throw new Error('Destination not allowed');
  return client.calls.create({ from: FROM_VOICE, to, url: twimlUrl });
}
