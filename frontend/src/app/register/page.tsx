'use client';
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'var(--acc)';
    e.target.style.boxShadow = '0 0 0 3px var(--glow2)';
  };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = 'var(--border)';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))', boxShadow:'0 0 16px var(--glow)' }}
               className="w-10 h-10 rounded-[12px] flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
          </div>
          <span className="font-black text-xl" style={{ background:'linear-gradient(135deg,var(--acc),var(--acc3))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            TaskFlow
          </span>
        </div>

        <div style={{ background:'var(--surface)', border:'1px solid var(--border2)' }}
             className="rounded-[22px] p-8 shadow-2xl animate-fadein">
          <h1 className="text-2xl font-bold mb-1" style={{ color:'var(--txt)' }}>Create account</h1>
          <p className="text-sm mb-6" style={{ color:'var(--txt2)' }}>Get started with TaskFlow today</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ background:'var(--red-bg)', color:'var(--red)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Full Name</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)} required
                placeholder="John Doe"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)' }}
                onFocus={inputFocus} onBlur={inputBlur}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)' }}
                onFocus={inputFocus} onBlur={inputBlur}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Password <span style={{color:'var(--txt3)'}}>min 6 chars</span></label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)' }}
                onFocus={inputFocus} onBlur={inputBlur}
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all mt-2"
              style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))', boxShadow:'0 0 18px var(--glow)', opacity: loading ? .7 : 1 }}
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color:'var(--txt2)' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-semibold hover:underline" style={{ color:'var(--acc2)' }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
