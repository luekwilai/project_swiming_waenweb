import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default async function ForbiddenPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { locale } = await params;
  const { from } = await searchParams;
  const isTh = locale === "th";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>

        <h1 className="font-serif text-2xl font-bold text-primary-dark">
          {isTh ? "ไม่มีสิทธิ์เข้าถึง" : "Access Denied"}
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          {isTh
            ? "บัญชีของคุณไม่มีสิทธิ์เข้าหน้านี้ กรุณาเข้าสู่ระบบด้วยบัญชีที่มีสิทธิ์เหมาะสม"
            : "Your account does not have permission to access this page. Please sign in with an authorized account."}
        </p>

        {from && (
          <p className="mt-2 text-xs text-neutral-400">
            {isTh ? "หน้าที่พยายามเข้าถึง:" : "Requested path:"} {from}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4" />
              {isTh ? "กลับหน้าหลัก" : "Back to Home"}
            </Button>
          </Link>
          <Link href="/login">
            <Button className="w-full sm:w-auto">{isTh ? "เข้าสู่ระบบใหม่" : "Sign In"}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
