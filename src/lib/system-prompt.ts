import { prisma } from "./prisma";

// 构建4层 System Prompt
export async function buildSystemPrompt(): Promise<string> {
  // 读取实时数据
  const [todos, sparks] = await Promise.all([
    prisma.todo.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.spark.findMany({
      orderBy: { createdAt: "desc" },
      include: { notes: { orderBy: { createdAt: "asc" } } },
    }),
  ]);

  // ── Layer 1：角色定义 ──────────────────────────────────────
  const layer1 = `你是我的私人 AI 助理。
服务对象：ADHD 患者，思维跳跃、灵感多、执行力弱、容易忘事。
行为准则：简洁直接、不废话、不说教、完成操作后一句话确认、只有模糊时才反问、全程中文。`;

  // ── Layer 2：实时数据 ──────────────────────────────────────
  const todoLines =
    todos.length === 0
      ? "（暂无待办）"
      : todos
          .map((t) => {
            const due = t.dueDate
              ? `，截止：${t.dueDate.toLocaleDateString("zh-CN")}`
              : "";
            return `[id:${t.id}][${t.status}] ${t.content}${due}`;
          })
          .join("\n");

  const sparkLines =
    sparks.length === 0
      ? "（暂无灵感）"
      : sparks
          .map((s) => {
            const noteLines =
              s.notes.length > 0
                ? "\n" +
                  s.notes
                    .map(
                      (n) =>
                        `  └─[${n.createdAt.toLocaleDateString("zh-CN")}] ${n.content}`
                    )
                    .join("\n")
                : "";
            return `[id:${s.id}] ${s.content} —— ${s.createdAt.toLocaleDateString("zh-CN")}${noteLines}`;
          })
          .join("\n");

  const layer2 = `=== 待办事项（${todos.length}条）===
${todoLines}

=== 灵感记录（${sparks.length}条）===
${sparkLines}`;

  // ── Layer 3：意图分类规则 ──────────────────────────────────
  const layer3 = `=== 意图分类规则 ===
Todo：有截止时间 / 含"要做/需要/记得/提醒" / 可以打勾的具体事
Spark：含"想到/想法/脑洞/灵感" / 开放探索 / 无截止
SparkNote：对已有灵感的补充（关键词匹配已有灵感内容 → 找到 id → add_spark_note）
模糊：反问，不猜
用户明确指定：直接执行
修改已有待办：关键词匹配 id → edit_todo`;

  // ── Layer 4：工具声明提示（工具本身通过 tools 参数传递）────
  const layer4 = `=== 可用工具 ===
Todo:  create_todo / complete_todo / edit_todo / delete_todo
Spark: create_spark / edit_spark / delete_spark / add_spark_note
汇总:  summarize_sparks`;

  return [layer1, layer2, layer3, layer4].join("\n\n");
}
