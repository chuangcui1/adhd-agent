import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PATCH /api/sparks/:id - 编辑灵感内容
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { content } = body;

    const existing = await prisma.spark.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "灵感不存在" }, { status: 404 });
    }

    const updated = await prisma.spark.update({
      where: { id },
      data: { content: content.trim() },
      include: { notes: { orderBy: { createdAt: "asc" } } },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "更新灵感失败" }, { status: 500 });
  }
}

// DELETE /api/sparks/:id - 删除灵感（及所有笔记）
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.spark.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "灵感不存在" }, { status: 404 });
    }

    await prisma.spark.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "删除灵感失败" }, { status: 500 });
  }
}
