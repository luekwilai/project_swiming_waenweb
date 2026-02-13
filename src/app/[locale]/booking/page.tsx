"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Users,
  CreditCard,
  CheckCircle2,
  Tag,
  Timer,
  QrCode,
  Banknote,
  Smartphone,
  Loader2,
} from "lucide-react";

const STEPS = ["selectSession", "selectChild", "summary", "payment", "confirmation"] as const;

interface SessionFromAPI {
  id: string;
  startDatetime: string;
  endDatetime: string;
  capacity: number;
  bookedCount: number;
  instructor?: { user?: { name: string } };
}

interface StudentFromAPI {
  id: string;
  name: string;
  nickname: string | null;
  dateOfBirth: string;
  swimmingLevel: string;
}

interface CourseFromAPI {
  id: string;
  titleTh: string;
  titleEn: string;
  pricingPlans: { id: string; type: string; price: number; sessionCount: number | null }[];
  sessions: SessionFromAPI[];
}

export default function BookingPage() {
  const t = useTranslations();
  const tb = useTranslations("booking");
  const isTh = t("common.language") === "ภาษา";
  const searchParams = useSearchParams();
  const { data: authSession } = useSession();
  const courseId = searchParams.get("courseId");
  const userId = (authSession?.user as { id?: string })?.id;

  const [course, setCourse] = useState<CourseFromAPI | null>(null);
  const [children, setChildren] = useState<StudentFromAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [selectedChildren, setSelectedChildren] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ bookings: { id: string }[] } | null>(null);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const promises: Promise<Response>[] = [];
        if (courseId) promises.push(fetch(`/api/courses/${courseId}`));
        if (userId) promises.push(fetch(`/api/students?userId=${userId}`));

        const results = await Promise.all(promises);
        let idx = 0;
        if (courseId && results[idx]) {
          const courseData = await results[idx].json();
          if (courseData.course) setCourse(courseData.course);
          else if (courseData.id) setCourse(courseData);
          idx++;
        }
        if (userId && results[idx]) {
          const studentData = await results[idx].json();
          if (studentData.students) setChildren(studentData.students);
          idx++;
        }
      } catch (err) {
        console.error("Error fetching booking data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [courseId, userId]);

  const sessions = course?.sessions ?? [];
  const pricingPlan = course?.pricingPlans?.find((p) => p.type === "PER_SESSION") ?? course?.pricingPlans?.[0];
  const pricePerSession = pricingPlan?.price ?? 500;
  const siblingDiscount = selectedChildren.length > 1 ? 50 : 0;
  const couponDiscount = couponApplied ? 100 : 0;
  const subtotal = pricePerSession * selectedChildren.length;
  const totalDiscount = (siblingDiscount * (selectedChildren.length - 1)) + couponDiscount;
  const total = subtotal - totalDiscount;

  const canProceed = () => {
    switch (currentStep) {
      case 0: return selectedSession !== null;
      case 1: return selectedChildren.length > 0;
      case 2: return true;
      case 3: return paymentMethod !== "";
      default: return false;
    }
  };

  const handleNext = async () => {
    if (currentStep === 3) {
      setIsProcessing(true);
      setBookingError("");
      try {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            studentIds: selectedChildren,
            sessionId: selectedSession,
            pricingPlanId: pricingPlan?.id,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setBookingError(data.error || "Booking failed");
          return;
        }
        setBookingResult(data);
        setCurrentStep(4);
      } catch {
        setBookingError("Booking failed. Please try again.");
      } finally {
        setIsProcessing(false);
      }
      return;
    }
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const toggleChild = (childId: string) => {
    setSelectedChildren((prev) =>
      prev.includes(childId)
        ? prev.filter((id) => id !== childId)
        : [...prev, childId]
    );
  };

  const selectedSessionData = sessions.find((s) => s.id === selectedSession);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return isTh
      ? d.toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short" })
      : d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
  };

  const formatTime = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    return `${s.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}-${e.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`;
  };

  const getAge = (dob: string) => {
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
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
      {/* Header */}
      <div className="bg-primary-dark py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Link href="/courses" className="mb-3 inline-flex items-center gap-1 text-sm text-sage hover:text-cream transition-colors">
            <ArrowLeft className="h-4 w-4" />
            {t("common.back")}
          </Link>
          <h1 className="font-serif text-2xl font-bold text-cream">{tb("title")}</h1>
          <p className="mt-1 text-sm text-sage">
            {course ? (isTh ? course.titleTh : course.titleEn) : ""}
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="flex">
            {STEPS.map((step, i) => (
              <div key={step} className="flex flex-1 items-center">
                <div className={`flex flex-1 flex-col items-center py-3 ${i <= currentStep ? "text-primary" : "text-neutral-400"}`}>
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    i < currentStep ? "bg-primary text-cream" :
                    i === currentStep ? "border-2 border-primary text-primary" :
                    "border-2 border-neutral-300 text-neutral-400"
                  }`}>
                    {i < currentStep ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                  </div>
                  <span className="mt-1 text-[10px] font-medium hidden sm:block">
                    {tb(step)}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 w-full ${i < currentStep ? "bg-primary" : "bg-neutral-200"}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {/* Step 1: Select Session */}
        {currentStep === 0 && (
          <div>
            <h2 className="mb-4 text-lg font-bold text-neutral-800">{tb("selectSession")}</h2>
            <div className="space-y-3">
              {sessions.map((session) => {
                const spots = session.capacity - session.bookedCount;
                return (
                  <button
                    key={session.id}
                    onClick={() => setSelectedSession(session.id)}
                    disabled={spots <= 0}
                    className={`w-full cursor-pointer rounded-xl border-2 p-4 text-left transition-all ${
                      selectedSession === session.id
                        ? "border-primary bg-primary-light shadow-sm"
                        : spots <= 0
                        ? "border-neutral-200 bg-neutral-50 opacity-50 cursor-not-allowed"
                        : "border-neutral-200 bg-white hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-sm font-semibold text-neutral-800">
                            {formatDate(session.startDatetime)}
                          </p>
                          <p className="text-xs text-neutral-500 flex items-center gap-2">
                            <Clock className="h-3 w-3" /> {formatTime(session.startDatetime, session.endDatetime)}
                            {session.instructor?.user?.name && (
                              <><span className="text-neutral-300">|</span>
                              <Users className="h-3 w-3" /> {session.instructor.user.name}</>
                            )}
                          </p>
                        </div>
                      </div>
                      <Badge variant={spots <= 2 ? "warning" : "success"}>
                        {spots <= 0 ? (isTh ? "เต็ม" : "Full") : t("courses.spotsLeft", { count: spots })}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Select Child */}
        {currentStep === 1 && (
          <div>
            <h2 className="mb-1 text-lg font-bold text-neutral-800">{tb("selectChild")}</h2>
            <p className="mb-4 text-sm text-neutral-500">
              {isTh ? "เลือกผู้เรียน (เลือกได้หลายคน)" : "Select students (you can select multiple)"}
            </p>
            <div className="space-y-3">
              {children.map((child) => (
                <button
                  key={child.id}
                  onClick={() => toggleChild(child.id)}
                  className={`w-full cursor-pointer rounded-xl border-2 p-4 text-left transition-all ${
                    selectedChildren.includes(child.id)
                      ? "border-primary bg-primary-light shadow-sm"
                      : "border-neutral-200 bg-white hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                      selectedChildren.includes(child.id)
                        ? "bg-primary text-cream"
                        : "bg-neutral-100 text-neutral-600"
                    }`}>
                      {(child.nickname || child.name)[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-neutral-800">
                        {child.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {isTh ? "อายุ" : "Age"} {getAge(child.dateOfBirth)} {isTh ? "ปี" : "yrs"} &middot;{" "}
                        {child.swimmingLevel}
                      </p>
                    </div>
                    <div className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                      selectedChildren.includes(child.id)
                        ? "border-primary bg-primary text-cream"
                        : "border-neutral-300"
                    }`}>
                      {selectedChildren.includes(child.id) && (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            {selectedChildren.length > 1 && (
              <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-3 flex items-center gap-2 text-sm text-green-700">
                <Tag className="h-4 w-4" />
                {isTh
                  ? `ส่วนลดพี่น้อง: ลด ฿${siblingDiscount} ต่อคนที่ 2 ขึ้นไป`
                  : `Sibling discount: ฿${siblingDiscount} off per additional child`}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Summary */}
        {currentStep === 2 && (
          <div>
            <h2 className="mb-4 text-lg font-bold text-neutral-800">{tb("summary")}</h2>
            <Card>
              <CardContent className="p-5">
                {/* Session */}
                {selectedSessionData && (
                  <div className="mb-4 rounded-lg bg-cream p-3">
                    <p className="text-xs font-medium text-neutral-500 mb-1">{tb("selectSession")}</p>
                    <p className="text-sm font-semibold text-neutral-800">
                      {course ? (isTh ? course.titleTh : course.titleEn) : ""}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {formatDate(selectedSessionData.startDatetime)} &middot; {formatTime(selectedSessionData.startDatetime, selectedSessionData.endDatetime)}
                    </p>
                  </div>
                )}

                {/* Students */}
                <div className="mb-4">
                  <p className="text-xs font-medium text-neutral-500 mb-2">{tb("selectChild")}</p>
                  {selectedChildren.map((childId, i) => {
                    const child = children.find((c) => c.id === childId);
                    if (!child) return null;
                    return (
                      <div key={childId} className="flex items-center justify-between py-1.5 text-sm">
                        <span className="text-neutral-700">
                          {child.name}
                        </span>
                        <span className="font-semibold text-neutral-800">
                          ฿{pricePerSession.toLocaleString()}
                          {i > 0 && siblingDiscount > 0 && (
                            <span className="ml-1 text-xs text-green-600">-฿{siblingDiscount}</span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon */}
                <div className="mb-4 flex gap-2">
                  <Input
                    placeholder={tb("couponCode")}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (couponCode.toLowerCase() === "swim100") setCouponApplied(true);
                    }}
                    disabled={couponApplied}
                  >
                    {tb("applyCoupon")}
                  </Button>
                </div>
                {couponApplied && (
                  <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-2 text-xs text-green-700 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isTh ? "คูปอง SWIM100 ลด ฿100" : "Coupon SWIM100 applied: -฿100"}
                  </div>
                )}

                {/* Totals */}
                <div className="border-t border-neutral-200 pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>{tb("subtotal")}</span>
                    <span>฿{subtotal.toLocaleString()}</span>
                  </div>
                  {siblingDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>{tb("siblingDiscount")}</span>
                      <span>-฿{(siblingDiscount * (selectedChildren.length - 1)).toLocaleString()}</span>
                    </div>
                  )}
                  {couponApplied && (
                    <div className="flex justify-between text-green-600">
                      <span>{tb("discount")}</span>
                      <span>-฿{couponDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-neutral-200 pt-2 text-lg font-bold text-neutral-800">
                    <span>{tb("total")}</span>
                    <span className="text-primary">฿{total.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Payment */}
        {currentStep === 3 && (
          <div>
            <h2 className="mb-1 text-lg font-bold text-neutral-800">{tb("payment")}</h2>
            <div className="mb-4 flex items-center gap-2 text-sm text-accent">
              <Timer className="h-4 w-4" />
              {tb("holdTimer", { minutes: "15" })}
            </div>
            <div className="space-y-3">
              {[
                { id: "card", icon: CreditCard, labelTh: "บัตรเครดิต/เดบิต", labelEn: "Credit/Debit Card" },
                { id: "promptpay", icon: QrCode, labelTh: "PromptPay (QR)", labelEn: "PromptPay (QR)" },
                { id: "ewallet", icon: Smartphone, labelTh: "e-Wallet (TrueMoney)", labelEn: "e-Wallet (TrueMoney)" },
                { id: "transfer", icon: Banknote, labelTh: "โอนธนาคาร", labelEn: "Bank Transfer" },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full cursor-pointer rounded-xl border-2 p-4 text-left transition-all flex items-center gap-4 ${
                    paymentMethod === method.id
                      ? "border-primary bg-primary-light"
                      : "border-neutral-200 bg-white hover:border-primary/50"
                  }`}
                >
                  <method.icon className={`h-6 w-6 ${paymentMethod === method.id ? "text-primary" : "text-neutral-400"}`} />
                  <span className="text-sm font-semibold text-neutral-800">
                    {isTh ? method.labelTh : method.labelEn}
                  </span>
                </button>
              ))}
            </div>

            {/* Card Form (shown when card selected) */}
            {paymentMethod === "card" && (
              <Card className="mt-4">
                <CardContent className="p-5 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                      {isTh ? "หมายเลขบัตร" : "Card Number"}
                    </label>
                    <Input placeholder="1234 5678 9012 3456" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                        {isTh ? "วันหมดอายุ" : "Expiry"}
                      </label>
                      <Input placeholder="MM/YY" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                        CVC
                      </label>
                      <Input placeholder="123" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* PromptPay QR */}
            {paymentMethod === "promptpay" && (
              <Card className="mt-4">
                <CardContent className="p-5 text-center">
                  <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-xl bg-neutral-100">
                    <QrCode className="h-24 w-24 text-neutral-300" />
                  </div>
                  <p className="mt-3 text-sm text-neutral-500">
                    {isTh ? "สแกน QR Code เพื่อชำระเงิน" : "Scan QR Code to pay"}
                  </p>
                  <p className="text-2xl font-bold text-primary mt-2">฿{total.toLocaleString()}</p>
                </CardContent>
              </Card>
            )}

            {bookingError && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
                {bookingError}
              </div>
            )}

            <div className="mt-4 rounded-lg bg-neutral-100 p-3">
              <div className="flex justify-between text-sm font-bold text-neutral-800">
                <span>{tb("total")}</span>
                <span className="text-primary">฿{total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Confirmation */}
        {currentStep === 4 && (
          <div className="text-center py-8">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-800">{tb("bookingConfirmed")}</h2>
            <p className="mt-2 text-neutral-500">{tb("bookingConfirmedDesc")}</p>

            <Card className="mt-8 text-left">
              <CardContent className="p-5">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">{isTh ? "รหัสการจอง" : "Booking ID"}</span>
                    <span className="font-mono font-bold text-neutral-800">{bookingResult?.bookings?.[0]?.id?.slice(0, 16) || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">{isTh ? "คอร์ส" : "Course"}</span>
                    <span className="font-semibold text-neutral-800">
                      {course ? (isTh ? course.titleTh : course.titleEn) : ""}
                    </span>
                  </div>
                  {selectedSessionData && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">{isTh ? "วันเวลา" : "Date/Time"}</span>
                      <span className="font-semibold text-neutral-800">
                        {formatDate(selectedSessionData.startDatetime)} {formatTime(selectedSessionData.startDatetime, selectedSessionData.endDatetime)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-neutral-500">{tb("total")}</span>
                    <span className="font-bold text-primary">฿{total.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button variant="outline">{tb("downloadReceipt")}</Button>
              <Link href="/profile">
                <Button variant="default">
                  {isTh ? "ดูการจองของฉัน" : "View My Bookings"}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {currentStep < 4 && (
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <ArrowLeft className="h-4 w-4" />
              {t("common.back")}
            </Button>
            <Button
              variant={currentStep === 3 ? "accent" : "default"}
              onClick={handleNext}
              disabled={!canProceed()}
              isLoading={isProcessing}
              size="lg"
            >
              {currentStep === 3 ? tb("payNow") : t("common.next")}
              {currentStep < 3 && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
