"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  DollarSign,
  Users,
  CalendarCheck,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  UserPlus,
  Settings,
  BarChart3,
  Waves,
  Clock,
  XCircle,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from "lucide-react";

interface AdminStats {
  totalStudents: number;
  totalBookings: number;
  recentBookings: number;
  activeCourses: number;
  pendingPayments: number;
}

interface TodaySession {
  id: string;
  startDatetime: string;
  endDatetime: string;
  capacity: number;
  bookedCount: number;
  course: { titleTh: string; titleEn: string };
  instructor?: { user?: { name: string } };
}

const ALERTS = [
  { typeTh: "ใบรับรอง CPR ครูน้ำ จะหมดอายุใน 15 วัน", typeEn: "Kru Nam's CPR cert expires in 15 days", priority: "warning" },
  { typeTh: "No-show 3 ครั้ง: น้องบีม (แจ้งผู้ปกครอง)", typeEn: "3x no-show: Beam (notify parent)", priority: "danger" },
  { typeTh: "สระ B ปิดซ่อมบำรุง 20-21 ก.พ.", typeEn: "Pool B maintenance 20-21 Feb", priority: "warning" },
];

export default function AdminDashboardPage() {
  const t = useTranslations();
  const isTh = t("common.language") === "ภาษา";

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [todaySessions, setTodaySessions] = useState<TodaySession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);

        const [statsRes, sessionsRes] = await Promise.all([
          fetch("/api/admin/stats"),
          fetch(`/api/sessions?from=${startOfDay.toISOString()}&to=${endOfDay.toISOString()}`),
        ]);

        const statsData = await statsRes.json();
        const sessionsData = await sessionsRes.json();

        if (!statsRes.ok) console.error("Stats error:", statsData);
        else setStats(statsData);

        if (sessionsData.sessions) setTodaySessions(sessionsData.sessions);
      } catch (err) {
        console.error("Error fetching admin data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const statusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED": return <Badge variant="success">{isTh ? "ยืนยัน" : "Confirmed"}</Badge>;
      case "PENDING_PAYMENT": return <Badge variant="warning">{isTh ? "รอชำระ" : "Pending"}</Badge>;
      case "CANCELLED": return <Badge variant="danger">{isTh ? "ยกเลิก" : "Cancelled"}</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const kpiCards = [
    {
      titleTh: "นักเรียนทั้งหมด",
      titleEn: "Total Students",
      value: String(stats?.totalStudents ?? 0),
      icon: Users,
      color: "text-primary",
      bg: "bg-primary-light",
    },
    {
      titleTh: "การจองทั้งหมด",
      titleEn: "Total Bookings",
      value: String(stats?.totalBookings ?? 0),
      icon: CalendarCheck,
      color: "text-accent",
      bg: "bg-amber-50",
    },
    {
      titleTh: "จองเดือนนี้",
      titleEn: "Bookings This Month",
      value: String(stats?.recentBookings ?? 0),
      icon: TrendingUp,
      color: "text-success",
      bg: "bg-green-50",
    },
    {
      titleTh: "รอชำระเงิน",
      titleEn: "Pending Payments",
      value: String(stats?.pendingPayments ?? 0),
      icon: DollarSign,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-primary-dark py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-2xl font-bold text-cream">
                {isTh ? "แดชบอร์ดผู้ดูแล" : "Admin Dashboard"}
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                {new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/settings">
                <Button variant="ghost" size="sm" className="text-sage hover:text-cream hover:bg-sage/20">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((kpi, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-neutral-500">
                    {isTh ? kpi.titleTh : kpi.titleEn}
                  </span>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${kpi.bg}`}>
                    <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-neutral-800">{kpi.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: BookOpen, labelTh: "จัดการคอร์ส", labelEn: "Manage Courses", href: "/admin/courses" },
            { icon: UserPlus, labelTh: "เพิ่มนักเรียน", labelEn: "Add Student", href: "/admin/users" },
            { icon: BarChart3, labelTh: "ดูรายงาน", labelEn: "View Reports", href: "/admin/reports" },
            { icon: Waves, labelTh: "จัดการสระ", labelEn: "Manage Pools", href: "/admin/pools" },
          ].map((action, i) => (
            <Card key={i} className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <action.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-neutral-700">
                  {isTh ? action.labelTh : action.labelEn}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Today's Classes */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-neutral-800">
                    {isTh ? "คลาสวันนี้" : "Today's Classes"}
                  </h2>
                  <Badge variant="default">{todaySessions.length} {isTh ? "คลาส" : "classes"}</Badge>
                </div>
                <div className="space-y-3">
                  {todaySessions.length === 0 && (
                    <p className="text-sm text-neutral-400 text-center py-4">{isTh ? "ไม่มีคลาสวันนี้" : "No classes today"}</p>
                  )}
                  {todaySessions.map((cls) => {
                    const utilization = cls.capacity > 0 ? (cls.bookedCount / cls.capacity) * 100 : 0;
                    const startTime = new Date(cls.startDatetime).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
                    return (
                      <div key={cls.id} className="flex items-center justify-between rounded-lg border border-neutral-200 p-3">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-center text-xs text-primary font-semibold">
                            <Clock className="h-3.5 w-3.5 mb-0.5" />
                            {startTime}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-neutral-800">
                              {isTh ? cls.course.titleTh : cls.course.titleEn}
                            </p>
                            <p className="text-xs text-neutral-500">
                              {cls.instructor?.user?.name || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 rounded-full bg-neutral-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${utilization >= 100 ? "bg-danger" : utilization >= 80 ? "bg-accent" : "bg-success"}`}
                              style={{ width: `${Math.min(utilization, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-neutral-600 w-10 text-right">
                            {cls.bookedCount}/{cls.capacity}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Alerts */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <h2 className="mb-4 text-lg font-bold text-neutral-800 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-accent" />
                  {isTh ? "แจ้งเตือน" : "Alerts"}
                </h2>
                <div className="space-y-3">
                  {ALERTS.map((alert, i) => (
                    <div
                      key={i}
                      className={`rounded-lg p-3 text-xs ${
                        alert.priority === "danger"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {isTh ? alert.typeTh : alert.typeEn}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <h2 className="mb-4 text-lg font-bold text-neutral-800">
                  {isTh ? "สรุป" : "Summary"}
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">{isTh ? "คอร์สที่เปิดสอน" : "Active Courses"}</span>
                    <span className="font-bold text-neutral-800">{stats?.activeCourses ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">{isTh ? "คลาสวันนี้" : "Today's Classes"}</span>
                    <span className="font-bold text-neutral-800">{todaySessions.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">{isTh ? "รอชำระเงิน" : "Pending Payments"}</span>
                    <span className="font-bold text-accent">{stats?.pendingPayments ?? 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
