'use client';
import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))', boxShadow:'0 0 16px var(--glow)' }}
               className="w-10 h-10 rounded-[12px] flex items-center justify-center flex-shrink-0">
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
          <h1 className="text-2xl font-bold mb-1" style={{ color:'var(--txt)' }}>Welcome back</h1>
          <p className="text-sm mb-6" style={{ color:'var(--txt2)' }}>Sign in to your TaskFlow account</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ background:'var(--red-bg)', color:'var(--red)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)' }}
                onFocus={e => { e.target.style.borderColor='var(--acc)'; e.target.style.boxShadow='0 0 0 3px var(--glow2)'; }}
                onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color:'var(--txt2)' }}>Password</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)} required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--txt)' }}
                onFocus={e => { e.target.style.borderColor='var(--acc)'; e.target.style.boxShadow='0 0 0 3px var(--glow2)'; }}
                onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }}
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all mt-2"
              style={{ background:'linear-gradient(135deg,var(--acc),var(--acc2))', boxShadow:'0 0 18px var(--glow)', opacity: loading ? .7 : 1 }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color:'var(--txt2)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold hover:underline" style={{ color:'var(--acc2)' }}>
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
