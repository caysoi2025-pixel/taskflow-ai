'use client';

import React, {
  createContext, useContext, useReducer, useCallback, ReactNode,
} from 'react';
import api from '@/lib/api';
import { Task, Stats, TaskFilter } from '@/lib/types';

interface TaskState {
  tasks: Task[];
  stats: Stats;
  filter: TaskFilter;
  loading: boolean;
}

type TaskAction =
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'SET_STATS'; payload: Stats }
  | { type: 'SET_FILTER'; payload: TaskFilter }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: number }
  | { type: 'SET_LOADING'; payload: boolean };

interface TaskContextValue extends TaskState {
  fetchTasks: () => Promise<void>;
  fetchStats: () => Promise<void>;
  createTask: (data: Partial<Task>) => Promise<Task>;
  updateTask: (id: number, data: Partial<Task>) => Promise<Task>;
  changeStatus: (id: number, status: Task['status']) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  setFilter: (f: TaskFilter) => void;
  filteredTasks: Task[];
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

const defaultStats: Stats = { total: 0, done: 0, doing: 0, todo: 0 };

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_TASKS': return { ...state, tasks: action.payload, loading: false };
    case 'SET_STATS': return { ...state, stats: action.payload };
    case 'SET_FILTER': return { ...state, filter: action.payload };
    case 'ADD_TASK': return { ...state, tasks: [action.payload, ...state.tasks] };
    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    default: return state;
  }
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: [],
    stats: defaultStats,
    filter: 'all',
    loading: false,
  });

  const fetchTasks = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const { data } = await api.get<Task[]>('/api/tasks');
    dispatch({ type: 'SET_TASKS', payload: data });
  }, []);

  const fetchStats = useCallback(async () => {
    const { data } = await api.get<Stats>('/api/stats');
    dispatch({ type: 'SET_STATS', payload: data });
  }, []);

  const createTask = useCallback(async (taskData: Partial<Task>) => {
    const { data } = await api.post<Task>('/api/tasks', taskData);
    dispatch({ type: 'ADD_TASK', payload: data });
    fetchStats();
    return data;
  }, [fetchStats]);

  const updateTask = useCallback(async (id: number, taskData: Partial<Task>) => {
    const { data } = await api.put<Task>(`/api/tasks/${id}`, taskData);
    dispatch({ type: 'UPDATE_TASK', payload: data });
    fetchStats();
    return data;
  }, [fetchStats]);

  const changeStatus = useCallback(async (id: number, status: Task['status']) => {
    const { data } = await api.patch<Task>(`/api/tasks/${id}/status`, { status });
    dispatch({ type: 'UPDATE_TASK', payload: data });
    fetchStats();
  }, [fetchStats]);

  const deleteTask = useCallback(async (id: number) => {
    await api.delete(`/api/tasks/${id}`);
    dispatch({ type: 'DELETE_TASK', payload: id });
    fetchStats();
  }, [fetchStats]);

  const setFilter = (f: TaskFilter) => dispatch({ type: 'SET_FILTER', payload: f });

  const filteredTasks = state.filter === 'all'
    ? state.tasks
    : state.tasks.filter(t => t.status === state.filter);

  return (
    <TaskContext.Provider
      value={{ ...state, fetchTasks, fetchStats, createTask, updateTask, changeStatus, deleteTask, setFilter, filteredTasks }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
}
