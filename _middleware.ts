import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const locale = req.headers.get('accept-language')?.split(',')[0].split('-')[0] || 'en';
  const url = req.nextUrl.clone();
  if (!url.pathname.startsWith(`/${locale}`)) {
    url.pathname = `/${locale}${url.pathname}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
