"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import type { Todo, Spark, ChatMessage } from "@/lib/types";

interface AppContextType {
  // 数据
  todos: Todo[];
  sparks: Spark[];
  chatMessages: ChatMessage[];
  isAiThinking: boolean;

  // 刷新数据
  refreshTodos: () => Promise<void>;
  refreshSparks: () => Promise<void>;

  // Todo 操作
  createTodo: (content: string, dueDate?: string) => Promise<void>;
  completeTodo: (id: string) => Promise<void>;
  editTodo: (id: string, content?: string, dueDate?: string | null) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;

  // Spark 操作
  createSpark: (content: string) => Promise<void>;
  editSpark: (id: string, content: string) => Promise<void>;
  deleteSpark: (id: string) => Promise<void>;
  addSparkNote: (sparkId: string, content: string) => Promise<void>;

  // Chat 操作
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // 用 ref 保持 chatMessages 最新值，避免闭包问题
  const chatMessagesRef = useRef<ChatMessage[]>([]);
  chatMessagesRef.current = chatMessages;
  // 用 ref 做防重入，避免 isAiThinking state 依赖导致额外重渲染
  const isAiThinkingRef = useRef(false);

  // ── 数据加载 ────────────────────────────────────────────────
  const refreshTodos = useCallback(async () => {
    const res = await fetch("/api/todos");
    if (res.ok) setTodos(await res.json());
  }, []);

  const refreshSparks = useCallback(async () => {
    const res = await fetch("/api/sparks");
    if (res.ok) setSparks(await res.json());
  }, []);

  useEffect(() => {
    refreshTodos();
    refreshSparks();
  }, [refreshTodos, refreshSparks]);

  // ── Todo 操作 ────────────────────────────────────────────────
  const createTodo = useCallback(async (content: string, dueDate?: string) => {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, dueDate }),
    });
    if (res.ok) {
      const newTodo = await res.json();
      setTodos((prev) => [newTodo, ...prev]);
    }
  }, []);

  const completeTodo = useCallback(async (id: string) => {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DONE" }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    }
  }, []);

  const editTodo = useCallback(
    async (id: string, content?: string, dueDate?: string | null) => {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, dueDate }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
      }
    },
    []
  );

  const deleteTodo = useCallback(async (id: string) => {
    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    if (res.ok) setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Spark 操作 ────────────────────────────────────────────────
  const createSpark = useCallback(async (content: string) => {
    const res = await fetch("/api/sparks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      const newSpark = await res.json();
      setSparks((prev) => [newSpark, ...prev]);
    }
  }, []);

  const editSpark = useCallback(async (id: string, content: string) => {
    const res = await fetch(`/api/sparks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      const updated = await res.json();
      setSparks((prev) => prev.map((s) => (s.id === id ? updated : s)));
    }
  }, []);

  const deleteSpark = useCallback(async (id: string) => {
    const res = await fetch(`/api/sparks/${id}`, { method: "DELETE" });
    if (res.ok) setSparks((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addSparkNote = useCallback(async (sparkId: string, content: string) => {
    const res = await fetch(`/api/sparks/${sparkId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      const note = await res.json();
      setSparks((prev) =>
        prev.map((s) =>
          s.id === sparkId ? { ...s, notes: [...s.notes, note] } : s
        )
      );
    }
  }, []);

  // ── Chat 操作 ────────────────────────────────────────────────
  const sendMessage = useCallback(async (content: string) => {
    // 防重入：用 ref 检查，避免 state 闭包导致检查失效
    if (isAiThinkingRef.current) return;
    isAiThinkingRef.current = true;

    // 先读取历史（ref 此时还未包含新消息），构建发送给 AI 的完整上下文
    const allMessages: ChatMessage[] = [...chatMessagesRef.current, { role: "user", content }];

    // 再更新 UI 状态
    const userMsg: ChatMessage = { role: "user", content };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsAiThinking(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: allMessages }),
      });

      // 添加空的 assistant 消息（占位，后续流式追加）
      const assistantMsg: ChatMessage = { role: "assistant", content: "" };
      setChatMessages((prev) => [...prev, assistantMsg]);

      if (!res.ok || !res.body) {
        // 直接替换掉占位消息，不再追加新消息
        setChatMessages((prev) => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1] = { role: "assistant", content: "请求失败，请重试" };
          return newMsgs;
        });
        // 注意：不能直接 return，需要先执行 finally 解锁
        // 通过抛出受控错误让 finally 执行
        throw new Error("REQUEST_FAILED");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr);

            if (event.type === "text") {
              setChatMessages((prev) => {
                const newMsgs = [...prev];
                const last = newMsgs[newMsgs.length - 1];
                if (last?.role === "assistant") {
                  newMsgs[newMsgs.length - 1] = {
                    ...last,
                    content: last.content + event.content,
                  };
                }
                return newMsgs;
              });
            } else if (event.type === "tool_done") {
              // 工具执行完成后立即刷新数据，不等流结束
              Promise.all([refreshTodos(), refreshSparks()]).catch(console.error);
            } else if (event.type === "error") {
              setChatMessages((prev) => {
                const newMsgs = [...prev];
                const last = newMsgs[newMsgs.length - 1];
                if (last?.role === "assistant" && !last.content) {
                  // 空占位气泡：直接替换为错误内容
                  newMsgs[newMsgs.length - 1] = {
                    ...last,
                    content: event.content,
                  };
                } else {
                  // 已有部分内容：追加一条新的错误提示
                  newMsgs.push({ role: "assistant", content: event.content });
                }
                return newMsgs;
              });
            }
          } catch {
            // ignore JSON parse errors
          }
        }
      }

    } catch (err) {
      // REQUEST_FAILED 是请求失败的受控错误，消息已在上面处理过，无需再覆盖
      if (err instanceof Error && err.message === "REQUEST_FAILED") {
        // 已处理，do nothing
      } else {
        console.error("sendMessage error:", err);
        // 替换最后一条空占位消息（如果存在），否则追加
        setChatMessages((prev) => {
          const newMsgs = [...prev];
          const last = newMsgs[newMsgs.length - 1];
          if (last?.role === "assistant" && !last.content) {
            newMsgs[newMsgs.length - 1] = { role: "assistant", content: "出错了，请重试" };
          } else {
            newMsgs.push({ role: "assistant", content: "出错了，请重试" });
          }
          return newMsgs;
        });
      }
    } finally {
      isAiThinkingRef.current = false;
      setIsAiThinking(false);
    }
  }, [refreshTodos, refreshSparks]);

  const clearChat = useCallback(() => {
    setChatMessages([]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        todos,
        sparks,
        chatMessages,
        isAiThinking,
        refreshTodos,
        refreshSparks,
        createTodo,
        completeTodo,
        editTodo,
        deleteTodo,
        createSpark,
        editSpark,
        deleteSpark,
        addSparkNote,
        sendMessage,
        clearChat,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
