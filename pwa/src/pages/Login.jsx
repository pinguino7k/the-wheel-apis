import { useState } from 'react';
import { api } from '../api/client';
import { ErrorBox } from '../components/ui';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('mariajose@thewheel.mx');
  const [password, setPassword] = useState('');
  const [dbServer, setDbServer] = useState('MongoDB');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.login(email, password, dbServer);
      onLogin(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <form className="card login-card" onSubmit={submit}>
        <div className="brand">
          <img src="/favicon.svg" alt="" />
          <div><b>The Wheel</b><small className="muted">Cash-Secured Put → Asignación → Covered Call</small></div>
        </div>
        <div>
          <h1>Iniciar sesión</h1>
          <p className="muted" style={{ margin: '6px 0 0' }}>Elige la base de datos con la que operarán todas las APIs.</p>
        </div>
        <ErrorBox error={error} />
        <label className="field">Correo
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label className="field">Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <div className="field" style={{ display: 'grid', gap: 6 }}>
          <span className="muted" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Base de datos</span>
          <div className="segmented">
            {['MongoDB', 'Supabase'].map((db) => (
              <button type="button" key={db} className={dbServer === db ? 'on' : ''} onClick={() => setDbServer(db)}>{db}</button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <small className="muted">Solo cuentas paper (Alpaca y Webull). No se opera con capital real.</small>
      </form>
    </div>
  );
}
