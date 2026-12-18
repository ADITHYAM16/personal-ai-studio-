import { useState } from 'react';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../../context/AppContext.jsx';
import { isSupabaseConfigured, supabase } from '../../services/supabaseClient.js';
import LoadingState from './LoadingState.jsx';

export default function AuthGate({ children }) {
  const { authUser, authLoading } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (authLoading) {
    return <div className="card"><LoadingState text="Checking session…" /></div>;
  }

  if (authUser) {
    return children;
  }

  const handleAuth = async (mode) => {
    if (!supabase || !email.trim() || !password) return;
    setBusy(true);
    try {
      const fn = mode === 'signup'
        ? supabase.auth.signUp({ email: email.trim(), password })
        : supabase.auth.signInWithPassword({ email: email.trim(), password });
      const { error } = await fn;
      if (error) throw error;
      toast.success(mode === 'signup' ? 'Account created! Check email if confirmation is enabled.' : 'Signed in');
    } catch (e) {
      toast.error(e.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="card space-y-4 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-soft p-2.5 text-primary"><Lock size={20} /></div>
          <div>
            <h2 className="text-lg">Sign in to Personal AI Studio</h2>
            <p className="text-sm text-muted">Your projects, documents, and AI history are stored securely in Supabase.</p>
          </div>
        </div>
        <div className="space-y-3">
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-heading">Email</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-heading">Password</span>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </label>
        </div>
        <div className="flex gap-2 pt-1">
          <button className="btn-primary flex-1" disabled={busy || !isSupabaseConfigured || !email || !password} onClick={() => handleAuth('signin')}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <button className="btn-ghost" disabled={busy || !isSupabaseConfigured || !email || !password} onClick={() => handleAuth('signup')}>
            Create account
          </button>
        </div>
      </div>
    </div>
  );
}
