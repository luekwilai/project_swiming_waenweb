import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  ShieldCheck,
  Award,
  Users,
  Heart,
  Waves,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";

export default function AboutPage() {
  const t = useTranslations();
  const isTh = t("common.language") === "ภาษา";

  const values = [
    {
      icon: ShieldCheck,
      titleTh: "ความปลอดภัย",
      titleEn: "Safety",
      descTh: "ทุกสระผ่านมาตรฐาน ครูทุกคนมีใบรับรอง CPR มีเจ้าหน้าที่ดูแลความปลอดภัยตลอดเวลา",
      descEn: "All pools meet international standards. Every instructor is CPR certified with safety staff always on duty.",
    },
    {
      icon: Award,
      titleTh: "คุณภาพการสอน",
      titleEn: "Teaching Quality",
      descTh: "ครูผู้สอนมีประสบการณ์เฉลี่ย 8 ปี ผ่านการฝึกอบรมอย่างเข้มงวด",
      descEn: "Our instructors average 8 years of experience with rigorous training standards.",
    },
    {
      icon: Heart,
      titleTh: "ใส่ใจทุกคน",
      titleEn: "Personal Care",
      descTh: "คลาสขนาดเล็ก ดูแลนักเรียนอย่างใกล้ชิด ติดตามพัฒนาการเป็นรายบุคคล",
      descEn: "Small class sizes for personalized attention and individual progress tracking.",
    },
    {
      icon: Users,
      titleTh: "ครอบครัวเป็นศูนย์กลาง",
      titleEn: "Family-Centered",
      descTh: "ออกแบบมาเพื่อครอบครัว ผู้ปกครองมีส่วนร่วมในทุกขั้นตอนของการเรียนรู้",
      descEn: "Designed for families. Parents stay engaged every step of the learning journey.",
    },
  ];

  const stats = [
    { value: "1,200+", labelTh: "นักเรียน", labelEn: "Students" },
    { value: "15+", labelTh: "ครูผู้สอน", labelEn: "Instructors" },
    { value: "3", labelTh: "สาขา", labelEn: "Branches" },
    { value: "98%", labelTh: "ความพึงพอใจ", labelEn: "Satisfaction" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-primary-dark py-20 sm:py-28">
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sage/30 bg-sage/10 px-4 py-2 text-sm text-sage">
            <Waves className="h-4 w-4" />
            {t("common.appName")}
          </div>
          <h1 className="font-serif text-4xl font-bold italic text-cream sm:text-5xl">
            {isTh ? "เกี่ยวกับเรา" : "About Us"}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-sage">
            {isTh
              ? "เราเชื่อว่าทุกคนสามารถว่ายน้ำได้ Swim Academy คือสถาบันสอนว่ายน้ำที่มุ่งมั่นสร้างนักว่ายน้ำที่มั่นใจ ปลอดภัย และมีความสุข"
              : "We believe everyone can learn to swim. Swim Academy is dedicated to creating confident, safe, and happy swimmers."}
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-bold text-primary-dark sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm text-neutral-500">
                  {isTh ? stat.labelTh : stat.labelEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center font-serif text-3xl font-bold text-primary-dark">
            {isTh ? "ค่านิยมของเรา" : "Our Values"}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {values.map((value, i) => (
              <Card key={i} className="border-0 bg-white">
                <CardContent className="flex items-start gap-4 p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
                    <value.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="mb-1 font-serif text-lg font-bold text-primary-dark">
                      {isTh ? value.titleTh : value.titleEn}
                    </h3>
                    <p className="text-sm text-neutral-500 leading-relaxed">
                      {isTh ? value.descTh : value.descEn}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="mb-8 font-serif text-3xl font-bold text-primary-dark">
            {t("footer.contactUs")}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <Phone className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-neutral-800">02-XXX-XXXX</p>
              <p className="text-xs text-neutral-500">{isTh ? "ทุกวัน 8:00-20:00" : "Daily 8:00-20:00"}</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-neutral-800">info@swimacademy.com</p>
              <p className="text-xs text-neutral-500">{isTh ? "ตอบกลับภายใน 24 ชม." : "Reply within 24hrs"}</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-neutral-800">{isTh ? "3 สาขา" : "3 Branches"}</p>
              <p className="text-xs text-neutral-500">{isTh ? "กรุงเทพฯ" : "Bangkok, Thailand"}</p>
            </div>
          </div>
          <Link href="/courses" className="mt-10 inline-block">
            <Button size="lg">
              {t("landing.bookNow")}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
