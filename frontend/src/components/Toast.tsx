'use client';
import { useEffect, useState } from 'react';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error';
}

interface ToastProps {
  messages: ToastMessage[];
  onRemove: (id: number) => void;
}

export default function Toast({ messages, onRemove }: ToastProps) {
  return (
    <div className="fixed bottom-6 right-6 z-[999] flex flex-col gap-2">
      {messages.map(m => (
        <ToastItem key={m.id} message={m} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItem({ message, onRemove }: { message: ToastMessage; onRemove: (id: number) => void }) {
  const [out, setOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setOut(true), 3000);
    const t2 = setTimeout(() => onRemove(message.id), 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [message.id, onRemove]);

  const icon = message.type === 'success' ? '✅' : '❌';
  const borderColor = message.type === 'success' ? 'var(--green)' : 'var(--red)';

  return (
    <div
      className={out ? 'animate-slideOut' : 'animate-slideIn'}
      style={{
        background:'var(--surface2)',
        border:`1px solid ${borderColor}`,
        borderRadius:13,
        padding:'12px 18px',
        fontSize:'.83rem',
        fontWeight:600,
        color:'var(--txt)',
        boxShadow:'0 8px 32px rgba(0,0,0,.5)',
        display:'flex',
        alignItems:'center',
        gap:10,
      }}
    >
      <span>{icon}</span>
      {message.text}
    </div>
  );
}
