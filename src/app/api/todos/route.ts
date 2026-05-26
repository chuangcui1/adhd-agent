import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/todos - 获取所有待办
export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(todos);
  } catch {
    return NextResponse.json({ error: "获取待办失败" }, { status: 500 });
  }
}

// POST /api/todos - 创建待办
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { content, dueDate } = body;

    if (!content?.trim()) {
      return NextResponse.json({ error: "内容不能为空" }, { status: 400 });
    }

    const todo = await prisma.todo.create({
      data: {
        content: content.trim(),
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    return NextResponse.json(todo, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建待办失败" }, { status: 500 });
  }
}
