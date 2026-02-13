"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2,
  Clock,
  Users,
  AlertTriangle,
  Heart,
  QrCode,
  ChevronRight,
  FileText,
  CalendarDays,
  UserCheck,
  X,
  Timer,
  Waves,
  Loader2,
} from "lucide-react";

type AttendanceState = "none" | "present" | "late" | "absent";

interface ClassStudent {
  id: string;
  name: string;
  nickname: string;
  age: number;
  hasMedical: boolean;
  medicalNote: string;
  attendance: AttendanceState;
}

interface TodayClass {
  id: string;
  courseTh: string;
  courseEn: string;
  time: string;
  poolTh: string;
  poolEn: string;
  booked: number;
  capacity: number;
  students: ClassStudent[];
  status: "upcoming" | "in_progress" | "completed";
}

interface SessionFromAPI {
  id: string;
  startDatetime: string;
  endDatetime: string;
  capacity: number;
  bookedCount: number;
  course: { titleTh: string; titleEn: string };
  instructor?: { user?: { name: string } };
  branch?: { nameTh: string; nameEn: string };
}

const SKILL_OPTIONS = [
  { id: "flotation", th: "การลอยตัว", en: "Flotation" },
  { id: "kick", th: "การเตะขา", en: "Kicking" },
  { id: "breathing", th: "การหายใจ", en: "Breathing" },
  { id: "freestyle", th: "ฟรีสไตล์", en: "Freestyle" },
  { id: "backstroke", th: "ท่าหงาย", en: "Backstroke" },
  { id: "water_safety", th: "ความปลอดภัยในน้ำ", en: "Water Safety" },
];

const SKILL_LEVELS = [
  { value: "needs_work", th: "ต้องฝึกเพิ่ม", en: "Needs Work", color: "bg-amber-100 text-amber-700" },
  { value: "good", th: "ดี", en: "Good", color: "bg-blue-100 text-blue-700" },
  { value: "excellent", th: "ดีมาก", en: "Excellent", color: "bg-green-100 text-green-700" },
];

export default function InstructorDashboardPage() {
  const t = useTranslations();
  const isTh = t("common.language") === "ภาษา";
  const { data: authSession } = useSession();
  const userName = authSession?.user?.name;

  const [todaySessions, setTodaySessions] = useState<SessionFromAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<TodayClass[]>([]);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [progressStudent, setProgressStudent] = useState<string | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<Record<string, string>>({});
  const [progressNote, setProgressNote] = useState("");

  useEffect(() => {
    async function fetchSessions() {
      try {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);

        const res = await fetch(`/api/sessions?from=${startOfDay.toISOString()}&to=${endOfDay.toISOString()}`);
        const data = await res.json();
        if (data.sessions) {
          setTodaySessions(data.sessions);
          const mapped: TodayClass[] = data.sessions.map((s: SessionFromAPI) => {
            const start = new Date(s.startDatetime);
            const end = new Date(s.endDatetime);
            const timeStr = `${start.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} - ${end.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`;
            return {
              id: s.id,
              courseTh: s.course.titleTh,
              courseEn: s.course.titleEn,
              time: timeStr,
              poolTh: s.branch?.nameTh || "",
              poolEn: s.branch?.nameEn || "",
              booked: s.bookedCount,
              capacity: s.capacity,
              students: [],
              status: "upcoming" as const,
            };
          });
          setClasses(mapped);
        }
      } catch (err) {
        console.error("Error fetching instructor sessions:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSessions();
  }, []);

  const activeClass = classes.find((c) => c.id === selectedClass);

  const updateAttendance = (classId: string, studentId: string, status: AttendanceState) => {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? {
              ...c,
              students: c.students.map((s) =>
                s.id === studentId ? { ...s, attendance: status } : s
              ),
            }
          : c
      )
    );
  };

  const checkedInCount = (cls: TodayClass) =>
    cls.students.filter((s) => s.attendance === "present" || s.attendance === "late").length;

  const toggleSkill = (skillId: string, level: string) => {
    setSelectedSkills((prev) => {
      if (prev[skillId] === level) {
        const next = { ...prev };
        delete next[skillId];
        return next;
      }
      return { ...prev, [skillId]: level };
    });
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
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-2xl font-bold text-cream">
                {isTh ? "แดชบอร์ดครูผู้สอน" : "Instructor Dashboard"}
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                {isTh ? `สวัสดี ${userName || ""} • ` : `Hello ${userName || ""} • `}
                {new Date().toLocaleDateString(isTh ? "th-TH" : "en-US", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <Badge className="bg-primary/20 text-primary border-0 text-sm">
              {classes.length} {isTh ? "คลาสวันนี้" : "classes today"}
            </Badge>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {!selectedClass ? (
          <>
            {/* Today's Classes List */}
            <h2 className="mb-4 text-lg font-bold text-neutral-800">
              {isTh ? "คลาสวันนี้" : "Today's Classes"}
            </h2>
            <div className="space-y-4">
              {classes.map((cls) => {
                const checked = checkedInCount(cls);
                return (
                  <Card key={cls.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <button
                        onClick={() => setSelectedClass(cls.id)}
                        className="flex w-full items-center justify-between p-5 text-left cursor-pointer hover:bg-cream transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex flex-col items-center rounded-lg bg-primary-light px-3 py-2 text-primary">
                            <Clock className="h-4 w-4 mb-0.5" />
                            <span className="text-xs font-bold">{cls.time.split("-")[0].trim()}</span>
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-neutral-800">
                              {isTh ? cls.courseTh : cls.courseEn}
                            </h3>
                            <div className="mt-1 flex items-center gap-3 text-xs text-neutral-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {cls.time}
                              </span>
                              <span className="flex items-center gap-1">
                                <Waves className="h-3 w-3" /> {isTh ? cls.poolTh : cls.poolEn}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" /> {cls.booked}/{cls.capacity}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {checked > 0 && (
                            <Badge variant="success">
                              <UserCheck className="mr-1 h-3 w-3" />
                              {checked}/{cls.booked}
                            </Badge>
                          )}
                          <ChevronRight className="h-5 w-5 text-neutral-400" />
                        </div>
                      </button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        ) : activeClass ? (
          <>
            {/* Class Detail + Check-in */}
            <button
              onClick={() => {
                setSelectedClass(null);
                setProgressStudent(null);
              }}
              className="mb-4 flex items-center gap-1 text-sm text-primary hover:underline cursor-pointer"
            >
              ← {isTh ? "กลับ" : "Back"}
            </button>

            <Card className="mb-6">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-neutral-800">
                      {isTh ? activeClass.courseTh : activeClass.courseEn}
                    </h2>
                    <div className="mt-1 flex items-center gap-3 text-sm text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" /> {activeClass.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <Waves className="h-4 w-4" /> {isTh ? activeClass.poolTh : activeClass.poolEn}
                      </span>
                    </div>
                  </div>
                  <Badge variant="success" className="text-sm">
                    <UserCheck className="mr-1 h-4 w-4" />
                    {checkedInCount(activeClass)}/{activeClass.booked} {isTh ? "เช็คอิน" : "checked in"}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Progress Note Panel */}
            {progressStudent && (
              <Card className="mb-6 border-2 border-primary">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-neutral-800">
                      {isTh ? "บันทึก Progress" : "Record Progress"} — {activeClass.students.find(s => s.id === progressStudent)?.nickname}
                    </h3>
                    <button onClick={() => { setProgressStudent(null); setSelectedSkills({}); setProgressNote(""); }} className="cursor-pointer text-neutral-400 hover:text-neutral-600">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {SKILL_OPTIONS.map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-neutral-700">
                          {isTh ? skill.th : skill.en}
                        </span>
                        <div className="flex gap-2">
                          {SKILL_LEVELS.map((level) => (
                            <button
                              key={level.value}
                              onClick={() => toggleSkill(skill.id, level.value)}
                              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                                selectedSkills[skill.id] === level.value
                                  ? level.color + " ring-2 ring-offset-1 ring-primary"
                                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                              }`}
                            >
                              {isTh ? level.th : level.en}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                        {isTh ? "หมายเหตุ" : "Notes"} ({isTh ? "ไม่บังคับ" : "optional"})
                      </label>
                      <textarea
                        value={progressNote}
                        onChange={(e) => setProgressNote(e.target.value)}
                        className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                        rows={3}
                        placeholder={isTh ? "เช่น ปลาเริ่มลอยตัวได้ดีขึ้นมาก" : "e.g., Great improvement in floating"}
                      />
                    </div>

                    <Button
                      onClick={() => {
                        setProgressStudent(null);
                        setSelectedSkills({});
                        setProgressNote("");
                      }}
                      className="w-full"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isTh ? "บันทึก Progress" : "Save Progress"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Student List */}
            <h3 className="mb-3 text-base font-bold text-neutral-800">
              {isTh ? "รายชื่อนักเรียน" : "Student List"}
            </h3>
            <div className="space-y-3">
              {activeClass.students.map((student) => (
                <Card key={student.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          student.attendance === "present" ? "bg-green-100 text-green-700" :
                          student.attendance === "late" ? "bg-amber-100 text-amber-700" :
                          student.attendance === "absent" ? "bg-red-100 text-red-700" :
                          "bg-neutral-100 text-neutral-600"
                        }`}>
                          {student.nickname[0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-neutral-800">
                              {student.nickname} <span className="font-normal text-neutral-400">({student.name})</span>
                            </p>
                            {student.hasMedical && (
                              <span title={student.medicalNote} className="flex items-center">
                                <AlertTriangle className="h-4 w-4 text-accent" />
                              </span>
                            )}
                          </div>
                          {student.hasMedical && (
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-amber-600">
                              <Heart className="h-3 w-3" />
                              {student.medicalNote}
                            </p>
                          )}
                          <p className="text-xs text-neutral-400">
                            {isTh ? "อายุ" : "Age"} {student.age}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Attendance Buttons */}
                        {student.attendance === "none" ? (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => updateAttendance(activeClass.id, student.id, "present")}
                              className="bg-success hover:bg-green-600"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {isTh ? "มา" : "Present"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateAttendance(activeClass.id, student.id, "late")}
                              className="text-accent border-accent hover:bg-amber-50"
                            >
                              <Timer className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateAttendance(activeClass.id, student.id, "absent")}
                              className="text-danger border-danger hover:bg-red-50"
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                student.attendance === "present" ? "success" :
                                student.attendance === "late" ? "warning" : "danger"
                              }
                            >
                              {student.attendance === "present"
                                ? (isTh ? "มาเรียน" : "Present")
                                : student.attendance === "late"
                                ? (isTh ? "มาสาย" : "Late")
                                : (isTh ? "ขาดเรียน" : "Absent")}
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setProgressStudent(student.id)}
                              className="text-primary"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              {isTh ? "Progress" : "Progress"}
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
