'use client';
import { TaskFilter } from '@/lib/types';
import { useTasks } from '@/context/TaskContext';

const filters: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: '📋 Todo' },
  { value: 'doing', label: '⚡ Doing' },
  { value: 'done', label: '✅ Done' },
];

export default function FilterPills() {
  const { filter, setFilter } = useTasks();

  return (
    <div className="flex gap-1.5 mb-4 flex-wrap">
      {filters.map(f => (
        <button
          key={f.value}
          onClick={() => setFilter(f.value)}
          className="px-3.5 py-1.5 rounded-full text-[.75rem] font-semibold transition-all"
          style={filter === f.value
            ? { background:'var(--acc)', border:'1px solid var(--acc)', color:'#fff', boxShadow:'0 0 10px var(--glow)' }
            : { background:'transparent', border:'1px solid var(--border)', color:'var(--txt2)' }}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
