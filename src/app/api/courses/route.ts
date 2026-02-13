import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const level = searchParams.get("level");
    const type = searchParams.get("type");
    const branchId = searchParams.get("branchId");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const where: Record<string, unknown> = { isActive: true };

    if (level && level !== "ALL") {
      where.level = level;
    }
    if (type && type !== "ALL") {
      where.type = type;
    }
    if (search) {
      where.OR = [
        { titleTh: { contains: search, mode: "insensitive" } },
        { titleEn: { contains: search, mode: "insensitive" } },
      ];
    }

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          pricingPlans: { where: { isActive: true } },
          sessions: {
            where: { status: "SCHEDULED", startDatetime: { gte: new Date() } },
            take: 5,
            orderBy: { startDatetime: "asc" },
            include: { instructor: { include: { user: { select: { name: true } } } } },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.course.count({ where }),
    ]);

    return NextResponse.json({
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      titleTh, titleEn, descriptionTh, descriptionEn,
      type, level, ageMin, ageMax, durationMinutes,
      maxCapacityPerSession, thumbnailUrl,
    } = body;

    if (!titleTh || !titleEn) {
      return NextResponse.json({ error: "Title (Thai and English) is required" }, { status: 400 });
    }

    const course = await prisma.course.create({
      data: {
        titleTh, titleEn, descriptionTh, descriptionEn,
        type: type || "GROUP",
        level: level || "BEGINNER",
        ageMin, ageMax,
        durationMinutes: durationMinutes || 60,
        maxCapacityPerSession: maxCapacityPerSession || 6,
        thumbnailUrl,
      },
      include: { pricingPlans: true },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
