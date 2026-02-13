import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const students = await prisma.student.findMany({
      where: { userId },
      include: {
        medicalInfo: true,
        emergencyContacts: true,
        consentForms: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ students });
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId, name, nickname, dateOfBirth, gender,
      swimmingLevel, medicalInfo, emergencyContact,
    } = body;

    if (!userId || !name || !dateOfBirth) {
      return NextResponse.json(
        { error: "userId, name, and dateOfBirth are required" },
        { status: 400 }
      );
    }

    const student = await prisma.student.create({
      data: {
        userId,
        name,
        nickname: nickname || null,
        dateOfBirth: new Date(dateOfBirth),
        gender: gender || null,
        swimmingLevel: swimmingLevel || "BEGINNER",
        ...(medicalInfo && {
          medicalInfo: {
            create: {
              conditions: medicalInfo.conditions || [],
              allergies: medicalInfo.allergies || [],
              medications: medicalInfo.medications || [],
              specialNotes: medicalInfo.specialNotes || null,
            },
          },
        }),
        ...(emergencyContact && {
          emergencyContacts: {
            create: {
              name: emergencyContact.name,
              phone: emergencyContact.phone,
              relationship: emergencyContact.relationship,
              isPrimary: true,
            },
          },
        }),
      },
      include: {
        medicalInfo: true,
        emergencyContacts: true,
      },
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (error) {
    console.error("Error creating student:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
