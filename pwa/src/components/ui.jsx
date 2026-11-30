// Componentes visuales reutilizables
import { useEffect, useState, useCallback } from 'react';
import { PHASES } from '../lib/format';

export function Badge({ tone = 'muted', children }) {
  return <span className={`badge b-${tone}`}>{children}</span>;
}

export function PhaseBadge({ phase }) {
  const p = PHASES[phase] || { short: phase, color: 'var(--muted)' };
  return <span className="badge" style={{ color: p.color, background: `color-mix(in srgb, ${p.color} 15%, transparent)` }}>{p.short}</span>;
}

export function Kpi({ label, value, sub, color = 'var(--brand)' }) {
  return (
    <div className="card kpi">
      <div className="accent" style={{ background: color }} />
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-head">
          <h2>{title}</h2>
          {actions && <div className="row">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHead({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="row">{children}</div>}
    </div>
  );
}

export function Loading() {
  return <div className="empty"><span className="spin" /></div>;
}

export function ErrorBox({ error }) {
  if (!error) return null;
  return <div className="alert alert-bad">{error.message || String(error)}</div>;
}

export function Modal({ title, onClose, children, side = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className={`overlay ${side ? '' : 'modal-center'}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={side ? 'drawer' : 'modal'} role="dialog" aria-label={title}>
        <div className="card-head" style={{ marginBottom: 0 }}>
          <h2>{title}</h2>
          <button className="btn btn-sm" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Carga datos de una o varias APIs y expone { data, error, loading, reload }
export function useLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);
  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    return run()
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => setState({ data: null, error, loading: false }));
  }, [run]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

// Una peticion que puede fallar con 404 regresa null en lugar de error
export const orNull = (promise) => promise.then((r) => r.data).catch((e) => { if (e.status === 404) return null; throw e; });

// Mensaje de error debajo de un campo del formulario
export function FieldError({ msg }) {
  return msg ? <small className="field-error">{msg}</small> : null;
}

// Ventana de confirmacion propia (en lugar de window.confirm)
export function Confirm({ title, text, okText = 'Eliminar', onOk, onClose, busy }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p style={{ margin: 0 }}>{text}</p>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary btn-danger-fill" disabled={busy} onClick={onOk}>{busy ? 'Procesando…' : okText}</button>
      </div>
    </Modal>
  );
}
