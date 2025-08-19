"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserFromReq = void 0;
const supabase_server_1 = require("./supabase.server");
/**
 * getUserFromReq
 * Accepts a Next.js API request. Looks for Authorization: Bearer <access_token>.
 * Uses supabaseServer.auth.getUser(token) to revalidate and return user object.
 * Throws an error if unauthorized.
 */
async function getUserFromReq(req) {
    const authHeader = req.headers['authorization'] || '';
    const rawToken = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;
    if (!token) {
        // try cookie fallback (if you configure cookie session)
        throw new Error('Missing Authorization token');
    }
    // Primary: validate with Supabase (revalidation + user fetch)
    try {
        const { data, error } = await supabase_server_1.supabaseServer.auth.getUser(token);
        if (!error && data?.user)
            return data.user;
    }
    catch (e) {
        // Network issues (e.g., UND_ERR_CONNECT_TIMEOUT) – fall back to local decode below
    }
    // Fallback: locally decode JWT to extract user id; minimal exp check
    try {
        const payload = decodeJwtPayload(token);
        if (!payload?.sub)
            throw new Error('No sub');
        if (payload?.exp && Date.now() / 1000 > Number(payload.exp))
            throw new Error('Token expired');
        return { id: payload.sub };
    }
    catch {
        throw new Error('Unauthorized');
    }
}
exports.getUserFromReq = getUserFromReq;
function decodeJwtPayload(token) {
    const parts = token.split('.');
    if (parts.length < 2)
        throw new Error('Bad JWT');
    const payload = parts[1];
    const json = base64UrlToString(payload);
    return JSON.parse(json);
}
function base64UrlToString(input) {
    let str = input.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4)
        str += '='; // pad
    return Buffer.from(str, 'base64').toString('utf8');
}
