import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const where: Record<string, unknown> = {};
    if (from || to) {
      where.startDatetime = {};
      if (from) (where.startDatetime as Record<string, unknown>).gte = new Date(from);
      if (to) (where.startDatetime as Record<string, unknown>).lte = new Date(to);
    }

    const sessions = await prisma.session.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            titleTh: true,
            titleEn: true,
            level: true,
            type: true,
          },
        },
        instructor: {
          include: { user: { select: { name: true } } },
        },
        branch: { select: { nameTh: true, nameEn: true } },
      },
      orderBy: { startDatetime: "asc" },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
