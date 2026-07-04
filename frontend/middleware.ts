import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value;
  const path = request.nextUrl.pathname;

  const isAuthRoute = path.startsWith('/login') || path.startsWith('/signup') || path.startsWith('/forgot-password');
  const isProtectedRoute = path.startsWith('/dashboard') || path.startsWith('/officer') || path.startsWith('/admin');

  if (!token && isProtectedRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token) {
    try {
      const decoded: any = jwtDecode(token);
      
      // If user is on an auth route but already logged in, redirect them
      if (isAuthRoute) {
        if (decoded.role === 'admin') return NextResponse.redirect(new URL('/admin', request.url));
        if (decoded.role === 'officer') return NextResponse.redirect(new URL('/officer', request.url));
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

      // Check role-based access for protected routes
      if (path.startsWith('/admin') && decoded.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (path.startsWith('/officer') && decoded.role !== 'officer') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (path.startsWith('/dashboard') && decoded.role !== 'applicant' && decoded.role !== 'admin') {
         // Officers shouldn't be in the applicant dashboard
         if (decoded.role === 'officer') return NextResponse.redirect(new URL('/officer', request.url));
      }
    } catch (e) {
      // Invalid token
      if (isProtectedRoute) {
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/officer/:path*', '/admin/:path*', '/login', '/signup', '/forgot-password'],
};
