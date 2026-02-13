"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Download,
  X,
  CalendarClock,
  FileText,
  Loader2,
} from "lucide-react";

type BookingStatusType = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "PENDING_PAYMENT";

const STATUS_CONFIG: Record<BookingStatusType, { variant: "success" | "default" | "danger" | "warning"; labelTh: string; labelEn: string }> = {
  CONFIRMED: { variant: "success", labelTh: "ยืนยันแล้ว", labelEn: "Confirmed" },
  COMPLETED: { variant: "default", labelTh: "เรียนแล้ว", labelEn: "Completed" },
  CANCELLED: { variant: "danger", labelTh: "ยกเลิก", labelEn: "Cancelled" },
  PENDING_PAYMENT: { variant: "warning", labelTh: "รอชำระเงิน", labelEn: "Pending Payment" },
};

interface BookingFromAPI {
  id: string;
  status: BookingStatusType;
  createdAt: string;
  student: { name: string; nickname: string | null };
  session: {
    startDatetime: string;
    endDatetime: string;
    course: { titleTh: string; titleEn: string };
    instructor?: { user?: { name: string } };
    branch?: { nameTh: string; nameEn: string };
  };
  pricingPlan?: { price: number } | null;
}

export default function MyBookingsPage() {
  const t = useTranslations();
  const tb = useTranslations("booking");
  const isTh = t("common.language") === "ภาษา";
  const { data: authSession } = useSession();
  const userId = (authSession?.user as { id?: string })?.id;

  const [bookings, setBookings] = useState<BookingFromAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    async function fetchBookings() {
      try {
        const res = await fetch(`/api/bookings?userId=${userId}`);
        const data = await res.json();
        if (data.bookings) setBookings(data.bookings);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
  }, [userId]);

  const filters = [
    { value: "ALL", labelTh: "ทั้งหมด", labelEn: "All" },
    { value: "CONFIRMED", labelTh: "ยืนยันแล้ว", labelEn: "Confirmed" },
    { value: "PENDING_PAYMENT", labelTh: "รอชำระเงิน", labelEn: "Pending" },
    { value: "COMPLETED", labelTh: "เรียนแล้ว", labelEn: "Completed" },
    { value: "CANCELLED", labelTh: "ยกเลิก", labelEn: "Cancelled" },
  ];

  const filteredBookings = filter === "ALL"
    ? bookings
    : bookings.filter((b) => b.status === filter);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return isTh
      ? d.toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short" })
      : d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
  };

  const formatTime = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    return `${s.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} - ${e.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-primary-dark py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold text-cream">
            {t("profile.myBookings")}
          </h1>
          <p className="mt-1 text-sage">
            {isTh ? `${bookings.length} รายการ` : `${bookings.length} bookings`}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Filters */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                filter === f.value
                  ? "bg-primary text-cream"
                  : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
              }`}
            >
              {isTh ? f.labelTh : f.labelEn}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const statusConfig = STATUS_CONFIG[booking.status] ?? STATUS_CONFIG.PENDING_PAYMENT;
            const canCancel = booking.status === "CONFIRMED" || booking.status === "PENDING_PAYMENT";
            const canReschedule = booking.status === "CONFIRMED";
            return (
              <Card key={booking.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row">
                    {/* Date Column */}
                    <div className="flex items-center justify-center bg-primary-light p-4 sm:w-28 sm:flex-col">
                      <Calendar className="h-5 w-5 text-primary sm:mb-1" />
                      <p className="ml-2 text-xs font-semibold text-primary-dark sm:ml-0 sm:text-center">
                        {formatDate(booking.session.startDatetime)}
                      </p>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-base font-bold text-neutral-800">
                            {isTh ? booking.session.course.titleTh : booking.session.course.titleEn}
                          </h3>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {booking.student.nickname || booking.student.name} &middot; {booking.id.slice(0, 12)}
                          </p>
                        </div>
                        <Badge variant={statusConfig.variant}>
                          {isTh ? statusConfig.labelTh : statusConfig.labelEn}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs text-neutral-500 mb-3">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatTime(booking.session.startDatetime, booking.session.endDatetime)}
                        </span>
                        {booking.session.instructor?.user?.name && (
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" /> {booking.session.instructor.user.name}
                          </span>
                        )}
                        {booking.session.branch && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {isTh ? booking.session.branch.nameTh : booking.session.branch.nameEn}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-primary">
                          {booking.pricingPlan ? `฿${booking.pricingPlan.price.toLocaleString()}` : "—"}
                        </span>
                        <div className="flex gap-2">
                          {canReschedule && (
                            <Button variant="outline" size="sm">
                              <CalendarClock className="h-3.5 w-3.5" />
                              {tb("reschedule")}
                            </Button>
                          )}
                          {canCancel && (
                            <Button variant="ghost" size="sm" className="text-danger hover:text-danger hover:bg-red-50">
                              <X className="h-3.5 w-3.5" />
                              {tb("cancelBooking")}
                            </Button>
                          )}
                          {booking.status === "COMPLETED" && (
                            <Button variant="outline" size="sm">
                              <Download className="h-3.5 w-3.5" />
                              {tb("downloadReceipt")}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredBookings.length === 0 && (
          <div className="flex flex-col items-center py-20 text-center">
            <FileText className="mb-4 h-16 w-16 text-neutral-300" />
            <p className="text-lg font-semibold text-neutral-600">
              {isTh ? "ไม่มีรายการจอง" : "No bookings found"}
            </p>
            <Link href="/courses" className="mt-4">
              <Button>{isTh ? "ดูคอร์สทั้งหมด" : "Browse Courses"}</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
