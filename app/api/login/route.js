import { NextResponse } from 'next/server';

export function GET(request) {
  const state = crypto.randomUUID();
  const url = new URL('https://discord.com/oauth2/authorize');
  url.search = new URLSearchParams({
    client_id: process.env.NEXT_PUBLIC_CLIENT_ID,
    redirect_uri: `${request.nextUrl.origin}/api/callback`,
    response_type: 'code',
    scope: 'identify guilds',
    state,
  }).toString();
  const res = NextResponse.redirect(url);
  res.cookies.set('state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 600, path: '/' });
  return res;
}
