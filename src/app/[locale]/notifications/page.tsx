"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  CheckCircle2,
  Calendar,
  CreditCard,
  AlertTriangle,
  BarChart3,
  Mail,
  Check,
  Trash2,
} from "lucide-react";

interface Notification {
  id: string;
  type: "booking" | "payment" | "reminder" | "progress" | "system";
  titleTh: string;
  titleEn: string;
  bodyTh: string;
  bodyEn: string;
  isRead: boolean;
  createdAt: string;
}

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "booking",
    titleTh: "ยืนยันการจอง",
    titleEn: "Booking Confirmed",
    bodyTh: "การจอง BK-047 สำหรับ น้องปลา คอร์สว่ายน้ำเบื้องต้น วันจันทร์ 17 ก.พ. 09:00 ได้รับการยืนยันแล้ว",
    bodyEn: "Booking BK-047 for Pla - Kids Beginner Swimming on Mon 17 Feb 09:00 has been confirmed",
    isRead: false,
    createdAt: "10 นาทีที่แล้ว",
  },
  {
    id: "n2",
    type: "payment",
    titleTh: "ชำระเงินสำเร็จ",
    titleEn: "Payment Successful",
    bodyTh: "ชำระเงิน ฿950 สำหรับการจอง BK-047 สำเร็จแล้ว ดาวน์โหลดใบเสร็จได้ที่ประวัติการจอง",
    bodyEn: "Payment of ฿950 for booking BK-047 was successful. Download receipt from booking history",
    isRead: false,
    createdAt: "10 นาทีที่แล้ว",
  },
  {
    id: "n3",
    type: "reminder",
    titleTh: "เตือน: คลาสพรุ่งนี้",
    titleEn: "Reminder: Class Tomorrow",
    bodyTh: "น้องปลา มีคลาสว่ายน้ำเบื้องต้น พรุ่งนี้ จันทร์ 17 ก.พ. 09:00 ที่สาขาสุขุมวิท อย่าลืมนะคะ!",
    bodyEn: "Pla has Kids Beginner Swimming tomorrow Mon 17 Feb 09:00 at Sukhumvit Branch. Don't forget!",
    isRead: false,
    createdAt: "1 ชั่วโมงที่แล้ว",
  },
  {
    id: "n4",
    type: "progress",
    titleTh: "รายงาน Progress ประจำเดือน",
    titleEn: "Monthly Progress Report",
    bodyTh: "รายงานความก้าวหน้าของ น้องโอม ประจำเดือนมกราคม 2569 พร้อมแล้ว ครูน้ำรายงานว่าโอมพัฒนาเทคนิคฟรีสไตล์ได้ดีมาก",
    bodyEn: "Monthly progress report for Ohm (January 2026) is ready. Kru Nam reports excellent freestyle improvement",
    isRead: true,
    createdAt: "2 วันที่แล้ว",
  },
  {
    id: "n5",
    type: "system",
    titleTh: "แจ้งปิดสระซ่อมบำรุง",
    titleEn: "Pool Maintenance Notice",
    bodyTh: "สระ B จะปิดซ่อมบำรุง วันที่ 20-21 ก.พ. 2569 คลาสที่ได้รับผลกระทบจะถูกย้ายไปสระ A โดยอัตโนมัติ",
    bodyEn: "Pool B will be closed for maintenance on 20-21 Feb 2026. Affected classes will be moved to Pool A automatically",
    isRead: true,
    createdAt: "3 วันที่แล้ว",
  },
  {
    id: "n6",
    type: "booking",
    titleTh: "ยกเลิกการจองสำเร็จ",
    titleEn: "Booking Cancelled",
    bodyTh: "การจอง BK-044 สำหรับ น้องปลา คลาสส่วนตัว วันเสาร์ 8 ก.พ. ได้ถูกยกเลิกแล้ว คืนเงิน ฿1,200 เต็มจำนวน",
    bodyEn: "Booking BK-044 for Pla - Private Class on Sat 8 Feb has been cancelled. Full refund of ฿1,200 processed",
    isRead: true,
    createdAt: "5 วันที่แล้ว",
  },
];

const TYPE_CONFIG = {
  booking: { icon: Calendar, color: "text-primary", bgColor: "bg-primary-light" },
  payment: { icon: CreditCard, color: "text-success", bgColor: "bg-green-50" },
  reminder: { icon: Bell, color: "text-accent", bgColor: "bg-amber-50" },
  progress: { icon: BarChart3, color: "text-purple-600", bgColor: "bg-purple-50" },
  system: { icon: AlertTriangle, color: "text-neutral-600", bgColor: "bg-neutral-100" },
};

export default function NotificationsPage() {
  const t = useTranslations();
  const isTh = t("common.language") === "ภาษา";
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const [filter, setFilter] = useState<string>("all");

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filteredNotifications =
    filter === "all"
      ? notifications
      : filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications.filter((n) => n.type === filter);

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filters = [
    { value: "all", labelTh: "ทั้งหมด", labelEn: "All" },
    { value: "unread", labelTh: "ยังไม่อ่าน", labelEn: "Unread" },
    { value: "booking", labelTh: "การจอง", labelEn: "Booking" },
    { value: "payment", labelTh: "การชำระเงิน", labelEn: "Payment" },
    { value: "reminder", labelTh: "เตือน", labelEn: "Reminder" },
    { value: "progress", labelTh: "Progress", labelEn: "Progress" },
  ];

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-primary-dark py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-3xl font-bold text-cream">
                {isTh ? "การแจ้งเตือน" : "Notifications"}
              </h1>
              {unreadCount > 0 && (
                <p className="mt-1 text-sm text-sage">
                  {unreadCount} {isTh ? "รายการยังไม่อ่าน" : "unread"}
                </p>
              )}
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-sage hover:bg-sage/10"
              >
                <Check className="h-4 w-4" />
                {isTh ? "อ่านทั้งหมด" : "Mark all read"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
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
              {f.value === "unread" && unreadCount > 0 && (
                <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-warm text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const config = TYPE_CONFIG[notification.type];
            const Icon = config.icon;
            return (
              <Card
                key={notification.id}
                className={`overflow-hidden transition-all cursor-pointer ${
                  !notification.isRead ? "border-l-4 border-l-primary bg-white" : "bg-white opacity-80"
                }`}
                onClick={() => markAsRead(notification.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${config.bgColor}`}>
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`text-sm font-semibold ${!notification.isRead ? "text-neutral-800" : "text-neutral-600"}`}>
                          {isTh ? notification.titleTh : notification.titleEn}
                        </h3>
                        <span className="shrink-0 text-[11px] text-neutral-400">
                          {notification.createdAt}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
                        {isTh ? notification.bodyTh : notification.bodyEn}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredNotifications.length === 0 && (
          <div className="flex flex-col items-center py-20 text-center">
            <Bell className="mb-4 h-16 w-16 text-neutral-300" />
            <p className="text-lg font-semibold text-neutral-600">
              {isTh ? "ไม่มีการแจ้งเตือน" : "No notifications"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
