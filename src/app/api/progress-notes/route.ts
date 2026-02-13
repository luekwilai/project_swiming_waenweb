import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, instructorId, sessionId, skillTags, noteText } = body;

    if (!studentId || !instructorId || !sessionId) {
      return NextResponse.json(
        { error: "studentId, instructorId, and sessionId are required" },
        { status: 400 }
      );
    }

    const progressNote = await prisma.progressNote.create({
      data: {
        studentId,
        instructorId,
        sessionId,
        skillTags: skillTags || [],
        noteText: noteText || null,
      },
    });

    return NextResponse.json({ progressNote }, { status: 201 });
  } catch (error) {
    console.error("Error creating progress note:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ error: "studentId is required" }, { status: 400 });
    }

    const notes = await prisma.progressNote.findMany({
      where: { studentId },
      include: {
        instructor: { include: { user: { select: { name: true } } } },
        session: { include: { course: { select: { titleTh: true, titleEn: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Error fetching progress notes:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
