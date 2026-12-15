import { useState } from 'react';
import { useAuthStore } from '../store/authStore.js';
import { useI18n } from '../lib/useI18n.js';

// Sign in / create account dialog.
export default function AuthModal() {
  const modal = useAuthStore((s) => s.modal);
  const close = useAuthStore((s) => s.closeModal);
  const openModal = useAuthStore((s) => s.openModal);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const { t } = useI18n();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!modal) return null;
  const isRegister = modal === 'register';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (isRegister) await register(username.trim(), password);
      else await login(username.trim(), password);
      setPassword('');
    } catch (err) {
      setError(t.auth.errors[err.code] || t.auth.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={close}>
      <form
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="animate-scale-in w-full max-w-sm rounded-3xl bg-ink-800 p-6 shadow-card ring-1 ring-white/10"
      >
        <h2 className="mb-5 text-xl font-extrabold text-slate-100">{isRegister ? t.register : t.signIn}</h2>
        <label className="mb-3 block">
          <span className="mb-1 block text-xs font-semibold text-slate-400">{t.auth.username}</span>
          <input
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            dir="ltr"
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
          {isRegister && <span className="mt-1 block text-[11px] text-slate-500">{t.auth.usernameHint}</span>}
        </label>
        <label className="mb-4 block">
          <span className="mb-1 block text-xs font-semibold text-slate-400">{t.auth.password}</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            dir="ltr"
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
          {isRegister && <span className="mt-1 block text-[11px] text-slate-500">{t.auth.passwordHint}</span>}
        </label>
        {error && <p className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <button type="submit" disabled={busy || !username || !password} className="btn-brand w-full py-3">
          {isRegister ? t.register : t.signIn}
        </button>
        <p className="mt-4 text-center text-xs text-slate-400">
          {isRegister ? t.auth.haveAccount : t.auth.noAccount}{' '}
          <button
            type="button"
            onClick={() => {
              setError(null);
              openModal(isRegister ? 'login' : 'register');
            }}
            className="font-bold text-indigo-300 hover:text-indigo-200"
          >
            {isRegister ? t.signIn : t.register}
          </button>
        </p>
      </form>
    </div>
  );
}
