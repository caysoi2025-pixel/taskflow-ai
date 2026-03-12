'use client';
import { useState, KeyboardEvent } from 'react';
import { useTasks } from '@/context/TaskContext';

interface AddTaskBarProps {
  onToast: (msg: string, type?: 'success'|'error') => void;
}

export default function AddTaskBar({ onToast }: AddTaskBarProps) {
  const { createTask } = useTasks();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'high'|'medium'|'low'|'none'>('medium');
  const [loading, setLoading] = useState(false);

  async function handleAdd() {
    if (!title.trim() || loading) return;
    setLoading(true);
    try {
      await createTask({ title: title.trim(), priority });
      setTitle('');
      onToast('Task created!', 'success');
    } catch {
      onToast('Failed to create task', 'error');
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleAdd();
  }

  return (
    <div className="mb-5">
      <div className="flex gap-2 rounded-[18px] p-1.5 pl-4 transition-all"
           style={{ background:'var(--surface)', border:'1px solid var(--border)' }}
           onFocusCapture={e => { (e.currentTarget as HTMLElement).style.borderColor='var(--acc)'; (e.currentTarget as HTMLElement).style.boxShadow='0 0 0 3px var(--glow2)'; }}
           onBlurCapture={e => { (e.currentTarget as HTMLElement).style.borderColor='var(--border)'; (e.currentTarget as HTMLElement).style.boxShadow='none'; }}>
        <input
          type="text" value={title} onChange={e => setTitle(e.target.value)} onKeyDown={handleKey}
          placeholder="Add a new task… press Enter or click Add"
          className="flex-1 bg-transparent text-[.9rem] outline-none min-w-0"
          style={{ color:'var(--txt)' }}
        />
        <div className="flex items-center gap-1.5">
          <select
            value={priority} onChange={e => setPriority(e.target.value as typeof priority)}
            className="rounded-lg px-2 py-1.5 text-[.78rem] font-semibold outline-none cursor-pointer"
            style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt2)' }}
          >
            <option value="none">No priority</option>
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <button
            onClick={handleAdd} disabled={!title.trim() || loading}
            className="px-4 py-2 rounded-[12px] text-[.85rem] font-bold text-white transition-all hover:-translate-y-px active:translate-y-0"
            style={{
              background:'linear-gradient(135deg,var(--acc),var(--acc2))',
              boxShadow:'0 0 14px var(--glow)',
              opacity: !title.trim() || loading ? .5 : 1,
            }}
          >
            {loading ? '…' : '+ Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
