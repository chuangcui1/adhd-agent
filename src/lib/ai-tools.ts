// Function Calling 工具定义（DeepSeek / OpenAI 格式）
export const AI_TOOLS = [
  // ── Todo 工具 ──────────────────────────────────────────────
  {
    type: "function" as const,
    function: {
      name: "create_todo",
      description: "创建一个新的待办事项",
      parameters: {
        type: "object",
        properties: {
          content: {
            type: "string",
            description: "待办内容",
          },
          dueDate: {
            type: "string",
            description: "截止日期，ISO 8601 格式，如 2026-05-27T18:00:00.000Z，可选",
          },
        },
        required: ["content"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "complete_todo",
      description: "将待办事项标记为已完成",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "待办的 id",
          },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "edit_todo",
      description: "修改待办事项的内容或截止日期",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "待办的 id",
          },
          content: {
            type: "string",
            description: "新内容，可选",
          },
          dueDate: {
            type: "string",
            description: "新截止日期，ISO 8601 格式，可选。传 null 表示清除截止日期",
          },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "delete_todo",
      description: "删除一个待办事项",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "待办的 id",
          },
        },
        required: ["id"],
      },
    },
  },
  // ── Spark 工具 ─────────────────────────────────────────────
  {
    type: "function" as const,
    function: {
      name: "create_spark",
      description: "创建一条新的灵感记录",
      parameters: {
        type: "object",
        properties: {
          content: {
            type: "string",
            description: "灵感内容",
          },
        },
        required: ["content"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "edit_spark",
      description: "修改灵感记录的内容",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "灵感的 id",
          },
          content: {
            type: "string",
            description: "新的灵感内容",
          },
        },
        required: ["id", "content"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "delete_spark",
      description: "删除一条灵感记录",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "灵感的 id",
          },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "add_spark_note",
      description: "给已有灵感追加一条补充笔记",
      parameters: {
        type: "object",
        properties: {
          sparkId: {
            type: "string",
            description: "要追加笔记的灵感 id",
          },
          content: {
            type: "string",
            description: "笔记内容",
          },
        },
        required: ["sparkId", "content"],
      },
    },
  },
  // ── 汇总工具 ───────────────────────────────────────────────
  {
    type: "function" as const,
    function: {
      name: "summarize_sparks",
      description: "对所有灵感进行汇总分析，找出主题和关联",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
];
