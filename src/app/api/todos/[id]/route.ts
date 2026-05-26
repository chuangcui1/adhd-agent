import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PATCH /api/todos/:id - 更新待办（内容/状态/截止日期）
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { content, status, dueDate } = body;

    const existing = await prisma.todo.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "待办不存在" }, { status: 404 });
    }

    const updated = await prisma.todo.update({
      where: { id },
      data: {
        ...(content !== undefined && { content: content.trim() }),
        ...(status !== undefined && { status }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "更新待办失败" }, { status: 500 });
  }
}

// DELETE /api/todos/:id - 删除待办
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.todo.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "待办不存在" }, { status: 404 });
    }

    await prisma.todo.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "删除待办失败" }, { status: 500 });
  }
}
