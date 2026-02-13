"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Loader2 } from "lucide-react";

const DAYS_TH = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface SessionFromAPI {
  id: string;
  startDatetime: string;
  endDatetime: string;
  capacity: number;
  bookedCount: number;
  course: { id: string; titleTh: string; titleEn: string; level: string };
  instructor?: { user?: { name: string } };
  branch?: { nameTh: string; nameEn: string };
}

export default function SchedulePage() {
  const t = useTranslations();
  const isTh = t("common.language") === "ภาษา";
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [sessions, setSessions] = useState<SessionFromAPI[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSessions() {
      try {
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);

        const res = await fetch(`/api/sessions?from=${startOfWeek.toISOString()}&to=${endOfWeek.toISOString()}`);
        const data = await res.json();
        if (data.sessions) setSessions(data.sessions);
      } catch (err) {
        console.error("Error fetching sessions:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSessions();
  }, []);

  const days = isTh ? DAYS_TH : DAYS_EN;

  const filteredSessions =
    selectedDay !== null
      ? sessions.filter((s) => new Date(s.startDatetime).getDay() === selectedDay)
      : sessions;

  const formatTime = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    return `${s.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}-${e.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`;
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
      <div className="bg-primary-dark py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-3xl font-bold text-cream sm:text-4xl">
            {t("calendar.mySchedule")}
          </h1>
          <p className="mt-2 text-lg text-sage">
            {isTh ? "ดูตารางเรียนทั้งหมดในสัปดาห์นี้" : "View all classes this week"}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Day Filter */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedDay(null)}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selectedDay === null
                ? "bg-primary text-cream"
                : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
            }`}
          >
            {isTh ? "ทั้งหมด" : "All"}
          </button>
          {days.map((day, i) => (
            <button
              key={i}
              onClick={() => setSelectedDay(i)}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedDay === i
                  ? "bg-primary text-cream"
                  : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Sessions List */}
        {filteredSessions.length > 0 ? (
          <div className="space-y-4">
            {filteredSessions.map((session) => {
              const spots = session.capacity - session.bookedCount;
              const dayIndex = new Date(session.startDatetime).getDay();
              return (
                <Card key={session.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      <div className="flex items-center justify-center bg-primary-light p-4 sm:w-32 sm:flex-col">
                        <p className="text-xs font-medium text-primary-dark">
                          {days[dayIndex]}
                        </p>
                        <p className="ml-2 text-lg font-bold text-primary sm:ml-0 sm:mt-1">
                          {new Date(session.startDatetime).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                      <div className="flex flex-1 items-center justify-between p-4">
                        <div>
                          <h3 className="text-base font-bold text-neutral-800">
                            {isTh ? session.course.titleTh : session.course.titleEn}
                          </h3>
                          <div className="mt-1 flex flex-wrap gap-3 text-xs text-neutral-500">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(session.startDatetime, session.endDatetime)}
                            </span>
                            {session.instructor?.user?.name && (
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {session.instructor.user.name}
                              </span>
                            )}
                          </div>
                          <div className="mt-2">
                            <Badge variant="level">{t(`levels.${session.course.level}`)}</Badge>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge
                            variant={
                              spots === 0
                                ? "danger"
                                : spots <= 2
                                ? "warning"
                                : "success"
                            }
                          >
                            {spots === 0
                              ? t("courses.full")
                              : t("courses.spotsLeft", { count: spots })}
                          </Badge>
                          {spots > 0 && (
                            <Link href={`/booking?courseId=${session.course.id}`}>
                              <Button size="sm">{t("courses.bookNow")}</Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center py-20 text-center">
            <Clock className="mb-4 h-16 w-16 text-neutral-300" />
            <p className="text-lg font-semibold text-neutral-600">
              {t("calendar.noClassToday")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
