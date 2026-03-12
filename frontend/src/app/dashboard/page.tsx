'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { TaskProvider, useTasks } from '@/context/TaskContext';
import Header from '@/components/Header';
import StatCard from '@/components/StatCard';
import ProgressRing from '@/components/ProgressRing';
import AddTaskBar from '@/components/AddTaskBar';
import FilterPills from '@/components/FilterPills';
import TaskItem from '@/components/TaskItem';
import Toast, { ToastMessage } from '@/components/Toast';

// ─── Inner dashboard (needs TaskProvider) ────────────────────
function DashboardContent() {
  const { fetchTasks, fetchStats, filteredTasks, stats, loading } = useTasks();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar'>('dashboard');

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [fetchTasks, fetchStats]);

  const addToast = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, text, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 px-6 py-7 max-w-[920px] mx-auto w-full">

        {/* ── Dashboard Tab ─────────────────────────────── */}
        {activeTab === 'dashboard' && (
          <div className="animate-fadein">
            {/* Page top */}
            <div className="flex items-start justify-between mb-6 gap-5">
              <div>
                <h1 className="text-[1.95rem] font-black leading-tight tracking-tight">
                  My{' '}
                  <span style={{
                    background: 'linear-gradient(135deg,var(--acc),var(--acc3))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}>
                    Tasks
                  </span>
                </h1>
                <p className="text-[.82rem] font-medium mt-1" style={{ color: 'var(--txt2)' }}>
                  {today}
                </p>

                {/* Progress bar */}
                <div className="mt-4 flex items-center gap-3.5">
                  <ProgressRing percentage={pct} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-[.72rem] font-medium mb-2" style={{ color: 'var(--txt2)' }}>
                      <span>Overall progress</span>
                      <span>{stats.done}/{stats.total} done</span>
                    </div>
                    <div className="h-[5px] rounded-full overflow-hidden" style={{ background: 'var(--surface3)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: 'linear-gradient(90deg, var(--acc), var(--green))',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <StatCard label="Total"     value={stats.total} icon="📋" color="var(--blue)"   bgColor="var(--blue-bg)" />
              <StatCard label="Done"      value={stats.done}  icon="✅" color="var(--green)"  bgColor="var(--green-bg)" />
              <StatCard label="In&nbsp;Progress" value={stats.doing} icon="⚡" color="var(--yellow)" bgColor="var(--yellow-bg)" />
              <StatCard label="Todo"      value={stats.todo}  icon="🗂" color="var(--txt2)"   bgColor="transparent" />
            </div>

            {/* Add task */}
            <AddTaskBar onToast={addToast} />

            {/* Filters */}
            <FilterPills />

            {/* Task list */}
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
                     style={{ borderColor: 'var(--acc)', borderTopColor: 'transparent' }} />
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="text-center py-16" style={{ color: 'var(--txt2)' }}>
                <div className="text-[3.5rem] mb-4 opacity-35 animate-float">🗂</div>
                <h3 className="font-semibold text-[1rem] mb-2" style={{ color: 'var(--txt)' }}>No tasks here</h3>
                <p className="text-[.83rem]">Add a task above to get started!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredTasks.map(task => (
                  <TaskItem key={task.id} task={task} onToast={addToast} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Calendar Tab ──────────────────────────────── */}
        {activeTab === 'calendar' && (
          <div className="animate-fadein">
            <CalendarView />
          </div>
        )}
      </main>

      <Toast messages={toasts} onRemove={removeToast} />
    </div>
  );
}

// ─── Minimal Calendar view ────────────────────────────────────
function CalendarView() {
  const { tasks } = useTasks();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed

  const monthName = new Date(year, month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Map iso-date → tasks
  const taskMap: Record<string, number> = {};
  tasks.forEach(t => {
    if (!t.due_date) return;
    const key = t.due_date.split('T')[0];
    taskMap[key] = (taskMap[key] || 0) + 1;
  });

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const tasksDue = tasks.filter(t => t.due_date && !t.due_date.startsWith('1970'));

  return (
    <div>
      {/* Month summary */}
      <div className="flex gap-3 mb-5">
        {[
          { label: 'Total Tasks', icon: '📋', value: tasks.length },
          { label: 'With Due Date', icon: '🗓', value: tasksDue.length },
          { label: 'Completed', icon: '✅', value: tasks.filter(t => t.status === 'done').length },
        ].map(c => (
          <div key={c.label} className="flex-1 flex items-center gap-2.5 rounded-2xl px-4 py-3"
               style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <span className="text-xl">{c.icon}</span>
            <div>
              <div className="text-[.7rem] font-medium" style={{ color: 'var(--txt2)' }}>{c.label}</div>
              <div className="font-black text-[1.1rem]" style={{ color: 'var(--txt)' }}>{c.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="rounded-[22px] overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4"
             style={{ borderBottom: '1px solid var(--border)' }}>
          <button onClick={prevMonth} className="px-3 py-1 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                  style={{ background: 'var(--surface2)', color: 'var(--txt2)' }}>◀</button>
          <span className="font-bold text-[.95rem]" style={{ color: 'var(--txt)' }}>{monthName}</span>
          <button onClick={nextMonth} className="px-3 py-1 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                  style={{ background: 'var(--surface2)', color: 'var(--txt2)' }}>▶</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 px-4 pt-3 pb-1">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} className="text-center text-[.68rem] font-semibold uppercase tracking-wider py-1"
                 style={{ color: 'var(--txt3)' }}>{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-0.5 px-4 pb-4">
          {cells.map((day, i) => {
            if (!day) return <div key={`e-${i}`} />;
            const iso = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const count = taskMap[iso] || 0;
            const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
            return (
              <div key={iso}
                   className="rounded-xl p-1.5 text-center transition-all hover:-translate-y-px"
                   style={{
                     background: isToday ? 'linear-gradient(135deg,var(--acc),var(--acc2))' : count ? 'var(--surface2)' : 'transparent',
                     border: isToday ? 'none' : count ? '1px solid var(--border)' : '1px solid transparent',
                     minHeight: 48,
                   }}>
                <div className="text-[.78rem] font-semibold" style={{ color: isToday ? '#fff' : 'var(--txt)' }}>{day}</div>
                {count > 0 && (
                  <div className="mt-1 mx-auto w-5 h-5 rounded-full flex items-center justify-center text-[.6rem] font-bold"
                       style={{
                         background: isToday ? 'rgba(255,255,255,.3)' : 'var(--acc)',
                         color: '#fff',
                       }}>
                    {count}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Page root (auth guard + providers) ──────────────────────
export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
             style={{ borderColor: 'var(--acc)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return (
    <TaskProvider>
      <DashboardContent />
    </TaskProvider>
  );
}
