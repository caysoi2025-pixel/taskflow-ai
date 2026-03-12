'use client';
import { useState, FormEvent } from 'react';
import { useTasks } from '@/context/TaskContext';
import { Task } from '@/lib/types';

interface TaskModalProps {
  task: Task;
  onClose: () => void;
  onToast: (msg: string, type?: 'success'|'error') => void;
}

export default function TaskModal({ task, onClose, onToast }: TaskModalProps) {
  const { updateTask } = useTasks();
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState(task.priority);
  const [status, setStatus] = useState(task.status);
  const [dueDate, setDueDate] = useState(task.due_date ? task.due_date.split('T')[0] : '');
  const [loading, setLoading] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await updateTask(task.id, {
        title: title.trim(),
        priority,
        status,
        due_date: dueDate || null,
      });
      onToast('Task updated!', 'success');
      onClose();
    } catch {
      onToast('Failed to update task', 'error');
    } finally {
      setLoading(false);
    }
  }

  const statuses: Task['status'][] = ['todo', 'doing', 'done'];
  const priorities: Task['priority'][] = ['high', 'medium', 'low', 'none'];

  const statusColors: Record<string, string> = {
    todo: 'var(--txt2)', doing: 'var(--yellow)', done: 'var(--green)',
  };
  const priorityColors: Record<string, string> = {
    high: 'var(--red)', medium: 'var(--yellow)', low: 'var(--green)', none: 'var(--txt2)',
  };

  const inputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'var(--acc)';
    e.target.style.boxShadow = '0 0 0 3px var(--glow2)';
  };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'var(--border)';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
         style={{ background:'rgba(0,0,0,.65)', backdropFilter:'blur(8px)' }}
         onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-sm animate-popin"
           style={{ background:'var(--surface)', border:'1px solid var(--border2)', borderRadius:22, padding:28, boxShadow:'0 24px 80px rgba(0,0,0,.6)' }}>
        <h4 className="font-bold text-[1rem] mb-5" style={{ color:'var(--txt)' }}>Edit Task</h4>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Title</label>
            <input
              value={title} onChange={e => setTitle(e.target.value)} required
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)' }}
              onFocus={inputFocus} onBlur={inputBlur}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Status</label>
            <div className="grid grid-cols-3 gap-2">
              {statuses.map(s => (
                <button type="button" key={s} onClick={() => setStatus(s)}
                        className="py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
                        style={{
                          color: statusColors[s],
                          background: status === s ? `color-mix(in srgb, ${statusColors[s]} 15%, transparent)` : 'var(--surface2)',
                          border: status === s ? `1.5px solid ${statusColors[s]}` : '1.5px solid var(--border)',
                          boxShadow: status === s ? `0 0 12px var(--glow)` : 'none',
                        }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Priority</label>
            <div className="grid grid-cols-4 gap-1.5">
              {priorities.map(p => (
                <button type="button" key={p} onClick={() => setPriority(p)}
                        className="py-2 rounded-xl text-xs font-semibold capitalize transition-all"
                        style={{
                          color: priorityColors[p],
                          background: priority === p ? `color-mix(in srgb, ${priorityColors[p]} 15%, transparent)` : 'var(--surface2)',
                          border: priority === p ? `1.5px solid ${priorityColors[p]}` : '1.5px solid var(--border)',
                        }}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Due Date (optional)</label>
            <input
              type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)', colorScheme:'dark' }}
              onFocus={inputFocus} onBlur={inputBlur}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
                    style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt2)' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading}
                    className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all"
                    style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))', boxShadow:'0 0 14px var(--glow)', opacity: loading ? .7 : 1 }}>
              {loading ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
