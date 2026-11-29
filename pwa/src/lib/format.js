// Formatos para mostrar datos en espanol (Mexico)
const usd = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'USD' });
const num = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const fmtUsd = (v) => (v === undefined || v === null ? '—' : usd.format(v));
export const fmtNum = (v) => (v === undefined || v === null ? '—' : num.format(v));
export const fmtDate = (v) => (v ? date.format(new Date(v)) : '—');
export const fmtDateTime = (v) => (v ? dateTime.format(new Date(v)) : '—');
export const fmtPct = (v) => (v === undefined || v === null ? '—' : `${num.format(v)}%`);

export const PHASES = {
  CSP: { label: 'Cash-Secured Put', short: 'CSP', step: 1, color: 'var(--c-csp)' },
  ASSIGNED: { label: 'Asignación', short: 'Asignado', step: 2, color: 'var(--c-asg)' },
  CC: { label: 'Covered Call', short: 'CC', step: 3, color: 'var(--c-cc)' },
  CLOSED: { label: 'Called away / cierre', short: 'Cerrado', step: 4, color: 'var(--c-closed)' }
};

export const NEXT_PHASE = { CSP: ['ASSIGNED', 'CLOSED'], ASSIGNED: ['CC', 'CLOSED'], CC: ['CLOSED'], CLOSED: [] };
