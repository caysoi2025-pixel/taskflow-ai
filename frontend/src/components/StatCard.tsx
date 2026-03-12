'use client';
import React from 'react';

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  color: string;    // CSS var value e.g. 'var(--blue)'
  bgColor: string;  // CSS var value e.g. 'var(--blue-bg)'
}

export default function StatCard({ label, value, icon, color, bgColor }: StatCardProps) {
  return (
    <div
      className="rounded-[18px] p-4 relative overflow-hidden transition-transform hover:-translate-y-1 cursor-default"
      style={{ background:'var(--surface)', border:'1px solid var(--border)' }}
    >
      <div className="absolute inset-0 opacity-[.07] pointer-events-none"
           style={{ background:`linear-gradient(135deg, ${color} 0%, transparent 60%)` }} />
      <div className="text-[.72rem] font-medium uppercase tracking-[.05em] mb-2" style={{ color:'var(--txt2)' }}>
        {label}
      </div>
      <div className="text-[2rem] font-black leading-none" style={{ color }}>{value}</div>
      <span className="text-[1.4rem] absolute right-4 top-4 opacity-45">{icon}</span>
    </div>
  );
}
