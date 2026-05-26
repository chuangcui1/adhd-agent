import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { buildSystemPrompt } from "@/lib/system-prompt";
import { AI_TOOLS } from "@/lib/ai-tools";
import { executeTool } from "@/lib/tool-executor";
import { prisma } from "@/lib/prisma";

// 初始化 AI 客户端（兼容 DeepSeek / OpenAI）
function createAIClient() {
  const provider = process.env.AI_PROVIDER ?? "deepseek";

  if (provider === "openai") {
    return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  // 默认 DeepSeek（使用 OpenAI 兼容接口）
  return new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com",
  });
}

function getModel() {
  const provider = process.env.AI_PROVIDER ?? "deepseek";
  if (provider === "openai") return process.env.OPENAI_MODEL ?? "gpt-4o";
  return process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
}

// 滑动窗口：保留最近 20 轮（40条消息）
const MAX_HISTORY = 40;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages: clientMessages } = body as {
      messages: Array<{ role: string; content: string }>;
    };

    if (!clientMessages?.length) {
      return NextResponse.json({ error: "消息不能为空" }, { status: 400 });
    }

    const ai = createAIClient();
    const model = getModel();

    // 构建4层 System Prompt（含实时数据）
    const systemPrompt = await buildSystemPrompt();

    // 取最近 MAX_HISTORY 条消息作为上下文
    const recentMessages = clientMessages.slice(-MAX_HISTORY);

    // 获取最新的用户消息（用于存档）
    const lastUserMessage = recentMessages[recentMessages.length - 1];

    // 存档用户消息（截断至 4000 字符防止超大内容写入 DB）
    if (lastUserMessage?.role === "user") {
      await prisma.chatMessage.create({
        data: { role: "user", content: String(lastUserMessage.content ?? "").slice(0, 4000) },
      });
    }

    // 构建发送给 AI 的 messages（过滤非法 role，只允许 user/assistant）
    const aiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...recentMessages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({
          role: m.role as "user" | "assistant",
          content: String(m.content ?? "").slice(0, 4000), // 单条消息上限
        })),
    ];

    // 创建 SSE 流式响应
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: string) => {
          controller.enqueue(encoder.encode(`data: ${data}\n\n`));
        };

        try {
          // ── 第一次 AI 调用（判断意图）──────────────────────
          const firstResponse = await ai.chat.completions.create({
            model,
            messages: aiMessages,
            tools: AI_TOOLS,
            tool_choice: "auto",
            stream: false, // 先非流式判断是否有 tool_call
          });

          const firstChoice = firstResponse.choices[0];
          if (!firstChoice) {
            send(JSON.stringify({ type: "error", content: "AI 未返回有效响应，请重试" }));
            controller.close();
            return;
          }
          const firstMessage = firstChoice.message;

          // ── 检查是否有 Function Call ────────────────────────
          if (
            firstChoice.finish_reason === "tool_calls" &&
            firstMessage.tool_calls?.length
          ) {
            // 通知前端：正在执行操作
            send(JSON.stringify({ type: "tool_start" }));

            // 并行执行所有 tool calls
            const toolResults = await Promise.all(
              firstMessage.tool_calls.map(async (tc) => {
                // 类型保护：只处理 function 类型的 tool call
                if (tc.type !== "function") {
                  return {
                    tool_call_id: tc.id,
                    result: { success: false, error: "unsupported tool type" },
                    functionName: "unknown",
                  };
                }
                let args: Record<string, unknown> = {};
                try {
                  args = JSON.parse(tc.function.arguments);
                } catch {
                  // ignore parse error
                }
                const result = await executeTool(tc.function.name, args);
                return {
                  tool_call_id: tc.id,
                  result,
                  functionName: tc.function.name,
                };
              })
            );

            // 通知前端：操作完成，需要刷新数据
            send(
              JSON.stringify({
                type: "tool_done",
                tools: toolResults.map((r) => ({
                  name: r.functionName,
                  success: r.result.success,
                })),
              })
            );

            // 将 tool 结果注回 messages，让 AI 生成最终回复
            const messagesWithToolResults: OpenAI.Chat.ChatCompletionMessageParam[] =
              [
                ...aiMessages,
                {
                  role: "assistant" as const,
                  content: firstMessage.content,
                  tool_calls: firstMessage.tool_calls,
                },
                ...toolResults.map((r) => ({
                  role: "tool" as const,
                  tool_call_id: r.tool_call_id,
                  content: JSON.stringify(r.result),
                })),
              ];

            // ── 第二次 AI 调用（流式生成最终回复）────────────
            const finalStream = await ai.chat.completions.create({
              model,
              messages: messagesWithToolResults,
              stream: true,
            });

            let fullAssistantContent = "";
            for await (const chunk of finalStream) {
              const delta = chunk.choices[0]?.delta?.content ?? "";
              if (delta) {
                fullAssistantContent += delta;
                send(JSON.stringify({ type: "text", content: delta }));
              }
            }

            // 存档 AI 回复（截断至 8000 字符）
            if (fullAssistantContent) {
              await prisma.chatMessage.create({
                data: { role: "assistant", content: fullAssistantContent.slice(0, 8000) },
              });
            }
          } else {
            // ── 无 Function Call：直接用第一次响应的内容流式推送 ──
            // 注意：第一次调用已经拿到了完整回复，直接用，避免重复调用
            const directContent = firstMessage.content ?? "";
            if (directContent) {
              // 模拟流式：按 8 字符分块推送，兼顾性能与体验
              const CHUNK_SIZE = 8;
              for (let i = 0; i < directContent.length; i += CHUNK_SIZE) {
                send(JSON.stringify({ type: "text", content: directContent.slice(i, i + CHUNK_SIZE) }));
              }
              // 存档 AI 回复（截断至 8000 字符）
              await prisma.chatMessage.create({
                data: { role: "assistant", content: directContent.slice(0, 8000) },
              });
            }
          }

          // 流结束
          send(JSON.stringify({ type: "done" }));
          controller.close();
        } catch (err) {
          console.error("AI stream error:", err);
          send(
            JSON.stringify({ type: "error", content: "AI 响应出错，请重试" })
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json({ error: "服务异常，请重试" }, { status: 500 });
  }
}
