import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalStudents, totalBookings, recentBookings, courses, pendingPayments] =
      await Promise.all([
        prisma.student.count(),
        prisma.booking.count(),
        prisma.booking.count({
          where: { createdAt: { gte: startOfMonth } },
        }),
        prisma.course.count({ where: { isActive: true } }),
        prisma.booking.count({ where: { status: "PENDING_PAYMENT" } }),
      ]);

    return NextResponse.json({
      totalStudents,
      totalBookings,
      recentBookings,
      activeCourses: courses,
      pendingPayments,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
