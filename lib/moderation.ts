// moderation wrapper: keywords + Gemini moderation
import { moderateWithGemini } from './ai.server';

const KEYWORDS = ['fake id','passport','forgery','bomb','weapon','counterfeit','illegal','ssn','social security'];

export async function moderateText(text: string) {
  const lower = (text || '').toLowerCase();
  for (const k of KEYWORDS) if (lower.includes(k)) return { allowed: false, reason: `keyword:${k}` };

  // Always use Gemini moderation
  const verdict = await moderateWithGemini(text);
  return verdict;
}
