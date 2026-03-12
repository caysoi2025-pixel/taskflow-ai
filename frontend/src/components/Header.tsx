'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

type Tab = 'dashboard' | 'calendar';

interface HeaderProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push('/login');
  }

  const today = new Date().toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });

  return (
    <header style={{ background:'rgba(7,10,20,.8)', borderBottom:'1px solid var(--border)', backdropFilter:'blur(20px)' }}
            className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))', boxShadow:'0 0 16px var(--glow)' }}
             className="w-8 h-8 rounded-[10px] flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
            <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
          </svg>
        </div>
        <span className="font-extrabold text-[1.15rem]" style={{ background:'linear-gradient(135deg,var(--acc),var(--acc3))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
          TaskFlow
        </span>
      </div>

      {/* Tabs */}
      <div style={{ background:'var(--surface2)', border:'1px solid var(--border)' }}
           className="flex gap-0.5 rounded-[14px] p-1">
        {(['dashboard','calendar'] as Tab[]).map(tab => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className="px-5 py-2 rounded-[10px] text-[.85rem] font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap capitalize"
            style={activeTab === tab
              ? { background:'linear-gradient(135deg,var(--acc),var(--acc2))', color:'#fff', boxShadow:'0 0 18px var(--glow)' }
              : { color:'var(--txt2)', background:'transparent' }}
          >
            {tab === 'dashboard' ? '⚡' : '📅'} {tab === 'dashboard' ? 'Tasks' : 'Calendar'}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-[.78rem] font-medium px-3 py-1.5 rounded-[10px] hidden sm:block"
              style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt2)' }}>
          {today}
        </span>

        {/* User avatar */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-[10px]"
             style={{ background:'var(--surface2)', border:'1px solid var(--border)' }}>
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
               style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))' }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <span className="text-[.8rem] font-medium hidden sm:block" style={{ color:'var(--txt)' }}>
            {user?.name}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-[10px] text-[.78rem] font-semibold transition-all hover:scale-105"
          style={{ background:'var(--red-bg)', color:'var(--red)', border:'1px solid transparent' }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
