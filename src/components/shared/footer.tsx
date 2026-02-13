import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Waves, Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  const t = useTranslations();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200/30 bg-primary-dark text-sage-light">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sage/30 text-cream">
                <Waves className="h-5 w-5" />
              </div>
              <span className="text-xl font-serif font-bold text-cream">
                {t("common.appName")}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-sage">
              {t("footer.description")}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-cream">
              {t("footer.quickLinks")}
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("common.home")}
                </Link>
              </li>
              <li>
                <Link href="/courses" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("common.courses")}
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("common.schedule")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("common.about")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-cream">
              {t("footer.support")}
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/faq" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("footer.faq")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("footer.termsOfService")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-sage hover:text-cream transition-colors">
                  {t("footer.privacyPolicy")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-cream">
              {t("footer.contactUs")}
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-sage">
                <Phone className="h-4 w-4 text-sage" />
                02-XXX-XXXX
              </li>
              <li className="flex items-center gap-2 text-sm text-sage">
                <Mail className="h-4 w-4 text-sage" />
                info@swimacademy.com
              </li>
              <li className="flex items-start gap-2 text-sm text-sage">
                <MapPin className="h-4 w-4 mt-0.5 text-sage" />
                Bangkok, Thailand
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-sage/20 pt-6 text-center text-xs text-sage/60">
          &copy; {currentYear} {t("common.appName")}. {t("footer.allRightsReserved")}
        </div>
      </div>
    </footer>
  );
}
