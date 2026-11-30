import { useState } from 'react';
import { api } from '../api/client';
import { Card, PageHead, Loading, ErrorBox, PhaseBadge, Badge, Modal, Confirm, useLoad } from '../components/ui';
import { fmtUsd, fmtDate, fmtDateTime, PHASES, NEXT_PHASE } from '../lib/format';

const PAGE_SIZE = 10;

function NuevoCiclo({ onClose, onSaved }) {
  const [form, setForm] = useState({ symbol: '', broker: 'ALPACA', strike: '', expiration: '', premium: '', delta: '-0.30' });
  const [error, setError] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const collateral = Number(form.strike || 0) * 100;

  const save = async (e) => {
    e.preventDefault();
    setError(null);
    const symbol = form.symbol.trim().toUpperCase();
    const exp = form.expiration.replaceAll('-', '').substring(2);
    const strike8 = String(Math.round(Number(form.strike) * 1000)).padStart(8, '0');
    try {
      await api.createWheel({
        symbol,
        broker: { name: form.broker, mode: 'PAPER' },
        capital: { collateral, cash_reserved: collateral },
        contracts: [{ type: 'PUT', occ_symbol: `${symbol}${exp}P${strike8}`, strike: Number(form.strike), expiration: form.expiration, quantity: 1, premium: { per_share: Number(form.premium) }, greeks: { delta: Number(form.delta) } }],
        note: `Venta de PUT ${symbol} strike ${form.strike}`
      });
      onSaved();
    } catch (err) { setError(err); }
  };

  return (
    <Modal title="Abrir ciclo (Fase 1: Cash-Secured Put)" onClose={onClose}>
      <ErrorBox error={error} />
      <form className="form-grid" onSubmit={save}>
        <label className="field">Acción<input value={form.symbol} onChange={set('symbol')} placeholder="KO" required maxLength={10} /></label>
        <label className="field">Broker (paper)
          <select value={form.broker} onChange={set('broker')}><option>ALPACA</option><option>WEBULL</option></select>
        </label>
        <label className="field">Strike de la PUT<input type="number" step="0.5" min="0" value={form.strike} onChange={set('strike')} required /></label>
        <label className="field">Vencimiento<input type="date" value={form.expiration} onChange={set('expiration')} required /></label>
        <label className="field">Prima por acción<input type="number" step="0.01" min="0" value={form.premium} onChange={set('premium')} required /></label>
        <label className="field">Delta<input type="number" step="0.01" value={form.delta} onChange={set('delta')} /></label>
        <div className="full card" style={{ padding: 12, boxShadow: 'none' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted">Colateral a reservar (strike × 100)</span><b>{fmtUsd(collateral)}</b>
          </div>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <span className="muted">Prima total a cobrar</span><b>{fmtUsd(Number(form.premium || 0) * 100)}</b>
          </div>
        </div>
        <div className="full row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Abrir ciclo</button>
        </div>
      </form>
    </Modal>
  );
}

function Detalle({ id, onClose, onChanged, onDeleted }) {
  const [confirm, setConfirm] = useState(false);
  const { data, error, loading, reload } = useLoad(() => api.wheel(id).then((r) => r.data), [id]);
  const [msg, setMsg] = useState(null);
  const [cc, setCc] = useState({ strike: '', expiration: '', premium: '' });

  const advance = async (phase) => {
    setMsg(null);
    try {
      const body = { phase };
      if (phase === 'ASSIGNED') {
        const put = (data.contracts || []).find((c) => c.type === 'PUT');
        const prima = data.metrics ? data.metrics.total_premium / 100 : 0;
        body.position = { shares: 100, assignment_price: put ? put.strike : null, cost_basis: put ? Math.round((put.strike - prima) * 100) / 100 : null };
      }
      await api.updateWheel(id, body);
      setMsg({ ok: true, text: `Fase cambiada a ${PHASES[phase].label}` });
      reload(); onChanged();
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  // Baja del ciclo: DELETE /active-wheels/:wheelId (borrado logico)
  const remove = async () => {
    try {
      await api.deleteWheel(id);
      setConfirm(false);
      onDeleted(`Ciclo ${id} eliminado (borrado lógico)`);
    } catch (err) { setConfirm(false); setMsg({ ok: false, text: err.message }); }
  };

  const sellCall = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const exp = cc.expiration.replaceAll('-', '').substring(2);
      const strike8 = String(Math.round(Number(cc.strike) * 1000)).padStart(8, '0');
      await api.addContract(id, { type: 'CALL', occ_symbol: `${data.symbol}${exp}C${strike8}`, strike: Number(cc.strike), expiration: cc.expiration, quantity: 1, premium: { per_share: Number(cc.premium) } });
      if (data.phase === 'ASSIGNED') await api.updateWheel(id, { phase: 'CC' });
      setMsg({ ok: true, text: 'Covered Call registrada' });
      setCc({ strike: '', expiration: '', premium: '' });
      reload(); onChanged();
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  return (
    <Modal title={`Ciclo ${id}`} onClose={onClose} side>
      {loading && !data && <Loading />}
      <ErrorBox error={error} />
      {data && (
        <>
          {msg && <div className={`alert ${msg.ok ? 'alert-ok' : 'alert-bad'}`}>{msg.text}</div>}
          <div className="grid g-2">
            <div className="card"><h3>Acción</h3><div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{data.symbol}</div><small className="muted">{data.broker.name} · {data.broker.mode}</small></div>
            <div className="card"><h3>Fase</h3><div style={{ margin: '8px 0' }}><PhaseBadge phase={data.phase} /></div><small className="muted">Desde {fmtDate(data.start_date)}</small></div>
            <div className="card"><h3>Prima acumulada</h3><div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{fmtUsd(data.metrics && data.metrics.total_premium)}</div></div>
            <div className="card"><h3>Posición</h3><div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{(data.position && data.position.shares) || 0} acciones</div><small className="muted">Costo base {fmtUsd(data.position && data.position.cost_basis)}</small></div>
          </div>

          {NEXT_PHASE[data.phase].length > 0 && (
            <Card title="Siguiente paso">
              <div className="row">
                {NEXT_PHASE[data.phase].filter((p) => p !== 'CC').map((p) => (
                  <button key={p} className="btn" onClick={() => advance(p)}>→ {PHASES[p].label}</button>
                ))}
              </div>
              {(data.phase === 'ASSIGNED' || data.phase === 'CC') && (
                <form className="form-grid" style={{ marginTop: 14 }} onSubmit={sellCall}>
                  <label className="field">Strike CALL<input type="number" step="0.5" value={cc.strike} onChange={(e) => setCc({ ...cc, strike: e.target.value })} required /></label>
                  <label className="field">Vencimiento<input type="date" value={cc.expiration} onChange={(e) => setCc({ ...cc, expiration: e.target.value })} required /></label>
                  <label className="field">Prima por acción<input type="number" step="0.01" value={cc.premium} onChange={(e) => setCc({ ...cc, premium: e.target.value })} required /></label>
                  <div className="row" style={{ alignItems: 'flex-end' }}><button className="btn btn-primary">Vender Covered Call</button></div>
                </form>
              )}
            </Card>
          )}

          <Card title="Contratos">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Contrato</th><th>Tipo</th><th>Strike</th><th>Vence</th><th>Estado</th><th className="right">Prima</th></tr></thead>
                <tbody>
                  {(data.contracts || []).map((c) => (
                    <tr key={c.contract_id}>
                      <td><code>{c.contract_id}</code></td>
                      <td><Badge tone={c.type === 'PUT' ? 'info' : 'ok'}>{c.type}</Badge></td>
                      <td>{fmtUsd(c.strike)}</td>
                      <td>{fmtDate(c.expiration)}</td>
                      <td><small>{c.status}</small></td>
                      <td className="right">{fmtUsd(c.premium && c.premium.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-danger" onClick={() => setConfirm(true)}>Eliminar ciclo</button>
          </div>
          {confirm && <Confirm title="Eliminar ciclo" onClose={() => setConfirm(false)} onOk={remove}
            text={`¿Eliminar el ciclo ${id} (${data.symbol})? Se hace un borrado lógico y deja de aparecer en la lista.`} />}

          <Card title="Historial de fases">
            <ul className="timeline">
              {(data.phase_history || []).map((h, i) => (
                <li key={i}>
                  <b>{h.from ? `${h.from} → ${h.to}` : `Inicio en ${h.to}`}</b> <small className="muted">{fmtDateTime(h.date)}</small>
                  <div className="muted">{h.note}</div>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </Modal>
  );
}

export default function Ciclos() {
  const [filters, setFilters] = useState({ symbol: '', phase: '', status: '' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState(null);
  const { data, error, loading, reload } = useLoad(
    () => api.wheels({ ...filters, page, limit: PAGE_SIZE, fields: 'wheel_id,symbol,phase,status,broker,metrics,capital,start_date' }).then((r) => r.data),
    [filters, page]
  );
  const setF = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <>
      <PageHead title="Ciclos" subtitle="CRUD REST · microservicio ms-ciclos a través del API Gateway. Cada ciclo recorre las 4 fases de The Wheel.">
        <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Abrir ciclo</button>
      </PageHead>
      {msg && <div className="alert alert-ok">{msg}</div>}
      <Card>
        <div className="row" style={{ marginBottom: 14 }}>
          <input style={{ maxWidth: 160 }} placeholder="Acción (KO)" value={filters.symbol} onChange={setF('symbol')} />
          <select style={{ maxWidth: 220 }} value={filters.phase} onChange={setF('phase')}>
            <option value="">Todas las fases</option>
            {Object.entries(PHASES).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
          </select>
          <select style={{ maxWidth: 180 }} value={filters.status} onChange={setF('status')}>
            <option value="">Todos los estados</option><option value="ACTIVE">Activos</option><option value="FINISHED">Terminados</option><option value="CANCELED">Cancelados</option>
          </select>
        </div>
        <ErrorBox error={error} />
        {loading && !data ? <Loading /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Ciclo</th><th>Acción</th><th>Fase</th><th>Estado</th><th>Broker</th><th>Inicio</th><th className="right">Colateral</th><th className="right">Prima</th></tr></thead>
              <tbody>
                {data && data.length === 0 && <tr><td colSpan="8" className="empty">No hay ciclos con esos filtros</td></tr>}
                {(data || []).map((w) => (
                  <tr key={w.wheel_id} className="clickable" onClick={() => setSelected(w.wheel_id)}>
                    <td><code>{w.wheel_id}</code></td>
                    <td><b>{w.symbol}</b></td>
                    <td><PhaseBadge phase={w.phase} /></td>
                    <td><Badge tone={w.status === 'ACTIVE' ? 'ok' : w.status === 'CANCELED' ? 'bad' : 'muted'}>{w.status}</Badge></td>
                    <td>{w.broker ? w.broker.name : '—'}</td>
                    <td>{fmtDate(w.start_date)}</td>
                    <td className="right">{fmtUsd(w.capital && w.capital.collateral)}</td>
                    <td className="right">{fmtUsd(w.metrics && w.metrics.total_premium)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
          <button className="btn btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Anterior</button>
          <span className="muted">Página {page}</span>
          <button className="btn btn-sm" disabled={!data || data.length < PAGE_SIZE} onClick={() => setPage(page + 1)}>Siguiente →</button>
        </div>
      </Card>
      {creating && <NuevoCiclo onClose={() => setCreating(false)} onSaved={() => { setCreating(false); setMsg('Ciclo abierto en Fase 1 (Cash-Secured Put)'); reload(); }} />}
      {selected && <Detalle id={selected} onClose={() => setSelected(null)} onChanged={reload} onDeleted={(t) => { setSelected(null); setMsg(t); reload(); }} />}
    </>
  );
}
