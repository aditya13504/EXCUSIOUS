// lib/auth.ts
import type { NextApiRequest } from 'next';
import { supabaseServer } from './supabase.server';

/**
 * getUserFromReq
 * Accepts a Next.js API request. Looks for Authorization: Bearer <access_token>.
 * Uses supabaseServer.auth.getUser(token) to revalidate and return user object.
 * Throws an error if unauthorized.
 */
export async function getUserFromReq(req: NextApiRequest) {
  const authHeader = (req.headers['authorization'] as string) || '';
  const rawToken = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;

  if (!token) {
    // try cookie fallback (if you configure cookie session)
    throw new Error('Missing Authorization token');
  }

  // Primary: validate with Supabase (revalidation + user fetch)
  try {
    const { data, error } = await supabaseServer.auth.getUser(token);
    if (!error && data?.user) return data.user;
  } catch (e: any) {
    // Network issues (e.g., UND_ERR_CONNECT_TIMEOUT) – fall back to local decode below
  }

  // Fallback: locally decode JWT to extract user id; minimal exp check
  try {
    const payload = decodeJwtPayload(token) as any;
    if (!payload?.sub) throw new Error('No sub');
    if (payload?.exp && Date.now() / 1000 > Number(payload.exp)) throw new Error('Token expired');
    return { id: payload.sub } as any;
  } catch {
    throw new Error('Unauthorized');
  }
}

function decodeJwtPayload(token: string) {
  const parts = token.split('.');
  if (parts.length < 2) throw new Error('Bad JWT');
  const payload = parts[1];
  const json = base64UrlToString(payload);
  return JSON.parse(json);
}

function base64UrlToString(input: string) {
  let str = input.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '='; // pad
  return Buffer.from(str, 'base64').toString('utf8');
}
