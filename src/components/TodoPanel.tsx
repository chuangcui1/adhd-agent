"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { TodoItem } from "./TodoItem";

export function TodoPanel() {
  const { todos, createTodo } = useApp();
  const [inputValue, setInputValue] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingTodos = todos.filter((t) => t.status === "PENDING");
  const doneTodos = todos.filter((t) => t.status === "DONE");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSubmitting) return;

    setIsSubmitting(true);
    await createTodo(
      inputValue.trim(),
      dueDate ? `${dueDate}T00:00:00` : undefined
    );
    setInputValue("");
    setDueDate("");
    setShowDatePicker(false);
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* 头部 */}
      <div className="px-4 pt-4 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">✓</span>
            <h2 className="text-sm font-semibold text-[var(--foreground)]">待办事项</h2>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] bg-[var(--surface)] px-2 py-0.5 rounded-full border" style={{ borderColor: "var(--border)" }}>
            {pendingTodos.length} 项
          </span>
        </div>
      </div>

      {/* 输入框 */}
      <form onSubmit={handleSubmit} className="px-3 pb-3 shrink-0">
        <div className="flex flex-col gap-1.5 bg-[var(--surface)] rounded-xl p-2.5 border border-[var(--border)] focus-within:border-[var(--accent)] transition-colors">
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="添加待办…"
            className="bg-transparent text-xs text-[var(--foreground)] placeholder-[var(--text-muted)] outline-none w-full"
          />
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowDatePicker(!showDatePicker)}
              className={`text-[11px] flex items-center gap-1 transition-colors ${
                dueDate
                  ? "text-[var(--accent)]"
                  : "text-[var(--text-muted)] hover:text-[var(--foreground)]"
              }`}
            >
              📅{" "}
              {dueDate
                ? new Date(dueDate).toLocaleDateString("zh-CN")
                : "截止日期"}
            </button>
            <button
              type="submit"
              disabled={!inputValue.trim() || isSubmitting}
              className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[var(--accent)] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--accent-light)] transition-colors"
            >
              {isSubmitting ? "…" : "添加"}
            </button>
          </div>
          {showDatePicker && (
            <input
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setShowDatePicker(false);
              }}
              className="bg-[var(--surface-2)] text-[var(--foreground)] text-xs rounded-lg px-2 py-1 outline-none border border-[var(--border)] focus:border-[var(--accent)]"
              min={new Date().toISOString().split("T")[0]}
            />
          )}
        </div>
      </form>

      {/* 待办列表 */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0">
        {pendingTodos.length === 0 && doneTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 text-[var(--text-muted)]">
            <span className="text-2xl mb-1.5">✓</span>
            <p className="text-xs">没有待办，很棒！</p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {pendingTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
            {doneTodos.length > 0 && (
              <details className="mt-3">
                <summary className="text-[11px] text-[var(--text-muted)] cursor-pointer px-3 py-1.5 hover:text-[var(--foreground)] transition-colors select-none">
                  已完成 ({doneTodos.length})
                </summary>
                <div className="mt-1 space-y-0.5">
                  {doneTodos.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} />
                  ))}
                </div>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
