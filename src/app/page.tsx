"use client";

import { TodoPanel } from "@/components/TodoPanel";
import { SparkPanel } from "@/components/SparkPanel";
import { ChatPanel } from "@/components/ChatPanel";

export default function Home() {
  return (
    <div
      className="h-screen flex overflow-hidden"
      style={{ background: "var(--background)" }}
    >
      {/* 左侧导航栏（窄） */}
      <aside className="w-16 flex flex-col items-center py-6 gap-6 border-r shrink-0" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        {/* Logo */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-2xl">🧠</span>
          <span className="text-[9px] text-[var(--text-muted)] font-medium leading-tight text-center">ADHD</span>
        </div>
      </aside>

      {/* 中间：AI 对话主区域 */}
      <main className="flex-1 flex flex-col min-w-0 border-r" style={{ borderColor: "var(--border)" }}>
        <ChatPanel />
      </main>

      {/* 右侧：待办 + 灵感（上下各半） */}
      <aside className="w-[360px] flex flex-col shrink-0" style={{ background: "var(--surface)" }}>
        {/* 上半：待办 */}
        <div className="flex-1 flex flex-col min-h-0 border-b" style={{ borderColor: "var(--border)" }}>
          <TodoPanel />
        </div>
        {/* 下半：灵感 */}
        <div className="flex-1 flex flex-col min-h-0">
          <SparkPanel />
        </div>
      </aside>
    </div>
  );
}
