import { NextResponse } from 'next/server';

export function GET(request) {
  const res = NextResponse.redirect(`${request.nextUrl.origin}/`);
  res.cookies.delete('token');
  return res;
}
