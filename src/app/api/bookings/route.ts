import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const status = searchParams.get("status");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const where: Record<string, unknown> = { userId };
    if (status) where.status = status;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        student: { select: { name: true, nickname: true } },
        session: {
          include: {
            course: { select: { titleTh: true, titleEn: true } },
            instructor: { include: { user: { select: { name: true } } } },
            branch: { select: { nameTh: true, nameEn: true } },
          },
        },
        pricingPlan: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, studentIds, sessionId, pricingPlanId } = body;

    if (!userId || !studentIds?.length || !sessionId) {
      return NextResponse.json(
        { error: "userId, studentIds, and sessionId are required" },
        { status: 400 }
      );
    }

    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.bookedCount + studentIds.length > session.capacity) {
      return NextResponse.json({ error: "Not enough spots available" }, { status: 409 });
    }

    const holdExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bookings = await prisma.$transaction(async (tx: any) => {
      const updatedSession = await tx.session.update({
        where: { id: sessionId },
        data: { bookedCount: { increment: studentIds.length } },
      });

      if (updatedSession.bookedCount > updatedSession.capacity) {
        throw new Error("Session is full");
      }

      const createdBookings = await Promise.all(
        studentIds.map((studentId: string) =>
          tx.booking.create({
            data: {
              userId,
              studentId,
              sessionId,
              pricingPlanId: pricingPlanId || null,
              status: "PENDING_PAYMENT",
              holdExpiresAt,
            },
          })
        )
      );

      return createdBookings;
    });

    return NextResponse.json({ bookings, holdExpiresAt }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: message === "Session is full" ? message : "Internal server error" },
      { status: message === "Session is full" ? 409 : 500 }
    );
  }
}
