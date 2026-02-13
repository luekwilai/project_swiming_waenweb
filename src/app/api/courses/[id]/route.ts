import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        pricingPlans: { where: { isActive: true } },
        sessions: {
          where: { status: "SCHEDULED", startDatetime: { gte: new Date() } },
          orderBy: { startDatetime: "asc" },
          include: {
            instructor: { include: { user: { select: { name: true } } } },
            pool: { select: { name: true, type: true } },
            branch: { select: { nameTh: true, nameEn: true } },
            _count: { select: { bookings: { where: { status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } } } } },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json({ course });
  } catch (error) {
    console.error("Error fetching course:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const course = await prisma.course.update({
      where: { id },
      data: body,
      include: { pricingPlans: true },
    });

    return NextResponse.json({ course });
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
