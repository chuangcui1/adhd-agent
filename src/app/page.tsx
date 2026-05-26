"use client";

import { TodoPanel } from "@/components/TodoPanel";
import { SparkPanel } from "@/components/SparkPanel";
import { ChatPanel } from "@/components/ChatPanel";

export default function Home() {
  return (
    <div
      className="h-screen flex overflow-hidden"
      style={{ background: "var(--gradient-bg)" }}
    >
      {/* 左侧导航栏（窄） */}
      <aside
        className="w-16 flex flex-col items-center py-6 gap-6 shrink-0"
        style={{
          background: "rgba(22,22,31,0.8)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRight: "1px solid var(--glass-border)",
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-1">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: "var(--gradient-accent)" }}
          >
            <span className="text-xl">🧠</span>
          </div>
          <span
            className="text-[9px] font-medium leading-tight text-center mt-1"
            style={{ color: "var(--text-muted)" }}
          >
            ADHD
          </span>
        </div>
      </aside>

      {/* 中间：AI 对话主区域 */}
      <main
        className="flex-1 flex flex-col min-w-0"
        style={{ borderRight: "1px solid var(--glass-border)" }}
      >
        <ChatPanel />
      </main>

      {/* 右侧：待办 + 灵感（上下各半） */}
      <aside
        className="w-[360px] flex flex-col shrink-0"
        style={{
          background: "rgba(22,22,31,0.6)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        {/* 上半：待办 */}
        <div
          className="flex-1 flex flex-col min-h-0"
          style={{ borderBottom: "1px solid var(--glass-border)" }}
        >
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
