"use client";

import { useRef, useState } from "react";
import type { Spark } from "@/lib/types";
import { useApp } from "@/context/AppContext";

interface SparkCardProps {
  spark: Spark;
}

export function SparkCard({ spark }: SparkCardProps) {
  const { editSpark, deleteSpark, addSparkNote } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(spark.content);
  const [noteInput, setNoteInput] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isSavingRef = useRef(false);

  const handleSaveEdit = async () => {
    if (isSavingRef.current) return; // 防止 Enter + onBlur 双重触发
    if (!editContent.trim() || editContent === spark.content) {
      setIsEditing(false);
      setEditContent(spark.content);
      return;
    }
    isSavingRef.current = true;
    setIsLoading(true);
    try {
      await editSpark(spark.id, editContent.trim());
      setIsEditing(false);
    } catch {
      // 保存失败，恢复原内容，退出编辑模式
      setEditContent(spark.content);
      setIsEditing(false);
    } finally {
      setIsLoading(false);
      isSavingRef.current = false;
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteSpark(spark.id);
    } catch {
      setIsLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteInput.trim()) return;
    setIsLoading(true);
    try {
      await addSparkNote(spark.id, noteInput.trim());
      setNoteInput("");
      setShowNoteInput(false);
      setIsExpanded(true);
    } catch {
      // 追加失败，保留输入内容
    } finally {
      setIsLoading(false);
    }
  };

  const createdAt = new Date(spark.createdAt).toLocaleDateString("zh-CN", {
    month: "numeric",
    day: "numeric",
  });

  return (
    <div
      className="group relative bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 hover:border-[var(--spark)] transition-all duration-200"
      style={{ animation: "fadeIn 0.2s ease-out" }}
    >
      {/* 顶部：内容 + 日期 */}
      <div className="flex items-start gap-2">
        <span className="text-[var(--spark)] mt-0.5 flex-shrink-0">⚡</span>
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <textarea
              autoFocus
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSaveEdit();
                }
                if (e.key === "Escape") {
                  setIsEditing(false);
                  setEditContent(spark.content);
                }
              }}
              onBlur={handleSaveEdit}
              rows={3}
              className="w-full bg-[var(--surface-2)] text-[var(--foreground)] rounded-xl px-3 py-2 text-sm outline-none border border-[var(--spark)] resize-none"
            />
          ) : (
            <p
              className="text-sm leading-relaxed cursor-pointer"
              onDoubleClick={() => setIsEditing(true)}
            >
              {spark.content}
            </p>
          )}
          <span className="text-xs text-[var(--text-muted)] mt-1 inline-block">
            {createdAt}
          </span>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => {
              setShowNoteInput(!showNoteInput);
              setIsExpanded(true);
            }}
            className="p-1 rounded hover:bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--spark)] transition-colors"
            title="追加笔记"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            onClick={() => setIsEditing(true)}
            className="p-1 rounded hover:bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--foreground)] transition-colors"
            title="编辑"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="p-1 rounded hover:bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors"
            title="删除"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* 时间线笔记 */}
      {spark.notes.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--spark)] transition-colors flex items-center gap-1"
          >
            <span>{isExpanded ? "▾" : "▸"}</span>
            {spark.notes.length} 条追加
          </button>

          {isExpanded && (
            <div className="mt-2 ml-2 border-l-2 border-[var(--border)] pl-3 space-y-2">
              {spark.notes.map((note) => (
                <div key={note.id} className="fade-in">
                  <p className="text-xs text-[var(--text-muted)] mb-0.5">
                    {new Date(note.createdAt).toLocaleDateString("zh-CN", {
                      month: "numeric",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-sm text-[var(--foreground)] opacity-80">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 追加笔记输入框 */}
      {showNoteInput && (
        <div className="mt-3 fade-in">
          <div className="flex gap-2">
            <input
              autoFocus
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddNote();
                if (e.key === "Escape") {
                  setShowNoteInput(false);
                  setNoteInput("");
                }
              }}
              placeholder="追加新想法…"
              className="flex-1 bg-[var(--surface-2)] text-sm text-[var(--foreground)] placeholder-[var(--text-muted)] rounded-xl px-3 py-2 outline-none border border-[var(--border)] focus:border-[var(--spark)]"
            />
            <button
              onClick={handleAddNote}
              disabled={!noteInput.trim() || isLoading}
              className="text-xs px-3 py-1 rounded-xl bg-[var(--spark)] text-white disabled:opacity-40 hover:opacity-90 transition-opacity"
            >
              追加
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
