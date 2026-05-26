import { prisma } from "./prisma";

type ToolResult = { success: boolean; data?: unknown; error?: string };

/** 校验并解析日期字符串，非法时返回 null */
function parseDateSafe(dateStr: string | null | undefined): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

export async function executeTool(
  name: string,
  args: Record<string, unknown>
): Promise<ToolResult> {
  try {
    switch (name) {
      // ── Todo ────────────────────────────────────────────────
      case "create_todo": {
        const { content, dueDate } = args as {
          content: string;
          dueDate?: string;
        };
        if (!content?.trim()) return { success: false, error: "内容不能为空" };
        const todo = await prisma.todo.create({
          data: {
            content: String(content).trim().slice(0, 500),
            dueDate: parseDateSafe(dueDate),
          },
        });
        return { success: true, data: todo };
      }

      case "complete_todo": {
        const { id } = args as { id: string };
        const existing = await prisma.todo.findUnique({ where: { id } });
        if (!existing) return { success: false, error: `待办 id=${id} 不存在` };
        const todo = await prisma.todo.update({
          where: { id },
          data: { status: "DONE" },
        });
        return { success: true, data: todo };
      }

      case "edit_todo": {
        const { id, content, dueDate } = args as {
          id: string;
          content?: string;
          dueDate?: string | null;
        };
        // 至少需要传一个字段
        if (content === undefined && dueDate === undefined) {
          return { success: false, error: "至少需要提供 content 或 dueDate 字段" };
        }
        const existing = await prisma.todo.findUnique({ where: { id } });
        if (!existing) return { success: false, error: `待办 id=${id} 不存在` };
        const todo = await prisma.todo.update({
          where: { id },
          data: {
            ...(content !== undefined && { content: String(content).trim().slice(0, 500) }),
            ...(dueDate !== undefined && {
              dueDate: parseDateSafe(dueDate),
            }),
          },
        });
        return { success: true, data: todo };
      }

      case "delete_todo": {
        const { id } = args as { id: string };
        const existing = await prisma.todo.findUnique({ where: { id } });
        if (!existing) return { success: false, error: `待办 id=${id} 不存在` };
        await prisma.todo.delete({ where: { id } });
        return { success: true, data: { deleted: id } };
      }

      // ── Spark ───────────────────────────────────────────────
      case "create_spark": {
        const { content } = args as { content: string };
        if (!content?.trim()) return { success: false, error: "内容不能为空" };
        const spark = await prisma.spark.create({
          data: { content: String(content).trim().slice(0, 1000) },
          include: { notes: true },
        });
        return { success: true, data: spark };
      }

      case "edit_spark": {
        const { id, content } = args as { id: string; content: string };
        if (!content?.trim()) return { success: false, error: "内容不能为空" };
        const existing = await prisma.spark.findUnique({ where: { id } });
        if (!existing) return { success: false, error: `灵感 id=${id} 不存在` };
        const spark = await prisma.spark.update({
          where: { id },
          data: { content: String(content).trim().slice(0, 1000) },
          include: { notes: true },
        });
        return { success: true, data: spark };
      }

      case "delete_spark": {
        const { id } = args as { id: string };
        const existing = await prisma.spark.findUnique({ where: { id } });
        if (!existing) return { success: false, error: `灵感 id=${id} 不存在` };
        await prisma.spark.delete({ where: { id } });
        return { success: true, data: { deleted: id } };
      }

      case "add_spark_note": {
        const { sparkId, content } = args as {
          sparkId: string;
          content: string;
        };
        const spark = await prisma.spark.findUnique({ where: { id: sparkId } });
        if (!spark)
          return { success: false, error: `灵感 id=${sparkId} 不存在` };
        if (!content?.trim()) return { success: false, error: "内容不能为空" };
        const note = await prisma.sparkNote.create({
          data: { sparkId, content: String(content).trim().slice(0, 1000) },
        });
        return { success: true, data: note };
      }

      case "summarize_sparks": {
        const sparks = await prisma.spark.findMany({
          include: { notes: true },
          orderBy: { createdAt: "desc" },
        });
        return {
          success: true,
          data: {
            total: sparks.length,
            sparks: sparks.map((s) => ({
              id: s.id,
              content: s.content,
              notesCount: s.notes.length,
              createdAt: s.createdAt,
            })),
          },
        };
      }

      default:
        return { success: false, error: `未知工具: ${name}` };
    }
  } catch (err) {
    console.error(`Tool ${name} error:`, err);
    return { success: false, error: "操作失败，请稍后重试" };
  }
}
