import { createSupabaseServerClient } from '@elverse/shared-supabase/server';
import { NextResponse, type NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const requestedPath = url.searchParams.get('next');
  const nextPath =
    requestedPath?.startsWith('/') && !requestedPath.startsWith('//')
      ? requestedPath
      : '/dashboard';

  if (!code) {
    return NextResponse.redirect(new URL('/sign-in?error=callback', url));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL('/sign-in?error=callback', url));
  }

  return NextResponse.redirect(new URL(nextPath, url));
}
