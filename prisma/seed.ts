import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter } as never);

async function main() {
  console.log("🌊 Seeding Swim Academy database...\n");

  // ─── Branch ────────────────────────────────────────────
  const branch = await prisma.branch.create({
    data: {
      nameTh: "สาขาสุขุมวิท",
      nameEn: "Sukhumvit Branch",
      address: "123 Sukhumvit Rd, Khlong Toei, Bangkok 10110",
      phone: "02-123-4567",
      googleMapsUrl: "https://maps.google.com",
      amenities: ["parking", "changing_room", "shower", "cafe"],
    },
  });
  console.log("✅ Branch created:", branch.nameEn);

  // ─── Pools & Lanes ────────────────────────────────────
  const poolA = await prisma.pool.create({
    data: {
      branchId: branch.id,
      name: "Pool A - Main",
      type: "INDOOR",
      laneCount: 6,
      maxCapacity: 30,
      lanes: {
        create: Array.from({ length: 6 }, (_, i) => ({
          laneNumber: i + 1,
          maxStudents: 4,
        })),
      },
    },
  });

  const poolB = await prisma.pool.create({
    data: {
      branchId: branch.id,
      name: "Pool B - Kids",
      type: "KIDS",
      laneCount: 3,
      maxCapacity: 15,
      lanes: {
        create: Array.from({ length: 3 }, (_, i) => ({
          laneNumber: i + 1,
          maxStudents: 5,
        })),
      },
    },
  });
  console.log("✅ Pools created: Pool A (6 lanes), Pool B (3 lanes)");

  // ─── Admin User ────────────────────────────────────────
  const adminHash = await bcrypt.hash("admin123!", 12);
  const admin = await prisma.user.create({
    data: {
      email: "admin@swimacademy.com",
      name: "Admin Swim Academy",
      passwordHash: adminHash,
      role: "ADMIN",
      preferredLanguage: "th",
      branchAccess: { create: { branchId: branch.id } },
    },
  });
  console.log("✅ Admin user created: admin@swimacademy.com / admin123!");

  // ─── Instructors ───────────────────────────────────────
  const instructorHash = await bcrypt.hash("instructor123!", 12);

  const instructorUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: "krunam@swimacademy.com",
        name: "Kru Nam",
        phone: "081-111-1111",
        passwordHash: instructorHash,
        role: "INSTRUCTOR",
        branchAccess: { create: { branchId: branch.id } },
        instructor: {
          create: {
            certifications: ["CPR", "Lifeguard", "AUSTSWIM"],
            specializations: ["kids", "beginner"],
            bioTh: "ประสบการณ์สอนว่ายน้ำ 8 ปี เชี่ยวชาญสอนเด็กเล็ก",
            bioEn: "8 years of swimming instruction, specialized in young kids",
            ratingAvg: 4.9,
          },
        },
      },
      include: { instructor: true },
    }),
    prisma.user.create({
      data: {
        email: "krukeng@swimacademy.com",
        name: "Kru Keng",
        phone: "081-222-2222",
        passwordHash: instructorHash,
        role: "INSTRUCTOR",
        branchAccess: { create: { branchId: branch.id } },
        instructor: {
          create: {
            certifications: ["CPR", "Lifeguard", "FINA Level 2"],
            specializations: ["freestyle", "advanced", "competitive"],
            bioTh: "อดีตนักว่ายน้ำทีมชาติ ประสบการณ์สอน 10 ปี",
            bioEn: "Former national swimmer, 10 years teaching experience",
            ratingAvg: 4.8,
          },
        },
      },
      include: { instructor: true },
    }),
    prisma.user.create({
      data: {
        email: "kruann@swimacademy.com",
        name: "Kru Ann",
        phone: "081-333-3333",
        passwordHash: instructorHash,
        role: "INSTRUCTOR",
        branchAccess: { create: { branchId: branch.id } },
        instructor: {
          create: {
            certifications: ["CPR", "WSI"],
            specializations: ["private", "adult", "beginner"],
            bioTh: "เชี่ยวชาญสอนส่วนตัว ดูแลนักเรียนอย่างใกล้ชิด",
            bioEn: "Private lesson specialist, close personal attention",
            ratingAvg: 4.7,
          },
        },
      },
      include: { instructor: true },
    }),
    prisma.user.create({
      data: {
        email: "kruton@swimacademy.com",
        name: "Kru Ton",
        phone: "081-444-4444",
        passwordHash: instructorHash,
        role: "INSTRUCTOR",
        branchAccess: { create: { branchId: branch.id } },
        instructor: {
          create: {
            certifications: ["CPR", "Lifeguard"],
            specializations: ["adult", "beginner"],
            bioTh: "เชี่ยวชาญสอนผู้ใหญ่ บรรยากาศเป็นกันเอง",
            bioEn: "Adult swimming specialist, friendly atmosphere",
            ratingAvg: 4.6,
          },
        },
      },
      include: { instructor: true },
    }),
  ]);
  console.log("✅ 4 Instructors created");

  // ─── Courses ───────────────────────────────────────────
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        titleTh: "ว่ายน้ำเบื้องต้น สำหรับเด็กเล็ก",
        titleEn: "Beginner Swimming for Young Kids",
        descriptionTh: "เรียนรู้พื้นฐานการว่ายน้ำ ความคุ้นเคยกับน้ำ การลอยตัว และการเคลื่อนไหวเบื้องต้น",
        descriptionEn: "Learn swimming basics, water familiarity, floating, and basic movement",
        type: "GROUP",
        level: "BEGINNER",
        ageMin: 4,
        ageMax: 7,
        durationMinutes: 60,
        maxCapacityPerSession: 6,
        pricingPlans: {
          create: [
            { type: "PER_SESSION", price: 500 },
            { type: "PACKAGE", price: 4500, sessionCount: 10, validityDays: 90 },
            { type: "MONTHLY", price: 3800, validityDays: 30 },
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        titleTh: "ฟรีสไตล์ ระดับกลาง",
        titleEn: "Intermediate Freestyle",
        descriptionTh: "พัฒนาเทคนิคฟรีสไตล์ การหายใจ การเตะ และจังหวะการว่าย",
        descriptionEn: "Develop freestyle technique, breathing, kicking, and stroke rhythm",
        type: "GROUP",
        level: "INTERMEDIATE",
        ageMin: 8,
        ageMax: 12,
        durationMinutes: 60,
        maxCapacityPerSession: 6,
        pricingPlans: {
          create: [
            { type: "PER_SESSION", price: 650 },
            { type: "PACKAGE", price: 5800, sessionCount: 10, validityDays: 90 },
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        titleTh: "คลาสส่วนตัว ทุกระดับ",
        titleEn: "Private Class All Levels",
        descriptionTh: "เรียนตัวต่อตัวกับครูผู้เชี่ยวชาญ ปรับแผนการเรียนตามความต้องการ",
        descriptionEn: "One-on-one with expert instructor. Customized learning plan",
        type: "PRIVATE",
        level: "BEGINNER",
        ageMin: 4,
        ageMax: 99,
        durationMinutes: 45,
        maxCapacityPerSession: 1,
        pricingPlans: {
          create: [
            { type: "PER_SESSION", price: 1200 },
            { type: "PACKAGE", price: 10000, sessionCount: 10, validityDays: 120 },
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        titleTh: "ว่ายน้ำผู้ใหญ่ เริ่มต้น",
        titleEn: "Adult Beginner Swimming",
        descriptionTh: "สำหรับผู้ใหญ่ที่ต้องการเรียนว่ายน้ำตั้งแต่เริ่มต้น บรรยากาศเป็นกันเอง",
        descriptionEn: "For adults starting from scratch. Friendly and supportive atmosphere",
        type: "GROUP",
        level: "BEGINNER",
        ageMin: 18,
        ageMax: 99,
        durationMinutes: 60,
        maxCapacityPerSession: 8,
        pricingPlans: {
          create: [
            { type: "PER_SESSION", price: 600 },
            { type: "PACKAGE", price: 5400, sessionCount: 10, validityDays: 90 },
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        titleTh: "ท่ากบ & ท่าผีเสื้อ ขั้นสูง",
        titleEn: "Advanced Breaststroke & Butterfly",
        descriptionTh: "พัฒนาเทคนิคท่ากบและท่าผีเสื้อสำหรับนักว่ายน้ำขั้นสูง",
        descriptionEn: "Advanced breaststroke and butterfly technique for experienced swimmers",
        type: "GROUP",
        level: "ADVANCED",
        ageMin: 10,
        ageMax: 18,
        durationMinutes: 75,
        maxCapacityPerSession: 6,
        pricingPlans: {
          create: [
            { type: "PER_SESSION", price: 800 },
            { type: "PACKAGE", price: 7000, sessionCount: 10, validityDays: 90 },
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        titleTh: "ทีมแข่งขัน เตรียมตัวสู่สนามจริง",
        titleEn: "Competitive Team Training",
        descriptionTh: "ฝึกซ้อมเข้มข้นสำหรับนักว่ายน้ำที่ต้องการแข่งขัน",
        descriptionEn: "Intensive training for competitive swimmers preparing for competitions",
        type: "GROUP",
        level: "COMPETITIVE",
        ageMin: 8,
        ageMax: 18,
        durationMinutes: 90,
        maxCapacityPerSession: 8,
        pricingPlans: {
          create: [
            { type: "PER_SESSION", price: 900 },
            { type: "MONTHLY", price: 6500, validityDays: 30 },
          ],
        },
      },
    }),
  ]);
  console.log("✅ 6 Courses created with pricing plans");

  // ─── Demo Parent + Children ────────────────────────────
  const parentHash = await bcrypt.hash("parent123!", 12);
  const parent = await prisma.user.create({
    data: {
      email: "mint@example.com",
      name: "คุณแม่มิ้น สุขใจ",
      phone: "081-234-5678",
      passwordHash: parentHash,
      role: "PARENT",
      branchAccess: { create: { branchId: branch.id } },
      students: {
        create: [
          {
            name: "น้องปลา สุขใจ",
            nickname: "ปลา",
            dateOfBirth: new Date("2019-05-15"),
            gender: "FEMALE",
            swimmingLevel: "BEGINNER",
            medicalInfo: {
              create: {
                conditions: [],
                allergies: ["ถั่ว"],
                medications: [],
              },
            },
            emergencyContacts: {
              create: {
                name: "คุณแม่มิ้น",
                phone: "081-234-5678",
                relationship: "มารดา",
                isPrimary: true,
              },
            },
          },
          {
            name: "น้องโอม สุขใจ",
            nickname: "โอม",
            dateOfBirth: new Date("2016-11-20"),
            gender: "MALE",
            swimmingLevel: "INTERMEDIATE",
            medicalInfo: {
              create: {
                conditions: ["หอบหืด"],
                allergies: [],
                medications: ["ยาพ่นหอบหืด"],
                specialNotes: "ต้องมียาพ่นติดตัวตลอด",
              },
            },
            emergencyContacts: {
              create: [
                {
                  name: "คุณแม่มิ้น",
                  phone: "081-234-5678",
                  relationship: "มารดา",
                  isPrimary: true,
                },
                {
                  name: "คุณพ่อต้น",
                  phone: "089-876-5432",
                  relationship: "บิดา",
                },
              ],
            },
          },
        ],
      },
    },
  });
  console.log("✅ Demo parent created: mint@example.com / parent123!");

  // ─── Reception User ────────────────────────────────────
  const receptionHash = await bcrypt.hash("reception123!", 12);
  await prisma.user.create({
    data: {
      email: "reception@swimacademy.com",
      name: "Front Desk Staff",
      passwordHash: receptionHash,
      role: "RECEPTION",
      branchAccess: { create: { branchId: branch.id } },
    },
  });
  console.log("✅ Reception user created: reception@swimacademy.com / reception123!");

  // ─── Notification Templates ────────────────────────────
  await prisma.notificationTemplate.createMany({
    data: [
      {
        type: "booking_confirmation",
        channel: "EMAIL",
        subjectTh: "ยืนยันการจอง - {courseName}",
        subjectEn: "Booking Confirmed - {courseName}",
        bodyTh: "สวัสดีค่ะ {parentName}\n\nการจองของคุณได้รับการยืนยันแล้ว\nคอร์ส: {courseName}\nวันที่: {sessionDate}\nเวลา: {sessionTime}\nนักเรียน: {studentName}\n\nขอบคุณที่เลือก Swim Academy",
        bodyEn: "Hello {parentName}\n\nYour booking has been confirmed.\nCourse: {courseName}\nDate: {sessionDate}\nTime: {sessionTime}\nStudent: {studentName}\n\nThank you for choosing Swim Academy",
        variables: ["parentName", "courseName", "sessionDate", "sessionTime", "studentName"],
      },
      {
        type: "class_reminder_24h",
        channel: "EMAIL",
        subjectTh: "เตือน: คลาสพรุ่งนี้ - {courseName}",
        subjectEn: "Reminder: Class Tomorrow - {courseName}",
        bodyTh: "สวัสดีค่ะ {parentName}\n\nอย่าลืมคลาสพรุ่งนี้นะคะ!\nคอร์ส: {courseName}\nเวลา: {sessionTime}\nสถานที่: {branchName}",
        bodyEn: "Hello {parentName}\n\nDon't forget your class tomorrow!\nCourse: {courseName}\nTime: {sessionTime}\nLocation: {branchName}",
        variables: ["parentName", "courseName", "sessionTime", "branchName"],
      },
      {
        type: "cancellation",
        channel: "EMAIL",
        subjectTh: "ยืนยันการยกเลิก - {courseName}",
        subjectEn: "Cancellation Confirmed - {courseName}",
        bodyTh: "สวัสดีค่ะ {parentName}\n\nการจอง {bookingId} ได้ถูกยกเลิกแล้ว\nสถานะคืนเงิน: {refundStatus}",
        bodyEn: "Hello {parentName}\n\nBooking {bookingId} has been cancelled.\nRefund status: {refundStatus}",
        variables: ["parentName", "bookingId", "refundStatus"],
      },
    ],
  });
  console.log("✅ Notification templates created");

  console.log("\n🎉 Seed completed successfully!");
  console.log("\n📋 Login credentials:");
  console.log("   Admin:      admin@swimacademy.com / admin123!");
  console.log("   Instructor: krunam@swimacademy.com / instructor123!");
  console.log("   Parent:     mint@example.com / parent123!");
  console.log("   Reception:  reception@swimacademy.com / reception123!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
