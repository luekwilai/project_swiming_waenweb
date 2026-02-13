import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Award,
  Users,
  CalendarDays,
  Waves,
  Clock,
  Star,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function HomePage() {
  const t = useTranslations();

  const features = [
    {
      icon: ShieldCheck,
      title: t("landing.safetFirst"),
      description: t("landing.safetyDesc"),
    },
    {
      icon: Award,
      title: t("landing.expertInstructors"),
      description: t("landing.expertDesc"),
    },
    {
      icon: Users,
      title: t("landing.smallClass"),
      description: t("landing.smallClassDesc"),
    },
    {
      icon: CalendarDays,
      title: t("landing.flexibleSchedule"),
      description: t("landing.flexibleDesc"),
    },
  ];

  const demoCourses = [
    {
      id: "1",
      title: t("common.language") === "ภาษา" ? "ว่ายน้ำเบื้องต้น สำหรับเด็ก" : "Kids Beginner Swimming",
      level: "BEGINNER" as const,
      age: "4-7",
      duration: 60,
      price: 500,
      spots: 3,
      type: "group" as const,
    },
    {
      id: "2",
      title: t("common.language") === "ภาษา" ? "ฟรีสไตล์ ระดับกลาง" : "Intermediate Freestyle",
      level: "INTERMEDIATE" as const,
      age: "8-12",
      duration: 60,
      price: 650,
      spots: 5,
      type: "group" as const,
    },
    {
      id: "3",
      title: t("common.language") === "ภาษา" ? "คลาสส่วนตัว ทุกระดับ" : "Private Class All Levels",
      level: "BEGINNER" as const,
      age: "4+",
      duration: 45,
      price: 1200,
      spots: 8,
      type: "private" as const,
    },
  ];

  const testimonials = [
    {
      name: t("common.language") === "ภาษา" ? "คุณแม่ปลา" : "Khun Mae Pla",
      text: t("common.language") === "ภาษา"
        ? "ลูกกลัวน้ำมาก แต่พอเรียนได้ 2 เดือน กลายเป็นคนรักน้ำเลยค่ะ ครูใจดีมาก ดูแลดี"
        : "My child was afraid of water, but after 2 months she loves it! The instructors are so kind and attentive.",
      rating: 5,
    },
    {
      name: t("common.language") === "ภาษา" ? "คุณพ่อต้น" : "Khun Phor Ton",
      text: t("common.language") === "ภาษา"
        ? "จองง่าย จ่ายสะดวก ตารางยืดหยุ่น เลื่อนวันได้ง่ายครับ แนะนำเลย"
        : "Easy booking, convenient payment, flexible schedule. Highly recommended!",
      rating: 5,
    },
    {
      name: t("common.language") === "ภาษา" ? "คุณแม่มิ้น" : "Khun Mae Mint",
      text: t("common.language") === "ภาษา"
        ? "ลูก 2 คนเรียนที่นี่ ได้ส่วนลดพี่น้อง ครูรายงาน progress ให้ดูทุกเดือน ประทับใจค่ะ"
        : "Both my kids learn here. The sibling discount is great and monthly progress reports are impressive.",
      rating: 5,
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section — Dark forest green with elegant serif typography */}
      <section className="relative overflow-hidden bg-primary-dark py-24 sm:py-32 lg:py-40">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTR2Mkgy NHYtMmgxMnptMC00djJIMjR2LTJoMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-sage/30 bg-sage/10 px-5 py-2 text-sm font-medium text-sage backdrop-blur-sm">
              <Waves className="h-4 w-4" />
              {t("common.appName")}
            </div>
            <h1 className="font-serif text-4xl font-bold italic leading-tight tracking-tight text-cream sm:text-5xl lg:text-6xl">
              {t("landing.heroTitle")}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-sage sm:text-xl">
              {t("landing.heroSubtitle")}
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link href="/courses">
                <Button size="xl" className="w-full bg-cream text-primary-dark hover:bg-cream-dark sm:w-auto">
                  {t("landing.ctaTrial")}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button
                  variant="outline"
                  size="xl"
                  className="w-full border-sage/40 text-sage hover:bg-sage/10 sm:w-auto"
                >
                  {t("landing.ctaViewCourses")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section — Warm cream background */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-bold text-primary-dark sm:text-4xl">
              {t("landing.whyChooseUs")}
            </h2>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 bg-white text-center">
                <CardContent className="p-6 pt-6">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
                    <feature.icon className="h-7 w-7" />
                  </div>
                  <h3 className="mb-2 font-serif text-lg font-bold text-primary-dark">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-500">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Courses — Clean white section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-3xl font-bold text-primary-dark">
              {t("landing.popularCourses")}
            </h2>
            <Link href="/courses">
              <Button variant="ghost" className="text-accent-dark hover:text-primary-dark">
                {t("common.viewAll")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {demoCourses.map((course) => (
              <Card key={course.id} className="group overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-primary-light via-sage-light to-cream">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Waves className="h-16 w-16 text-sage/40" />
                  </div>
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge variant="level">{t(`levels.${course.level}`)}</Badge>
                    {course.type === "private" && (
                      <Badge variant="warning">{t("courses.private")}</Badge>
                    )}
                  </div>
                </div>
                <CardContent className="p-5">
                  <h3 className="mb-2 font-serif text-lg font-bold text-primary-dark group-hover:text-accent-dark transition-colors">
                    {course.title}
                  </h3>
                  <div className="mb-4 flex flex-wrap gap-3 text-sm text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {course.duration} {t("courses.minutes")}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {t("courses.ages")} {course.age} {t("courses.years")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-primary-dark">
                        ฿{course.price.toLocaleString()}
                      </span>
                      <span className="text-sm text-neutral-400">
                        /{t("courses.perSession")}
                      </span>
                    </div>
                    <Badge variant={course.spots <= 3 ? "warning" : "success"}>
                      {t("courses.spotsLeft", { count: course.spots })}
                    </Badge>
                  </div>
                  <Link href={`/courses/${course.id}`} className="mt-4 block">
                    <Button variant="default" className="w-full">
                      {t("courses.bookNow")}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials — Dark green section like the reference */}
      <section className="bg-primary-dark py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-3xl font-bold text-cream">
            {t("landing.testimonials")}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 bg-primary/60 backdrop-blur-sm">
                <CardContent className="p-6 pt-6">
                  <div className="mb-3 flex gap-1">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-warm text-warm" />
                    ))}
                  </div>
                  <p className="mb-4 text-sm leading-relaxed text-sage-light">
                    &ldquo;{testimonial.text}&rdquo;
                  </p>
                  <p className="text-sm font-semibold text-cream">
                    {testimonial.name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section — Cream/sage warm section */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold text-primary-dark sm:text-4xl">
            {t("landing.readyToStart")}
          </h2>
          <p className="mt-4 text-lg text-neutral-500">
            {t("landing.readyDesc")}
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/courses">
              <Button size="xl">
                {t("landing.bookNow")}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-neutral-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              {t("common.language") === "ภาษา" ? "ทดลองเรียนฟรี" : "Free trial class"}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              {t("common.language") === "ภาษา" ? "ยกเลิกได้ฟรี 48 ชม." : "Free cancellation 48hrs"}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              {t("common.language") === "ภาษา" ? "ครูมืออาชีพ" : "Professional instructors"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
