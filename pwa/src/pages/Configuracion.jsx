import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Card, PageHead, Loading, ErrorBox, Badge, useLoad } from '../components/ui';

const FIELDS = [
  ['option_rules', 'target_delta_put', 'Delta objetivo PUT', 0.01],
  ['option_rules', 'target_delta_call', 'Delta objetivo CALL', 0.01],
  ['option_rules', 'dte_min', 'Días al vencimiento (mín.)', 1],
  ['option_rules', 'dte_max', 'Días al vencimiento (máx.)', 1],
  ['filters', 'rsi_max_entry', 'RSI máximo para vender PUT', 1],
  ['filters', 'vix_max', 'VIX máximo', 1],
  ['filters', 'pe_max', 'P/E máximo', 1],
  ['filters', 'earnings_block_days', 'Días de bloqueo por earnings', 1],
  ['risk', 'max_capital_per_cycle', 'Capital máximo por ciclo (USD)', 100]
];

export default function Configuracion() {
  const { data, error, loading, reload } = useLoad(() => api.configs().then((r) => r.data));
  const [scope, setScope] = useState(null);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (data && data.length && !scope) setScope((data.find((c) => c.scope === 'GLOBAL') || data[0]).scope);
  }, [data, scope]);
  useEffect(() => {
    const c = data && data.find((x) => x.scope === scope);
    if (c) setForm({ option_rules: { ...c.option_rules }, filters: { ...c.filters }, risk: { ...(c.risk || {}) } });
  }, [data, scope]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const current = data.find((c) => c.scope === scope);

  const save = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.updateConfig(scope, form);
      setMsg({ ok: true, text: 'Configuración guardada (la caché de ms-configuracion se limpió)' });
      reload();
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  return (
    <>
      <PageHead title="Configuración" subtitle="Reglas de la estrategia por acción o globales (ms-configuracion, con caché de 60 s)." />
      <div className="grid g-main">
        <Card title="Reglas" actions={
          <select value={scope || ''} onChange={(e) => setScope(e.target.value)} style={{ width: 160 }}>
            {data.map((c) => <option key={c.scope} value={c.scope}>{c.scope}</option>)}
          </select>
        }>
          {msg && <div className={`alert ${msg.ok ? 'alert-ok' : 'alert-bad'}`}>{msg.text}</div>}
          {!form ? <div className="empty">Sin configuraciones</div> : (
            <form className="form-grid" onSubmit={save}>
              {FIELDS.map(([group, key, label, step]) => (
                <label key={key} className="field">{label}
                  <input type="number" step={step} value={form[group][key] ?? ''} onChange={(e) => setForm({ ...form, [group]: { ...form[group], [key]: e.target.value === '' ? undefined : Number(e.target.value) } })} />
                </label>
              ))}
              <div className="full row" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary">Guardar cambios</button></div>
            </form>
          )}
        </Card>
        <Card title="Brokers y universo">
          {current && (
            <>
              <h3 style={{ marginBottom: 8 }}>Universo de acciones</h3>
              <div className="row" style={{ marginBottom: 16 }}>{(current.universe || []).map((s) => <Badge key={s} tone="info">{s}</Badge>)}{!(current.universe || []).length && <small className="muted">Sin universo definido</small>}</div>
              <h3 style={{ marginBottom: 8 }}>Cuentas paper</h3>
              <table><tbody>
                {(current.brokers || []).map((b) => (
                  <tr key={b.name}><td><b>{b.name}</b></td><td><Badge tone="ok">{b.mode}</Badge></td><td className="muted">{b.account_ref}</td></tr>
                ))}
                {!(current.brokers || []).length && <tr><td className="empty">Sin brokers</td></tr>}
              </tbody></table>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
