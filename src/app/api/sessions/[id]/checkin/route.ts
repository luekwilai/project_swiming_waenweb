import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const body = await request.json();
    const { studentId, bookingId, status, checkinMethod, checkedByUserId } = body;

    if (!studentId || !bookingId || !status) {
      return NextResponse.json(
        { error: "studentId, bookingId, and status are required" },
        { status: 400 }
      );
    }

    const attendance = await prisma.attendance.upsert({
      where: { bookingId },
      create: {
        sessionId,
        studentId,
        bookingId,
        status,
        checkinAt: status === "PRESENT" || status === "LATE" ? new Date() : null,
        checkinMethod: checkinMethod || "MANUAL",
        checkedByUserId: checkedByUserId || null,
      },
      update: {
        status,
        checkinAt: status === "PRESENT" || status === "LATE" ? new Date() : null,
        checkinMethod: checkinMethod || "MANUAL",
      },
    });

    return NextResponse.json({ attendance });
  } catch (error) {
    console.error("Error recording attendance:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
