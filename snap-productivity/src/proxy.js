import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-change-me"
);
const COOKIE_NAME = "snap_token";

export default async function proxy(request) {
  const { pathname } = request.nextUrl;

  // 1. Lewati aset statis, favicon, rute autentikasi publik (API auth), rute swagger, dan rute cron keep-alive
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth/") ||
    pathname === "/api/cron/keep-alive" ||
    pathname === "/favicon.ico" ||
    pathname === "/swagger" ||
    pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|ico|css|js)$/)
  ) {
    return NextResponse.next();
  }

  // Dapatkan token dari cookie
  const token = request.cookies.get(COOKIE_NAME)?.value;

  // Validasi token JWT
  let isValid = false;
  if (token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      isValid = true;
    } catch (err) {
      // Token tidak valid atau kedaluwarsa
      isValid = false;
    }
  }

  // 2. Lindungi rute halaman (/dashboard, /economy, /learning)
  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/economy") ||
    pathname.startsWith("/learning");

  if (isProtectedRoute) {
    if (!isValid) {
      // Hapus cookie yang tidak valid dan redirect ke /login
      const loginUrl = new URL("/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      if (token) {
        response.cookies.delete(COOKIE_NAME);
      }
      return response;
    }
    return NextResponse.next();
  }

  // 3. Lindungi rute API lainnya (selain /api/auth/* yang sudah dilewati di atas)
  if (pathname.startsWith("/api/")) {
    if (!isValid) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // 4. Jika mengakses halaman login/register tapi sudah login, redirect ke /dashboard
  if (pathname === "/login" || pathname === "/register") {
    if (isValid) {
      const dashboardUrl = new URL("/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Cocokkan semua path request kecuali yang dimulai dengan:
     * - _next/static (berkas statis)
     * - _next/image (optimasi gambar)
     * - favicon.ico
     * - berkas public (svg, png, jpg, jpeg, gif, webp)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
