"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  Clock,
  Users,
  Waves,
  SlidersHorizontal,
  X,
  Loader2,
} from "lucide-react";

const LEVELS = ["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED", "COMPETITIVE"] as const;
const TYPES = ["ALL", "GROUP", "PRIVATE"] as const;

interface CourseFromAPI {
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
  sessions: { id: string; capacity: number; bookedCount: number; instructor: { user: { name: string } } | null }[];
}

export default function CoursesPage() {
  const t = useTranslations();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [showFilters, setShowFilters] = useState(false);
  const [courses, setCourses] = useState<CourseFromAPI[]>([]);
  const [loading, setLoading] = useState(true);

  const isThaiLocale = t("common.language") === "ภาษา";

  useEffect(() => {
    async function fetchCourses() {
      try {
        setLoading(true);
        const res = await fetch("/api/courses");
        const data = await res.json();
        setCourses(data.courses || []);
      } catch (err) {
        console.error("Failed to fetch courses:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter((course) => {
    const title = isThaiLocale ? course.titleTh : course.titleEn;
    const matchSearch = title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchLevel = selectedLevel === "ALL" || course.level === selectedLevel;
    const matchType = selectedType === "ALL" || course.type === selectedType;
    return matchSearch && matchLevel && matchType;
  });

  const activeFilterCount =
    (selectedLevel !== "ALL" ? 1 : 0) + (selectedType !== "ALL" ? 1 : 0);

  const getLowestPrice = (plans: CourseFromAPI["pricingPlans"]) => {
    const perSession = plans.find((p) => p.type === "PER_SESSION");
    if (perSession) return perSession.price;
    return plans.length > 0 ? Math.min(...plans.map((p) => p.price)) : 0;
  };

  const getAvailableSpots = (sessions: CourseFromAPI["sessions"]) => {
    return sessions.reduce((sum, s) => sum + Math.max(0, s.capacity - s.bookedCount), 0);
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-primary-dark py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-3xl font-bold text-cream sm:text-4xl">
            {t("courses.title")}
          </h1>
          <p className="mt-2 text-lg text-sage">
            {t("courses.subtitle")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Search & Filters */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              placeholder={t("common.search") + "..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant={showFilters ? "default" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
            className="sm:w-auto"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t("common.filter")}
            {activeFilterCount > 0 && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs text-white">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-neutral-700">{t("common.filter")}</h3>
              {activeFilterCount > 0 && (
                <button
                  onClick={() => {
                    setSelectedLevel("ALL");
                    setSelectedType("ALL");
                  }}
                  className="text-xs text-primary hover:underline cursor-pointer"
                >
                  {t("common.language") === "ภาษา" ? "ล้างตัวกรอง" : "Clear filters"}
                </button>
              )}
            </div>
            <div className="space-y-4">
              {/* Level Filter */}
              <div>
                <label className="mb-2 block text-xs font-medium text-neutral-500">
                  {t("profile.swimmingLevel")}
                </label>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((level) => (
                    <button
                      key={level}
                      onClick={() => setSelectedLevel(level)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedLevel === level
                          ? "bg-primary text-cream"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      {level === "ALL"
                        ? t("courses.allLevels")
                        : t(`levels.${level}`)}
                    </button>
                  ))}
                </div>
              </div>
              {/* Type Filter */}
              <div>
                <label className="mb-2 block text-xs font-medium text-neutral-500">
                  {isThaiLocale ? "ประเภท" : "Type"}
                </label>
                <div className="flex flex-wrap gap-2">
                  {TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedType === type
                          ? "bg-primary text-cream"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      {type === "ALL"
                        ? isThaiLocale ? "ทั้งหมด" : "All"
                        : type === "GROUP"
                        ? t("courses.group")
                        : t("courses.private")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Count */}
        <p className="mb-4 text-sm text-neutral-500">
          {loading
            ? (isThaiLocale ? "กำลังโหลด..." : "Loading...")
            : isThaiLocale
              ? `พบ ${filteredCourses.length} คอร์ส`
              : `${filteredCourses.length} courses found`}
        </p>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-neutral-500">{isThaiLocale ? "กำลังโหลดคอร์ส..." : "Loading courses..."}</p>
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <Card key={course.id} className="group overflow-hidden">
                <div className="relative h-44 bg-gradient-to-br from-primary-light via-sage-light to-cream">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Waves className="h-14 w-14 text-sage/40" />
                  </div>
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge variant="level">{t(`levels.${course.level}`)}</Badge>
                    {course.type === "PRIVATE" && (
                      <Badge variant="warning">{t("courses.private")}</Badge>
                    )}
                  </div>
                </div>
                <CardContent className="p-5">
                  <h3 className="mb-1 font-serif text-lg font-bold text-primary-dark group-hover:text-accent-dark transition-colors">
                    {isThaiLocale ? course.titleTh : course.titleEn}
                  </h3>
                  <p className="mb-3 text-sm text-neutral-500 line-clamp-2">
                    {isThaiLocale ? course.descriptionTh : course.descriptionEn}
                  </p>
                  <div className="mb-3 flex flex-wrap gap-3 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {course.durationMinutes} {t("courses.minutes")}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {t("courses.ages")} {course.ageMin ?? 0}-{course.ageMax === 99 || !course.ageMax ? "∞" : course.ageMax}
                    </span>
                  </div>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-xl font-bold text-primary-dark">
                        ฿{getLowestPrice(course.pricingPlans).toLocaleString()}
                      </span>
                      <span className="text-xs text-neutral-400">
                        /{t("courses.perSession")}
                      </span>
                    </div>
                    {(() => { const spots = getAvailableSpots(course.sessions); return (
                      <Badge variant={spots <= 3 ? "warning" : "success"}>
                        {spots > 0 ? t("courses.spotsLeft", { count: spots }) : t("courses.full")}
                      </Badge>
                    ); })()}
                  </div>
                  <Link href={`/courses/${course.id}`}>
                    <Button variant="default" className="w-full">
                      {t("courses.bookNow")}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Waves className="mb-4 h-16 w-16 text-neutral-300" />
            <h3 className="text-lg font-semibold text-neutral-600">
              {t("courses.noCoursesFound")}
            </h3>
            <p className="mt-1 text-sm text-neutral-400">
              {isThaiLocale
                ? "ลองเปลี่ยนตัวกรองหรือคำค้นหาดูนะ"
                : "Try changing your filters or search terms"}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setSelectedLevel("ALL");
                setSelectedType("ALL");
              }}
            >
              <X className="h-4 w-4" />
              {isThaiLocale ? "ล้างตัวกรอง" : "Clear filters"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
