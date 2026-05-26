"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";

export function ChatPanel() {
  const { chatMessages, isAiThinking, sendMessage, clearChat } = useApp();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // 挂载时自动聚焦
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isAiThinking) return;
    const content = input.trim();
    setInput("");
    if (inputRef.current) {
      inputRef.current.style.height = "24px";
    }
    await sendMessage(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 头部标题栏 */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-2 h-2 rounded-full transition-colors ${
              isAiThinking
                ? "bg-[var(--accent)] animate-pulse"
                : "bg-[var(--success)]"
            }`}
          />
          <span className="font-semibold text-[var(--foreground)]">
            {isAiThinking ? "思考中…" : "AI 助理"}
          </span>
        </div>
        {chatMessages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--foreground)] transition-colors px-2 py-1 rounded-lg hover:bg-[var(--surface-2)]"
          >
            清空对话
          </button>
        )}
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0">
        {chatMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-[var(--text-muted)] text-center">
            <span className="text-5xl mb-4">👋</span>
            <p className="text-base font-medium text-[var(--foreground)]">
              有什么要记录的？
            </p>
            <p className="text-sm mt-1">告诉我待办、灵感，或让我帮你整理</p>
            <div className="mt-6 space-y-2 w-full max-w-[320px]">
              {[
                "记一下，明天要开会",
                "想到一个做 app 的主意",
                "帮我看看有哪些待办",
                "总结一下我最近的灵感",
              ].map((example) => (
                <button
                  key={example}
                  onClick={() => sendMessage(example)}
                  className="w-full text-left text-sm px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--border)] transition-colors text-[var(--foreground)] opacity-70 hover:opacity-100"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              } fade-in`}
            >
              {/* AI 头像 */}
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-full bg-[var(--accent)] flex items-center justify-center text-xs mr-2 shrink-0 mt-0.5">
                  🧠
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--accent)] text-white rounded-br-sm"
                    : "bg-[var(--surface-2)] text-[var(--foreground)] rounded-bl-sm"
                }`}
              >
                {msg.content || (
                  <span className="flex gap-1 py-1">
                    <span
                      className="w-1.5 h-1.5 bg-current rounded-full"
                      style={{ animation: "pulse 1s ease-in-out 0s infinite" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-current rounded-full"
                      style={{
                        animation: "pulse 1s ease-in-out 0.2s infinite",
                      }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-current rounded-full"
                      style={{
                        animation: "pulse 1s ease-in-out 0.4s infinite",
                      }}
                    />
                  </span>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* 输入区域 */}
      <div
        className="px-6 py-4 border-t shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="flex gap-3 items-end bg-[var(--surface-2)] rounded-2xl px-4 py-3 border border-[var(--border)] focus-within:border-[var(--accent)] transition-colors"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height =
                Math.min(e.target.scrollHeight, 140) + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder="说点什么…（Enter 发送，Shift+Enter 换行）"
            rows={1}
            className="flex-1 bg-transparent text-sm text-[var(--foreground)] placeholder-[var(--text-muted)] outline-none resize-none overflow-hidden"
            style={{ minHeight: "24px", maxHeight: "140px" }}
            disabled={isAiThinking}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isAiThinking}
            className="flex-shrink-0 w-9 h-9 rounded-xl bg-[var(--accent)] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--accent-light)] transition-colors flex items-center justify-center"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-[var(--text-muted)] text-center mt-2">
          AI 可直接帮你增删待办和灵感
        </p>
      </div>
    </div>
  );
}
