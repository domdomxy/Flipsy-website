import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams, origin } = request.nextUrl;
  const fail = () => NextResponse.redirect(`${origin}/dashboard?error=1`);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  if (!code || !state || state !== request.cookies.get('state')?.value) return fail();

  const token = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_CLIENT_ID,
      client_secret: process.env.DISCORD_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${origin}/api/callback`,
    }),
  });
  if (!token.ok) return fail();
  const data = await token.json();

  const res = NextResponse.redirect(`${origin}/dashboard`);
  res.cookies.set('token', data.access_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: data.expires_in, path: '/' });
  res.cookies.delete('state');
  return res;
}
