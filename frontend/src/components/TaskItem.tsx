'use client';
import { Task } from '@/lib/types';
import { useTasks } from '@/context/TaskContext';
import { useState } from 'react';
import TaskModal from './TaskModal';

const priorityStripe: Record<string, string> = {
  high: 'var(--red)', medium: 'var(--yellow)', low: 'var(--green)', none: 'transparent',
};
const priorityTagStyle: Record<string, { background: string; color: string }> = {
  high: { background:'var(--red-bg)', color:'var(--red)' },
  medium: { background:'var(--yellow-bg)', color:'var(--yellow)' },
  low: { background:'var(--green-bg)', color:'var(--green)' },
  none: { background:'transparent', color:'transparent' },
};
const statusStyle: Record<string, { background: string; color: string; border?: string }> = {
  todo:  { background:'var(--surface2)', color:'var(--txt2)', border:'1px solid var(--border)' },
  doing: { background:'var(--yellow-bg)', color:'var(--yellow)' },
  done:  { background:'var(--green-bg)', color:'var(--green)' },
};
const statusLabel: Record<string, string> = {
  todo: '📋 Todo', doing: '⚡ Doing', done: '✅ Done',
};
const nextStatus: Record<Task['status'], Task['status']> = {
  todo: 'doing', doing: 'done', done: 'todo',
};

interface TaskItemProps {
  task: Task;
  onToast: (msg: string, type?: 'success'|'error') => void;
}

export default function TaskItem({ task, onToast }: TaskItemProps) {
  const { changeStatus, deleteTask } = useTasks();
  const [editing, setEditing] = useState(false);

  async function handleStatusCycle() {
    await changeStatus(task.id, nextStatus[task.status]);
    onToast(`Status updated to ${nextStatus[task.status]}`, 'success');
  }

  async function handleDelete() {
    await deleteTask(task.id);
    onToast('Task deleted', 'success');
  }

  const isDone = task.status === 'done';

  return (
    <>
      <div
        className="rounded-[18px] p-3.5 flex items-center gap-3 transition-all relative overflow-hidden group"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor='var(--border2)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor='var(--border)'; }}
      >
        {/* Priority stripe */}
        <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-[3px]"
             style={{ background: priorityStripe[task.priority] || 'transparent' }} />

        {/* Circle checkbox */}
        <button
          onClick={handleStatusCycle}
          className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center transition-all"
          style={isDone
            ? { background:'linear-gradient(135deg,var(--green),#06b6d4)', border:'none', boxShadow:'0 0 10px rgba(16,217,160,.4)' }
            : { background:'transparent', border:'2px solid var(--border2)' }}
        >
          {isDone && <span className="text-white text-xs font-black">✓</span>}
        </button>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div
            className="text-[.9rem] font-medium truncate"
            style={{ color: isDone ? 'var(--txt2)' : 'var(--txt)', textDecoration: isDone ? 'line-through' : 'none' }}
          >
            {task.title}
          </div>
          <div className="flex items-center gap-2 mt-1">
            {task.due_date && (
              <span className="text-[.7rem] font-medium flex items-center gap-1" style={{ color:'var(--txt3)' }}>
                🗓 {new Date(task.due_date).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
              </span>
            )}
            {task.priority !== 'none' && (
              <span className="text-[.62rem] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
                    style={priorityTagStyle[task.priority]}>
                {task.priority}
              </span>
            )}
          </div>
        </div>

        {/* Status badge */}
        <button
          onClick={handleStatusCycle}
          className="px-3 py-1.5 rounded-full text-[.72rem] font-bold flex-shrink-0 transition-all hover:scale-105"
          style={statusStyle[task.status]}
        >
          {statusLabel[task.status]}
        </button>

        {/* Edit */}
        <button
          onClick={() => setEditing(true)}
          className="text-[.85rem] opacity-0 group-hover:opacity-100 transition-all p-1 rounded-md"
          style={{ color:'var(--txt2)' }}
          title="Edit task"
        >
          ✏️
        </button>

        {/* Delete */}
        <button
          onClick={handleDelete}
          className="text-[.85rem] opacity-0 group-hover:opacity-100 transition-all p-1 rounded-md"
          style={{ color:'var(--txt3)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color='var(--red)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color='var(--txt3)'; }}
          title="Delete task"
        >
          🗑
        </button>
      </div>

      {editing && <TaskModal task={task} onClose={() => setEditing(false)} onToast={onToast} />}
    </>
  );
}
