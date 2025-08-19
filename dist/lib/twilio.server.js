"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeCall = exports.sendSms = exports.client = exports.twilioEnabled = void 0;
const twilio_1 = __importDefault(require("twilio"));
const SID = process.env.TWILIO_ACCOUNT_SID || '';
const TOKEN = process.env.TWILIO_AUTH_TOKEN || '';
const FROM_SMS = process.env.TWILIO_FROM_SMS || '';
const FROM_VOICE = process.env.TWILIO_FROM_VOICE || FROM_SMS;
const WHITELIST = (process.env.TWILIO_WHITELIST || '').split(',').map(s => s.trim()).filter(Boolean);
exports.twilioEnabled = !!(SID && TOKEN && (FROM_SMS || FROM_VOICE));
exports.client = exports.twilioEnabled ? (0, twilio_1.default)(SID, TOKEN) : null;
function isAllowed(dest) {
    // If no whitelist configured, allow all destinations by default (per user request)
    if (!WHITELIST.length)
        return true;
    return WHITELIST.includes(dest);
}
async function sendSms(to, body) {
    if (!exports.twilioEnabled)
        throw new Error('Twilio not configured');
    if (!isAllowed(to))
        throw new Error('Destination not allowed');
    return exports.client.messages.create({ from: FROM_SMS, to, body });
}
exports.sendSms = sendSms;
async function placeCall(to, twimlUrl) {
    if (!exports.twilioEnabled)
        throw new Error('Twilio not configured');
    if (!isAllowed(to))
        throw new Error('Destination not allowed');
    return exports.client.calls.create({ from: FROM_VOICE, to, url: twimlUrl });
}
exports.placeCall = placeCall;
