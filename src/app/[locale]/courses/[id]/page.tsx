"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Clock,
  Users,
  Waves,
  MapPin,
  Star,
  Calendar,
  CheckCircle2,
  Award,
  Loader2,
} from "lucide-react";

interface CourseDetail {
  id: string;
  titleTh: string;
  titleEn: string;
  descriptionTh: string | null;
  descriptionEn: string | null;
  level: string;
  type: string;
  ageMin: number | null;
  ageMax: number | null;
  durationMinutes: number;
  maxCapacityPerSession: number;
  pricingPlans: { id: string; type: string; price: number; sessionCount: number | null }[];
  sessions: {
    id: string;
    startDatetime: string;
    endDatetime: string;
    capacity: number;
    bookedCount: number;
    instructor: { user: { name: string }; bioTh: string | null; bioEn: string | null; ratingAvg: number; certifications: string[] } | null;
    pool: { name: string; type: string } | null;
    branch: { nameTh: string; nameEn: string } | null;
    _count: { bookings: number };
  }[];
}

const PRICING_LABELS: Record<string, { th: string; en: string }> = {
  PER_SESSION: { th: "ต่อครั้ง", en: "Per Session" },
  PACKAGE: { th: "แพ็กเกจ", en: "Package" },
  MONTHLY: { th: "รายเดือน", en: "Monthly" },
  FULL_COURSE: { th: "เต็มคอร์ส", en: "Full Course" },
};

export default function CourseDetailPage() {
  const t = useTranslations();
  const isTh = t("common.language") === "ภาษา";
  const params = useParams();
  const courseId = params.id as string;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourse() {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        const data = await res.json();
        setCourse(data.course || null);
      } catch (err) {
        console.error("Failed to fetch course:", err);
      } finally {
        setLoading(false);
      }
    }
    if (courseId) fetchCourse();
  }, [courseId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-neutral-500">{isTh ? "กำลังโหลด..." : "Loading..."}</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream">
        <Waves className="mb-4 h-16 w-16 text-neutral-300" />
        <h2 className="text-lg font-semibold text-neutral-600">{isTh ? "ไม่พบคอร์ส" : "Course not found"}</h2>
        <Link href="/courses" className="mt-4">
          <Button variant="outline">{t("common.back")}</Button>
        </Link>
      </div>
    );
  }

  const firstInstructor = course.sessions.find((s) => s.instructor)?.instructor;
  const firstBranch = course.sessions.find((s) => s.branch)?.branch;

  const formatSessionDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayNames = isTh
      ? ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"]
      : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return dayNames[d.getDay()];
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="relative bg-primary-dark py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/courses" className="mb-4 inline-flex items-center gap-1 text-sm text-sage hover:text-cream transition-colors">
            <ArrowLeft className="h-4 w-4" />
            {t("common.back")}
          </Link>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge className="bg-sage/20 text-sage border-0">{t(`levels.${course.level}`)}</Badge>
            <Badge className="bg-sage/20 text-sage border-0">
              {course.type === "PRIVATE" ? t("courses.private") : t("courses.group")}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-bold text-cream sm:text-4xl">
            {isTh ? course.titleTh : course.titleEn}
          </h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-sage">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {course.durationMinutes} {t("courses.minutes")}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" /> {t("courses.ages")} {course.ageMin ?? 0}-{course.ageMax === 99 || !course.ageMax ? "∞" : course.ageMax} {t("courses.years")}
            </span>
            {firstBranch && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" /> {isTh ? firstBranch.nameTh : firstBranch.nameEn}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardContent className="p-6">
                <h2 className="mb-3 font-serif text-xl font-bold text-primary-dark">
                  {t("courses.courseDetail")}
                </h2>
                <p className="text-neutral-600 leading-relaxed">
                  {isTh ? course.descriptionTh : course.descriptionEn}
                </p>
              </CardContent>
            </Card>

            {/* Schedule */}
            <Card>
              <CardContent className="p-6">
                <h2 className="mb-4 font-serif text-xl font-bold text-primary-dark">
                  {t("courses.schedule")}
                </h2>
                {course.sessions.length > 0 ? (
                  <div className="space-y-3">
                    {course.sessions.map((session) => {
                      const spots = session.capacity - session.bookedCount;
                      return (
                        <div
                          key={session.id}
                          className={`flex items-center justify-between rounded-lg border p-4 transition-colors ${
                            spots <= 0
                              ? "border-neutral-200 bg-neutral-50 opacity-60"
                              : "border-neutral-200 hover:border-primary hover:bg-primary-light/30"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Calendar className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-sm font-semibold text-neutral-800">
                                {formatSessionDate(session.startDatetime)}
                              </p>
                              <p className="text-xs text-neutral-500">
                                {formatTime(session.startDatetime)} - {formatTime(session.endDatetime)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={spots <= 0 ? "danger" : spots <= 2 ? "warning" : "success"}>
                              {spots <= 0
                                ? t("courses.full")
                                : t("courses.spotsLeft", { count: spots })}
                            </Badge>
                            {spots > 0 && (
                              <Link href="/booking">
                                <Button size="sm">{t("courses.bookNow")}</Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-neutral-500">
                    {isTh ? "ยังไม่มีตารางเรียนในขณะนี้" : "No sessions scheduled at this time"}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Instructor */}
            {firstInstructor && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-4 font-serif text-xl font-bold text-primary-dark">
                    {t("courses.instructor")}
                  </h2>
                  <div className="flex items-start gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary text-xl font-bold shrink-0">
                      {firstInstructor.user.name[0]}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-neutral-800">
                        {firstInstructor.user.name}
                      </h3>
                      <div className="mb-2 flex items-center gap-1 text-sm text-warm">
                        <Star className="h-4 w-4 fill-warm" />
                        {firstInstructor.ratingAvg}
                      </div>
                      <p className="mb-3 text-sm text-neutral-600">
                        {isTh ? firstInstructor.bioTh : firstInstructor.bioEn}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {firstInstructor.certifications.map((cert: string) => (
                          <Badge key={cert} variant="outline" className="text-xs">
                            <Award className="mr-1 h-3 w-3" />
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar - Pricing */}
          <div className="space-y-6">
            <Card className="sticky top-20">
              <CardContent className="p-6">
                <h2 className="mb-4 font-serif text-xl font-bold text-primary-dark">
                  {t("courses.price")}
                </h2>
                <div className="space-y-3">
                  {course.pricingPlans.map((plan) => {
                    const label = PRICING_LABELS[plan.type] || { th: plan.type, en: plan.type };
                    return (
                      <div
                        key={plan.id}
                        className="rounded-lg border border-neutral-200 p-4 hover:border-primary transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-neutral-800">
                              {isTh ? label.th : label.en}
                              {plan.sessionCount ? ` (${plan.sessionCount} ${isTh ? "ครั้ง" : "sessions"})` : ""}
                            </p>
                            {plan.sessionCount && (
                              <p className="text-xs text-neutral-500">
                                ฿{Math.round(plan.price / plan.sessionCount)}/{t("courses.perSession")}
                              </p>
                            )}
                          </div>
                          <p className="text-xl font-bold text-primary-dark">
                            ฿{plan.price.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Link href="/booking">
                  <Button size="lg" className="mt-6 w-full">
                    {t("courses.bookNow")}
                  </Button>
                </Link>
                <p className="mt-3 text-center text-xs text-neutral-400">
                  {isTh
                    ? "ยกเลิกได้ฟรีก่อน 48 ชั่วโมง"
                    : "Free cancellation up to 48 hours before"}
                </p>
              </CardContent>
            </Card>

            {/* Location */}
            {firstBranch && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-3 font-serif text-lg font-bold text-primary-dark">
                    {isTh ? "สถานที่" : "Location"}
                  </h2>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-neutral-800">
                        {isTh ? firstBranch.nameTh : firstBranch.nameEn}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
