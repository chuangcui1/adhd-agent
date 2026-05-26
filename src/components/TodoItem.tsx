"use client";

import { useRef, useState } from "react";
import type { Todo } from "@/lib/types";
import { useApp } from "@/context/AppContext";

interface TodoItemProps {
  todo: Todo;
}

export function TodoItem({ todo }: TodoItemProps) {
  const { completeTodo, editTodo, deleteTodo } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(todo.content);
  const [isLoading, setIsLoading] = useState(false);
  const isSavingRef = useRef(false);

  const isDone = todo.status === "DONE";

  const handleComplete = async () => {
    if (isDone) return;
    setIsLoading(true);
    try {
      await completeTodo(todo.id);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (isSavingRef.current) return; // 防止 Enter + onBlur 双重触发
    if (!editContent.trim() || editContent === todo.content) {
      setIsEditing(false);
      setEditContent(todo.content);
      return;
    }
    isSavingRef.current = true;
    setIsLoading(true);
    try {
      await editTodo(todo.id, editContent.trim());
      setIsEditing(false);
    } catch {
      setEditContent(todo.content);
      setIsEditing(false);
    } finally {
      setIsLoading(false);
      isSavingRef.current = false;
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteTodo(todo.id);
    } catch {
      setIsLoading(false);
    }
  };

  const dueDate = todo.dueDate
    ? new Date(todo.dueDate).toLocaleDateString("zh-CN", {
        month: "numeric",
        day: "numeric",
      })
    : null;

  const isOverdue =
    !isDone && todo.dueDate && new Date(todo.dueDate) < new Date();

  return (
    <div
      className="group flex items-start gap-3 p-3 rounded-xl transition-all duration-200 border-l-2"
      style={{
        borderLeftColor: isDone
          ? "var(--border)"
          : isOverdue
          ? "var(--danger)"
          : "var(--accent)",
        opacity: isDone ? 0.5 : 1,
        animation: "fadeIn 0.2s ease-out",
      }}
      onMouseEnter={e => {
        if (!isDone) {
          (e.currentTarget as HTMLDivElement).style.background = "var(--glass-bg)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 2px 12px rgba(0,0,0,0.3)";
        }
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.background = "transparent";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
      }}
    >
      {/* 勾选按钮 */}
      <button
        onClick={handleComplete}
        disabled={isDone || isLoading}
        className="mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all"
        style={{
          background: isDone ? "var(--success)" : "transparent",
          borderColor: isDone ? "var(--success)" : "var(--border)",
          cursor: isDone ? "default" : "pointer",
        }}
        onMouseEnter={e => {
          if (!isDone) (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)";
        }}
        onMouseLeave={e => {
          if (!isDone) (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
        }}
      >
        {isDone && (
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>

      {/* 内容区 */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            autoFocus
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveEdit();
              if (e.key === "Escape") {
                setIsEditing(false);
                setEditContent(todo.content);
              }
            }}
            onBlur={handleSaveEdit}
            className="w-full rounded-lg px-2 py-1 text-sm outline-none"
            style={{
              background: "var(--surface-2)",
              color: "var(--foreground)",
              border: "1px solid var(--accent)",
            }}
          />
        ) : (
          <p
            className="text-sm leading-relaxed cursor-pointer"
            style={{
              textDecoration: isDone ? "line-through" : "none",
              color: isDone ? "var(--text-muted)" : "var(--foreground)",
            }}
            onDoubleClick={() => !isDone && setIsEditing(true)}
          >
            {todo.content}
          </p>
        )}

        {dueDate && (
          <span
            className="text-xs mt-1 inline-block"
            style={{ color: isOverdue ? "var(--danger)" : "var(--text-muted)" }}
          >
            {isOverdue ? "⚠ " : "📅 "}
            {dueDate}
          </span>
        )}
      </div>

      {/* 操作按钮（hover 显示） */}
      {!isDone && !isEditing && (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsEditing(true)}
            className="p-1 rounded transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = "var(--foreground)"}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = "var(--text-muted)"}
            title="编辑"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="p-1 rounded transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = "var(--danger)"}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = "var(--text-muted)"}
            title="删除"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
