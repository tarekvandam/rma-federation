import { NextRequest, NextResponse } from "next/server";
import { AR_PATHS } from "./lib/localePath";

const ADMIN_EMAIL = "eng.tarek.sayed@gmail.com";

const SUPABASE_ORIGIN = "https://bqedictvigmpxscbjboq.supabase.co";

// Everything the site actually loads. Keep this list tight: it is the one
// place that decides which third parties may run script, be embedded, or be
// fetched from. The site's own scripts are allowed by a per-request nonce.
function contentSecurityPolicy(nonce: string) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${SUPABASE_ORIGIN} https://flagcdn.com https://images.unsplash.com https://img.youtube.com https://res.cloudinary.com`,
    "font-src 'self' data:",
    `connect-src 'self' ${SUPABASE_ORIGIN} https://api.emailjs.com`,
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    `media-src 'self' blob: ${SUPABASE_ORIGIN}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export async function middleware(request: NextRequest) {
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const csp = contentSecurityPolicy(nonce);
  const { pathname } = request.nextUrl;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  // Next reads the nonce off this request header and puts it on its own
  // script tags, so this header has to be set on the request as well as
  // on the response.
  requestHeaders.set("Content-Security-Policy", csp);

  const proceed = () => {
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.headers.set("Content-Security-Policy", csp);
    return res;
  };

  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    const rest = pathname.replace(/^\/ar/, "").replace(/\/+$/, "") || "/";
    // News posts have an Arabic page of their own under /ar/news/<slug>.
    const isNewsPost = rest.startsWith("/news/");
    if (!AR_PATHS.includes(rest) && !isNewsPost) {
      const url = request.nextUrl.clone();
      url.pathname = rest;
      return NextResponse.redirect(url);
    }
    requestHeaders.set("x-locale", "ar");
    return proceed();
  }

  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get("sb-access-token");
    const toLogin = () => {
      const res = NextResponse.redirect(new URL("/login", request.url));
      res.cookies.delete("sb-access-token");
      res.headers.set("Content-Security-Policy", csp);
      return res;
    };

    if (!token) return toLogin();

    // Ask Supabase whether this token is genuine (signature + expiry) and
    // who it belongs to. A hand-made cookie cannot pass this check.
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`, {
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          Authorization: `Bearer ${token.value}`,
        },
        cache: "no-store",
      });
      if (!res.ok) return toLogin();
      const user = await res.json();
      if (String(user?.email || "").toLowerCase() !== ADMIN_EMAIL) return toLogin();
    } catch {
      return toLogin();
    }
  }

  return proceed();
}

export const config = {
  // Runs on every page so the nonce-based policy reaches all of them, but
  // not on static assets, which carry no HTML.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
