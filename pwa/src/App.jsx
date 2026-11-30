// PWA de The Wheel: navegacion, sesion y estado sin conexion
import { useEffect, useState } from 'react';
import { session, setUnauthorizedHandler } from './api/client';
import Login from './pages/Login';
import Tablero from './pages/Tablero';
import Ciclos from './pages/Ciclos';
import Validar from './pages/Validar';
import Mercado from './pages/Mercado';
import Configuracion from './pages/Configuracion';
import Sistema from './pages/Sistema';
import Usuarios from './pages/Usuarios';
import ConfigGraphQL from './pages/ConfigGraphQL';
import { gqlSession } from './api/graphql';

const PAGES = [
  { id: 'tablero', label: 'Tablero', ico: '◎', el: Tablero },
  { id: 'ciclos', label: 'Ciclos', ico: '⟳', el: Ciclos },
  { id: 'validar', label: 'Validar operación', ico: '✓', el: Validar },
  { id: 'mercado', label: 'Mercado', ico: '↗', el: Mercado },
  { id: 'configuracion', label: 'Configuración', ico: '⚙', el: Configuracion },
  { id: 'config-graphql', label: 'Configuración (GraphQL)', ico: '◇', el: ConfigGraphQL },
  { id: 'usuarios', label: 'Usuarios', ico: '☺', el: Usuarios },
  { id: 'sistema', label: 'Microservicios', ico: '▦', el: Sistema }
];

const pageFromHash = () => {
  const id = window.location.hash.replace('#/', '');
  return PAGES.some((p) => p.id === id) ? id : 'tablero';
};

export default function App() {
  const [auth, setAuth] = useState(session.get());
  const [page, setPage] = useState(pageFromHash());
  const [menu, setMenu] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [theme, setTheme] = useState(localStorage.getItem('tw.theme') || 'dark');

  useEffect(() => {
    setUnauthorizedHandler(() => { session.clear(); gqlSession.clear(); setAuth(null); });
    const onHash = () => setPage(pageFromHash());
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('tw.theme', theme);
  }, [theme]);

  if (!auth) return <Login onLogin={(s) => { session.set(s); setAuth(s); }} />;

  const go = (id) => { window.location.hash = `#/${id}`; setMenu(false); };
  const logout = () => { session.clear(); gqlSession.clear(); setAuth(null); };
  const Current = PAGES.find((p) => p.id === page).el;

  return (
    <div className="app">
      <div className="mobile-bar">
        <button className="btn btn-sm" onClick={() => setMenu(!menu)} aria-label="Menú">☰</button>
        <b>The Wheel</b>
        <span className={`badge ${auth.user.dbServer === 'MongoDB' ? 'b-ok' : 'b-info'}`}>{auth.user.dbServer}</span>
      </div>
      <aside className={`sidebar ${menu ? 'open' : ''}`}>
        <div className="brand">
          <img src="/favicon.svg" alt="" />
          <div><b>The Wheel</b><small className="muted">Opciones · modo paper</small></div>
        </div>
        {PAGES.map((p) => (
          <button key={p.id} className={`nav-item ${page === p.id ? 'active' : ''}`} onClick={() => go(p.id)}>
            <span className="ico">{p.ico}</span>{p.label}
          </button>
        ))}
        <div className="spacer" />
        <div className="user-box">
          <div>
            <b>{auth.user.nombre}</b>
            <div className="muted" style={{ fontSize: '0.8rem' }}>{auth.user.rol} · <span className={`badge ${auth.user.dbServer === 'MongoDB' ? 'b-ok' : 'b-info'}`}>{auth.user.dbServer}</span></div>
          </div>
          <div className="row">
            <button className="btn btn-sm" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀ Claro' : '☾ Oscuro'}</button>
            <button className="btn btn-sm btn-danger" onClick={logout}>Salir</button>
          </div>
        </div>
      </aside>
      <main className="main">
        <Current go={go} user={auth.user} />
      </main>
      {!online && <div className="offline">Sin conexión: mostrando los últimos datos guardados</div>}
    </div>
  );
}
