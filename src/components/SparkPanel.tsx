"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { SparkCard } from "./SparkCard";

export function SparkPanel() {
  const { sparks, createSpark } = useApp();
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSubmitting) return;

    setIsSubmitting(true);
    await createSpark(inputValue.trim());
    setInputValue("");
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* 头部 */}
      <div className="px-4 pt-4 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">⚡</span>
            <h2 className="text-sm font-semibold text-[var(--foreground)]">灵感记录</h2>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] bg-[var(--surface)] px-2 py-0.5 rounded-full border" style={{ borderColor: "var(--border)" }}>
            {sparks.length} 个
          </span>
        </div>
      </div>

      {/* 输入框 */}
      <form onSubmit={handleSubmit} className="px-3 pb-3 shrink-0">
        <div className="flex gap-2 bg-[var(--surface)] rounded-xl p-2.5 border border-[var(--border)] focus-within:border-[var(--spark)] transition-colors">
          <span className="text-[var(--spark)] text-xs mt-0.5">⚡</span>
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="记录灵感…"
            className="flex-1 bg-transparent text-xs text-[var(--foreground)] placeholder-[var(--text-muted)] outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmit(e as unknown as React.FormEvent);
              }
            }}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isSubmitting}
            className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[var(--spark)] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            {isSubmitting ? "…" : "记录"}
          </button>
        </div>
      </form>

      {/* 灵感列表 */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 min-h-0">
        {sparks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 text-[var(--text-muted)]">
            <span className="text-2xl mb-1.5">⚡</span>
            <p className="text-xs">还没有灵感，快记下来！</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sparks.map((spark) => (
              <SparkCard key={spark.id} spark={spark} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
