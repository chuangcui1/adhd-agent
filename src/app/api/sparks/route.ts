import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/sparks - 获取所有灵感（含笔记）
export async function GET() {
  try {
    const sparks = await prisma.spark.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        notes: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
    return NextResponse.json(sparks);
  } catch {
    return NextResponse.json({ error: "获取灵感失败" }, { status: 500 });
  }
}

// POST /api/sparks - 创建灵感
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json({ error: "内容不能为空" }, { status: 400 });
    }

    const spark = await prisma.spark.create({
      data: { content: content.trim() },
      include: { notes: true },
    });

    return NextResponse.json(spark, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建灵感失败" }, { status: 500 });
  }
}
