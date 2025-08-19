"use strict";
/**
 * Minimal Web Crypto helpers for client-side signing.
 * These functions are intended for browser use.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicKeyJwk = exports.signBase64 = exports.generateKeyPair = void 0;
async function generateKeyPair() {
    const kp = await window.crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const pub = await window.crypto.subtle.exportKey('jwk', kp.publicKey);
    const priv = await window.crypto.subtle.exportKey('jwk', kp.privateKey);
    localStorage.setItem('ie_priv', JSON.stringify(priv));
    localStorage.setItem('ie_pub', JSON.stringify(pub));
    return { priv, pub };
}
exports.generateKeyPair = generateKeyPair;
async function signBase64(base64str) {
    const priv = localStorage.getItem('ie_priv');
    if (!priv)
        throw new Error('No private key; generate it first.');
    const jwk = JSON.parse(priv);
    const key = await window.crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const enc = new TextEncoder();
    const data = enc.encode(base64str);
    const sig = await window.crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, data);
    const arr = new Uint8Array(sig);
    let bin = '';
    for (let i = 0; i < arr.length; ++i)
        bin += String.fromCharCode(arr[i]);
    return btoa(bin);
}
exports.signBase64 = signBase64;
function getPublicKeyJwk() {
    const pub = localStorage.getItem('ie_pub');
    return pub ? JSON.parse(pub) : null;
}
exports.getPublicKeyJwk = getPublicKeyJwk;
