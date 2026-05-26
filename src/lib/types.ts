// 数据类型定义

export interface Todo {
  id: string;
  content: string;
  status: "PENDING" | "DONE";
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SparkNote {
  id: string;
  sparkId: string;
  content: string;
  createdAt: string;
}

export interface Spark {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  notes: SparkNote[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  id?: string;
}

export type AppView = "todos" | "sparks";
