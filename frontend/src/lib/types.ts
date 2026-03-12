export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface Task {
  id: number;
  user_id: number;
  title: string;
  priority: 'high' | 'medium' | 'low' | 'none';
  status: 'todo' | 'doing' | 'done';
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Stats {
  total: number;
  done: number;
  doing: number;
  todo: number;
}

export type TaskFilter = 'all' | 'todo' | 'doing' | 'done';
