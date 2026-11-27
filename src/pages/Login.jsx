import { useState } from 'react';
import { Sync } from '../lib/store.js';
import { supabaseConfigured } from '../lib/supabase.js';

export default function Login({ onAuth, onLocalOnly }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    const result = mode === 'signin'
      ? await Sync.signIn(email, password)
      : await Sync.signUp(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else if (mode === 'signup' && result.needsConfirm) {
      setSuccess('Check your email for a confirmation link, then sign in.');
      setMode('signin');
    } else if (result.user) {
      Sync.setUser(result.user);
      await Sync.syncAll();
      onAuth(result.user);
    }
  };

  const handleReset = async () => {
    if (!email) { setError('Enter your email above first.'); return; }
    setError(''); setSuccess(''); setLoading(true);
    const r = await Sync.resetPassword(email);
    setLoading(false);
    if (r.error) setError(r.error);
    else setSuccess('Password reset link sent — check your email.');
  };

  return (
    <div style={loginWrap}>
      <div style={loginCard} className="ticked">
        <Logo />

        <div style={{ marginBottom: 28 }}>
          <div style={loginTitle}>{mode === 'signin' ? 'Welcome back' : 'Create account'}</div>
          <div style={loginSub}>
            {mode === 'signin' ? 'Sign in to access your trades and journal across all devices.' : 'Start tracking your ICT trades — synced everywhere.'}
          </div>
        </div>

        {!supabaseConfigured && (
          <div style={{ ...errorMsg, marginBottom: 16 }}>
            Supabase isn't configured for this build. Cross-device sync is disabled.
          </div>
        )}

        <div style={tabRow}>
          <button style={{ ...tabBtn, ...(mode === 'signin' ? tabActive : {}) }} onClick={() => { setMode('signin'); setError(''); setSuccess(''); }}>Sign in</button>
          <button style={{ ...tabBtn, ...(mode === 'signup' ? tabActive : {}) }} onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}>Sign up</button>
        </div>

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={fieldWrap}>
            <label style={fieldLabel}>Email</label>
            <input style={fieldInput} type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required autoFocus
              autoComplete="email" />
          </div>
          <div style={fieldWrap}>
            <label style={fieldLabel}>Password</label>
            <input style={fieldInput} type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)} required
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={6} />
          </div>

          {error   && <div style={errorMsg}>{error}</div>}
          {success && <div style={successMsg}>{success}</div>}

          <button type="submit" style={{ ...btnPrimary, marginTop: 4 }} disabled={loading || !supabaseConfigured}>
            {loading ? (mode === 'signin' ? 'Signing in…' : 'Creating account…') : (mode === 'signin' ? 'Sign in' : 'Create account')}
          </button>

          {mode === 'signin' && supabaseConfigured && (
            <button type="button" style={skipBtn} onClick={handleReset} disabled={loading}>
              Forgot password?
            </button>
          )}
        </form>

        <div style={{ marginTop: 22, paddingTop: 16, borderTop: 'var(--hair) solid var(--border2)' }}>
          <button style={skipBtn} onClick={onLocalOnly}>
            Continue without login (local only — this device)
          </button>
        </div>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div style={{ marginBottom: 36, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <div style={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--text)' }}>
        Trading Lab
      </div>
      <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.14em', fontFamily: 'var(--mono)', textTransform: 'uppercase' }}>
        ICT · MNQ / MES
      </div>
    </div>
  );
}

const loginWrap = {
  height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'var(--bg)', padding: 20,
};
const loginCard = {
  width: '100%', maxWidth: 380, background: 'var(--surface)', border: 'var(--hair) solid var(--border2)',
  borderRadius: 'var(--radius)', padding: '36px 32px 28px', position: 'relative',
};
const loginTitle = { fontSize: 22, fontWeight: 500, letterSpacing: '-0.025em', color: 'var(--text)', marginBottom: 6 };
const loginSub   = { fontSize: 13, color: 'var(--text3)', lineHeight: 1.6 };
const tabRow = {
  display: 'flex', borderBottom: 'var(--hair) solid var(--border2)', marginBottom: 22, gap: 20,
};
const tabBtn = {
  padding: '8px 0', fontSize: 13, fontWeight: 400, cursor: 'pointer',
  border: 'none', background: 'none', color: 'var(--text3)',
  borderBottom: '1px solid transparent', marginBottom: -1,
  fontFamily: 'var(--font)', transition: 'color 0.15s, border-color 0.15s',
};
const tabActive = { color: 'var(--text)', borderBottomColor: 'var(--text)' };
const fieldWrap  = { display: 'flex', flexDirection: 'column', gap: 6 };
const fieldLabel = { fontSize: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--text3)', fontFamily: 'var(--mono)' };
const fieldInput = {
  background: 'transparent', border: 'var(--hair) solid var(--border2)', borderRadius: 'var(--radius-sm)',
  color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, padding: '10px 12px',
  outline: 'none', width: '100%', boxSizing: 'border-box',
};
const btnPrimary = {
  width: '100%', padding: '10px 0',
  background: 'var(--text)',
  color: 'var(--bg)',
  border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 500, cursor: 'pointer',
  fontFamily: 'var(--font)', letterSpacing: '0', transition: 'opacity 0.15s',
};
const skipBtn = {
  width: '100%', background: 'none', border: 'none', color: 'var(--text3)',
  fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'center',
  padding: '6px 0',
};
const errorMsg   = { fontSize: 12, color: 'var(--bear)', border: 'var(--hair) solid rgba(239,68,68,0.35)', borderRadius: 'var(--radius-sm)', padding: '8px 12px' };
const successMsg = { fontSize: 12, color: 'var(--bull)', border: 'var(--hair) solid rgba(34,197,94,0.35)',  borderRadius: 'var(--radius-sm)', padding: '8px 12px' };
