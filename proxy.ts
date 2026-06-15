import { NextRequest, NextResponse } from "next/server";

// better-auth stores the session in this cookie
const SESSION_COOKIE = "better-auth.session_token";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has(SESSION_COOKIE);

  if (!hasSession) {
    const loginUrl = new URL("/auth/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/customer/:path*",
    "/booking/:path*",
    "/dashboard/:path*",
  ],
};
