import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { leadSchema } from "@/lib/validators";
import { auth } from "@/auth";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const lead = await prisma.lead.create({
    data: parsed.data as {
      name: string;
      email: string;
      budgetRange: "UNDER_1K" | "ONE_TO_5K" | "FIVE_TO_20K" | "OVER_20K";
      message: string;
    },
  });

  return NextResponse.json({ id: lead.id }, { status: 201 });
}
