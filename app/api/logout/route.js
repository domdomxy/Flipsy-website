import { NextResponse } from 'next/server';

export function GET(request) {
  const res = NextResponse.redirect(`${request.nextUrl.origin}/`);
  res.cookies.delete('token');
  res.cookies.delete('tz_sent'); // the next account sends its own
  return res;
}
