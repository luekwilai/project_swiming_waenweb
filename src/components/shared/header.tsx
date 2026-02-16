"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Waves, Menu, X, Globe, User } from "lucide-react";
import { useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { signOut } from "next-auth/react";

type SessionUser = {
  role?: string;
};

export function Header() {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/courses", label: t("courses") },
    { href: "/schedule", label: t("schedule") },
    { href: "/about", label: t("about") },
  ];

  const switchLocale = () => {
    const newLocale = locale === "th" ? "en" : "th";
    router.replace(pathname, { locale: newLocale });
  };

  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) {
          setSessionUser(null);
          return;
        }
        const session = await res.json();
        setSessionUser(session?.user ?? null);
      } catch {
        setSessionUser(null);
      }
    }

    loadSession();
  }, [pathname]);

  const dashboardHref = useMemo(() => {
    if (sessionUser?.role === "ADMIN") return "/admin";
    if (sessionUser?.role === "INSTRUCTOR") return "/instructor";
    return "/profile";
  }, [sessionUser?.role]);

  const dashboardLabel = locale === "th" ? "แดชบอร์ด" : "Dashboard";

  const handleLogout = async () => {
    await signOut({ callbackUrl: `/${locale}/login` });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200/40 bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-cream">
            <Waves className="h-5 w-5" />
          </div>
          <span className="text-xl font-serif font-bold text-primary-dark tracking-tight">
            {t("appName")}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                pathname === link.href
                  ? "bg-primary-light text-primary-dark"
                  : "text-neutral-500 hover:text-primary-dark hover:bg-primary-light/50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={switchLocale}
            className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-neutral-500 transition-colors hover:bg-primary-light/50 hover:text-primary-dark cursor-pointer"
          >
            <Globe className="h-4 w-4" />
            {locale === "th" ? "EN" : "TH"}
          </button>
          {sessionUser ? (
            <>
              <Link href={dashboardHref}>
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4" />
                  {dashboardLabel}
                </Button>
              </Link>
              <Button size="sm" variant="outline" onClick={handleLogout}>
                {t("logout")}
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4" />
                  {t("login")}
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">{t("register")}</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="rounded-full p-2 text-neutral-500 hover:bg-primary-light md:hidden cursor-pointer"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-neutral-200/40 bg-cream md:hidden">
          <nav className="flex flex-col px-4 py-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-3 text-base font-medium transition-colors ${
                  pathname === link.href
                    ? "bg-primary-light text-primary-dark"
                    : "text-neutral-500 hover:bg-primary-light/50"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-neutral-200/40" />
            <button
              onClick={switchLocale}
              className="flex items-center gap-2 rounded-xl px-3 py-3 text-base font-medium text-neutral-500 hover:bg-primary-light/50 cursor-pointer"
            >
              <Globe className="h-4 w-4" />
              {locale === "th" ? "English" : "ไทย"}
            </button>
            {sessionUser ? (
              <>
                <Link
                  href={dashboardHref}
                  className="rounded-xl px-3 py-3 text-base font-medium text-neutral-500 hover:bg-primary-light/50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {dashboardLabel}
                </Link>
                <Button
                  className="mt-2 w-full"
                  variant="outline"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await handleLogout();
                  }}
                >
                  {t("logout")}
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl px-3 py-3 text-base font-medium text-neutral-500 hover:bg-primary-light/50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t("login")}
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="mt-2 w-full">{t("register")}</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
