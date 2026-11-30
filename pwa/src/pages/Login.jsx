// B) Formulario de Login: valida los campos, elige la base de datos (MongoDB o Supabase),
// guarda la sesion (JWT) y obtiene tambien el token de la API GraphQL.
import { useState } from 'react';
import { api } from '../api/client';
import { gqlLogin, gqlSession } from '../api/graphql';
import { ErrorBox, FieldError } from '../components/ui';
import { validateLogin } from '../lib/validators';

const REMEMBER_KEY = 'tw.remember';

export default function Login({ onLogin }) {
  const remembered = localStorage.getItem(REMEMBER_KEY);
  const [form, setForm] = useState({ email: remembered || '', password: '', dbServer: 'MongoDB' });
  const [remember, setRemember] = useState(Boolean(remembered));
  const [showPass, setShowPass] = useState(false);
  const [caps, setCaps] = useState(false);
  const [touched, setTouched] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const errors = validateLogin(form);
  const err = (k) => (touched[k] || touched.all ? errors[k] : null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ all: true });
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError(null);
    const email = form.email.trim().toLowerCase();
    try {
      const res = await api.login(email, form.password, form.dbServer);
      if (remember) localStorage.setItem(REMEMBER_KEY, email);
      else localStorage.removeItem(REMEMBER_KEY);
      // La API GraphQL tiene su propio token; si no esta encendida, la app sigue funcionando
      gqlSession.clear();
      await gqlLogin(email, form.password).catch(() => null);
      onLogin(res.data);
    } catch (ex) {
      setError(ex.status === 429 ? new Error('Demasiados intentos. Espera un minuto e intenta de nuevo.') : ex);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <form className="card login-card" onSubmit={submit} noValidate>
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
          <input type="email" value={form.email} onChange={set('email')} onBlur={() => setTouched({ ...touched, email: true })}
            autoComplete="username" placeholder="usuario@thewheel.mx" className={err('email') ? 'invalid' : ''} autoFocus={!remembered} />
          <FieldError msg={err('email')} />
        </label>
        <label className="field">Contraseña
          <div className="pass-wrap">
            <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')}
              onBlur={() => setTouched({ ...touched, password: true })}
              onKeyUp={(e) => setCaps(e.getModifierState && e.getModifierState('CapsLock'))}
              autoComplete="current-password" className={err('password') ? 'invalid' : ''} autoFocus={Boolean(remembered)} />
            <button type="button" className="btn btn-sm" onClick={() => setShowPass(!showPass)}>{showPass ? 'Ocultar' : 'Ver'}</button>
          </div>
          <FieldError msg={err('password')} />
          {caps && <small className="field-error">Bloq Mayús está activado</small>}
        </label>
        <div className="field" style={{ display: 'grid', gap: 6 }}>
          <span className="muted" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Base de datos</span>
          <div className="segmented">
            {['MongoDB', 'Supabase'].map((db) => (
              <button type="button" key={db} className={form.dbServer === db ? 'on' : ''} onClick={() => setForm({ ...form, dbServer: db })}>{db}</button>
            ))}
          </div>
        </div>
        <label className="check-line"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Recordar mi correo</label>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <small className="muted">Solo cuentas paper (Alpaca y Webull). No se opera con capital real.</small>
      </form>
    </div>
  );
}
