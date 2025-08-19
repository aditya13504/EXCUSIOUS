"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.middleware = void 0;
const server_1 = require("next/server");
function middleware(req) {
    const locale = req.headers.get('accept-language')?.split(',')[0].split('-')[0] || 'en';
    const url = req.nextUrl.clone();
    if (!url.pathname.startsWith(`/${locale}`)) {
        url.pathname = `/${locale}${url.pathname}`;
        return server_1.NextResponse.redirect(url);
    }
    return server_1.NextResponse.next();
}
exports.middleware = middleware;
