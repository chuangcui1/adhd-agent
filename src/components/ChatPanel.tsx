"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";

// 打字指示器：三个跳动的点
function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 message-enter">
      {/* AI 头像 */}
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg"
        style={{ background: "var(--gradient-accent)" }}>
        <span className="text-sm">🧠</span>
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
        style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", backdropFilter: "blur(12px)" }}>
        <div className="flex gap-1 items-center h-5">
          <span className="typing-dot w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
          <span className="typing-dot w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
          <span className="typing-dot w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
        </div>
      </div>
    </div>
  );
}

export function ChatPanel() {
  const { chatMessages, isAiThinking, sendMessage, clearChat } = useApp();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isAiThinking]);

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
        className="flex items-center justify-between px-5 py-4 border-b shrink-0"
        style={{ borderColor: "var(--glass-border)" }}
      >
        <div className="flex items-center gap-3">
          {/* AI 头像 */}
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shadow-lg flex-shrink-0"
            style={{ background: "var(--gradient-accent)" }}
          >
            <span className="text-base">🧠</span>
          </div>
          <div>
            <div className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              AI 助理
            </div>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: isAiThinking ? "var(--accent-light)" : "var(--success)" }}>
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{
                  background: isAiThinking ? "var(--accent-light)" : "var(--success)",
                  animation: isAiThinking ? "pulse 1s ease-in-out infinite" : "none",
                }}
              />
              {isAiThinking ? "思考中…" : "在线"}
            </div>
          </div>
        </div>
        {chatMessages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs px-2 py-1 rounded-lg transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--foreground)")}
            onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}
          >
            清空对话
          </button>
        )}
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 min-h-0">
        {chatMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <span className="text-5xl mb-4">👋</span>
            <p className="text-base font-medium" style={{ color: "var(--foreground)" }}>
              有什么要记录的？
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              告诉我待办、灵感，或让我帮你整理
            </p>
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
                  disabled={isAiThinking}
                  className="w-full text-left text-sm px-4 py-2.5 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background: "var(--glass-bg)",
                    border: "1px solid var(--glass-border)",
                    color: "var(--foreground)",
                    opacity: 0.75,
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.opacity = "1";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.opacity = "0.75";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--glass-border)";
                  }}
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
              className={`flex items-end gap-3 message-enter ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              {/* 头像 */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg"
                style={{
                  background: msg.role === "user"
                    ? "linear-gradient(135deg, #38bdf8, #3b82f6)"
                    : "var(--gradient-accent)",
                }}
              >
                <span className="text-sm">{msg.role === "user" ? "👤" : "🧠"}</span>
              </div>

              {/* 气泡 */}
              <div
                className="max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-md"
                style={
                  msg.role === "user"
                    ? {
                        background: "var(--gradient-user-bubble)",
                        color: "#fff",
                        borderRadius: "18px 18px 4px 18px",
                        boxShadow: "0 4px 20px rgba(124, 106, 245, 0.35)",
                      }
                    : {
                        background: "var(--glass-bg)",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        border: "1px solid var(--glass-border)",
                        color: "var(--foreground)",
                        borderRadius: "18px 18px 18px 4px",
                        whiteSpace: "pre-wrap",
                      }
                }
              >
                {msg.content || (
                  <span className="flex gap-1 py-1">
                    <span className="typing-dot w-1.5 h-1.5 bg-current rounded-full" />
                    <span className="typing-dot w-1.5 h-1.5 bg-current rounded-full" />
                    <span className="typing-dot w-1.5 h-1.5 bg-current rounded-full" />
                  </span>
                )}
              </div>
            </div>
          ))
        )}

        {/* 打字指示器（AI 思考但还没有占位消息时显示） */}
        {isAiThinking && chatMessages[chatMessages.length - 1]?.role !== "assistant" && (
          <TypingIndicator />
        )}

        <div ref={bottomRef} />
      </div>

      {/* 输入区域 */}
      <div
        className="px-5 py-4 border-t shrink-0"
        style={{ borderColor: "var(--glass-border)" }}
      >
        <div
          className="flex gap-3 items-end rounded-2xl px-4 py-3 transition-all"
          style={{
            background: "var(--glass-bg)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            border: "1px solid var(--glass-border)",
          }}
          onFocusCapture={e => (e.currentTarget.style.borderColor = "rgba(124,106,245,0.5)")}
          onBlurCapture={e => (e.currentTarget.style.borderColor = "var(--glass-border)")}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder="说点什么…（Enter 发送，Shift+Enter 换行）"
            rows={1}
            className="flex-1 bg-transparent text-sm outline-none resize-none overflow-hidden"
            style={{
              color: "var(--foreground)",
              minHeight: "24px",
              maxHeight: "140px",
            }}
            disabled={isAiThinking}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isAiThinking}
            className="flex-shrink-0 w-9 h-9 rounded-xl text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-lg"
            style={{ background: "var(--gradient-accent)" }}
            onMouseEnter={e => !isAiThinking && ((e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.15)")}
            onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.filter = "")}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-center mt-2" style={{ color: "var(--text-muted)" }}>
          AI 可直接帮你增删待办和灵感
        </p>
      </div>
    </div>
  );
}
