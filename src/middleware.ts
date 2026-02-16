import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { decode } from "next-auth/jwt";

const intlMiddleware = createMiddleware(routing);

const protectedRoutes = [
  "/booking",
  "/my-bookings",
  "/profile",
  "/schedule",
  "/admin",
  "/instructor",
];

const adminRoutes = ["/admin"];
const instructorRoutes = ["/instructor"];

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Strip locale prefix to get the actual path
  const pathnameWithoutLocale = pathname.replace(/^\/(th|en)/, "") || "/";

  // Check if this is a protected route
  const isProtected = protectedRoutes.some((route) =>
    pathnameWithoutLocale.startsWith(route)
  );

  if (isProtected) {
    // Read JWT from cookie (Edge-safe, no Prisma/bcrypt needed)
    const cookieName =
      process.env.NODE_ENV === "production"
        ? "__Secure-authjs.session-token"
        : "authjs.session-token";
    const token = req.cookies.get(cookieName)?.value;

    let decoded: { role?: string } | null = null;
    if (token) {
      try {
        decoded = (await decode({
          token,
          secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET ?? "",
          salt: cookieName,
        })) as { role?: string } | null;
      } catch {
        decoded = null;
      }
    }

    if (!decoded) {
      const locale = pathname.startsWith("/en") ? "en" : "th";
      const loginUrl = new URL(`/${locale}/login`, req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const role = decoded.role;

    // Admin route check
    if (adminRoutes.some((r) => pathnameWithoutLocale.startsWith(r)) && role !== "ADMIN") {
      const locale = pathname.startsWith("/en") ? "en" : "th";
      const forbiddenUrl = new URL(`/${locale}/forbidden`, req.url);
      forbiddenUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(forbiddenUrl);
    }

    // Instructor route check
    if (instructorRoutes.some((r) => pathnameWithoutLocale.startsWith(r)) && role !== "INSTRUCTOR" && role !== "ADMIN") {
      const locale = pathname.startsWith("/en") ? "en" : "th";
      const forbiddenUrl = new URL(`/${locale}/forbidden`, req.url);
      forbiddenUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(forbiddenUrl);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ["/", "/(th|en)/:path*"],
};
