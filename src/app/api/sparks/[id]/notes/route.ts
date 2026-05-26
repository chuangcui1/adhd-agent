import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/sparks/:id/notes - 追加灵感笔记
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sparkId } = await params;
    const body = await req.json();
    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json({ error: "内容不能为空" }, { status: 400 });
    }

    const spark = await prisma.spark.findUnique({ where: { id: sparkId } });
    if (!spark) {
      return NextResponse.json({ error: "灵感不存在" }, { status: 404 });
    }

    const note = await prisma.sparkNote.create({
      data: {
        sparkId,
        content: content.trim(),
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch {
    return NextResponse.json({ error: "添加笔记失败" }, { status: 500 });
  }
}
