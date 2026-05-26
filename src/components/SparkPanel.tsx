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
    try {
      await createSpark(inputValue.trim());
      setInputValue("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 头部 */}
      <div className="px-4 pt-4 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center text-xs shadow-md"
              style={{ background: "var(--gradient-spark)" }}
            >
              ⚡
            </div>
            <h2 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>灵感记录</h2>
          </div>
          <span
            className="text-[11px] px-2 py-0.5 rounded-full"
            style={{
              color: "var(--text-muted)",
              background: "var(--glass-bg)",
              border: "1px solid var(--glass-border)",
            }}
          >
            {sparks.length} 个
          </span>
        </div>
      </div>

      {/* 输入框 */}
      <form onSubmit={handleSubmit} className="px-3 pb-3 shrink-0">
        <div
          className="flex gap-2 rounded-xl p-2.5 transition-all"
          style={{
            background: "var(--glass-bg)",
            backdropFilter: "blur(12px)",
            border: "1px solid var(--glass-border)",
          }}
          onFocusCapture={e => (e.currentTarget.style.borderColor = "rgba(245,166,35,0.5)")}
          onBlurCapture={e => (e.currentTarget.style.borderColor = "var(--glass-border)")}>
          <span className="text-xs mt-0.5" style={{ filter: "drop-shadow(0 0 4px rgba(245,166,35,0.5))" }}>⚡</span>
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="记录灵感…"
            className="flex-1 bg-transparent text-xs outline-none"
            style={{ color: "var(--foreground)" }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                // 直接复用 form submit 逻辑，避免重复代码
                const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                handleSubmit(fakeEvent);
              }
            }}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isSubmitting}
              className="text-[11px] px-2.5 py-0.5 rounded-lg text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              style={{ background: "var(--gradient-spark)" }}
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
