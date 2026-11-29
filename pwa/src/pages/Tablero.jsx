import { api } from '../api/client';
import { Card, Kpi, PageHead, Loading, ErrorBox, PhaseBadge, Badge, useLoad, orNull } from '../components/ui';
import WheelDiagram from '../components/WheelDiagram';
import { fmtUsd, fmtDate, PHASES } from '../lib/format';

export default function Tablero({ go }) {
  const { data, error, loading, reload } = useLoad(async () => {
    const [wheels, indices, blocking, validations] = await Promise.all([
      api.wheels({ fields: 'wheel_id,symbol,phase,status,metrics,capital,broker,start_date' }).then((r) => r.data),
      orNull(api.latestIndices()),
      api.news({ blocks_trading: 'true' }).then((r) => r.data),
      api.validations().then((r) => r.data)
    ]);
    return { wheels, indices, blocking, validations };
  });

  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const { wheels, indices, blocking, validations } = data;
  const active = wheels.filter((w) => w.status === 'ACTIVE');
  const counts = wheels.reduce((acc, w) => ({ ...acc, [w.phase]: (acc[w.phase] || 0) + 1 }), {});
  const premium = wheels.reduce((s, w) => s + ((w.metrics && w.metrics.total_premium) || 0), 0);
  const collateral = active.reduce((s, w) => s + ((w.capital && w.capital.cash_reserved) || 0), 0);
  const vix = indices && (indices.indices || []).find((i) => i.symbol === 'VIX');
  const riskTone = !indices ? 'muted' : indices.risk_level === 'HIGH' ? 'bad' : indices.risk_level === 'MEDIUM' ? 'warn' : 'ok';
  const blockedSymbols = [...new Set(blocking.map((n) => n.symbol).filter(Boolean))];
  const approved = validations.filter((v) => v.result === 'APPROVED').length;

  return (
    <>
      <PageHead title="Tablero" subtitle="Resumen de la estrategia The Wheel en las cuentas paper.">
        <button className="btn" onClick={reload}>↻ Actualizar</button>
        <button className="btn btn-primary" onClick={() => go('validar')}>Validar nueva operación</button>
      </PageHead>

      <div className="grid g-4">
        <Kpi label="Ciclos activos" value={active.length} sub={`${wheels.length} ciclos registrados`} color="var(--c-csp)" />
        <Kpi label="Prima acumulada" value={fmtUsd(premium)} sub="Suma de primas cobradas" color="var(--brand)" />
        <Kpi label="Colateral reservado" value={fmtUsd(collateral)} sub="Efectivo que respalda las PUT" color="var(--gold)" />
        <Kpi label="Riesgo de mercado" value={<Badge tone={riskTone}>{indices ? indices.risk_level : 'Sin datos'}</Badge>} sub={vix ? `VIX ${vix.close} · ${indices.trading_allowed ? 'se permite operar' : 'no abrir contratos'}` : 'Registra la foto de índices'} color="var(--c-closed)" />
      </div>

      <div className="grid g-main" style={{ marginTop: 16 }}>
        <Card title="Ciclos por fase">
          <div className="wheel-wrap">
            <WheelDiagram counts={counts} />
            <div className="wheel-legend">
              {Object.entries(PHASES).map(([k, p]) => (
                <div className="item" key={k}>
                  <span><span className="dot" style={{ background: p.color }} />Fase {p.step}: {p.label}</span>
                  <b>{counts[k] || 0}</b>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card title="Alertas de noticias" actions={<button className="btn btn-sm" onClick={() => go('mercado')}>Ver mercado</button>}>
          {blockedSymbols.length === 0 ? (
            <div className="empty">No hay noticias que bloqueen abrir contratos.</div>
          ) : (
            <div className="grid" style={{ gap: 10 }}>
              {blocking.slice(0, 5).map((n) => (
                <div key={n._id} className="check fail">
                  <div className="icon">!</div>
                  <div><b>{n.symbol || 'Mercado'}</b> · <small>{fmtDate(n.published_at)}</small><div className="muted">{n.headline}</div></div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid g-main" style={{ marginTop: 16 }}>
        <Card title="Ciclos activos" actions={<button className="btn btn-sm" onClick={() => go('ciclos')}>Administrar</button>}>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Ciclo</th><th>Acción</th><th>Fase</th><th>Broker</th><th className="right">Prima</th></tr></thead>
              <tbody>
                {active.length === 0 && <tr><td colSpan="5" className="empty">Sin ciclos activos</td></tr>}
                {active.slice(0, 8).map((w) => (
                  <tr key={w.wheel_id}>
                    <td><code>{w.wheel_id}</code></td>
                    <td><b>{w.symbol}</b></td>
                    <td><PhaseBadge phase={w.phase} /></td>
                    <td>{w.broker ? w.broker.name : '—'}</td>
                    <td className="right">{fmtUsd(w.metrics && w.metrics.total_premium)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Validaciones previas">
          <div className="row" style={{ marginBottom: 12 }}>
            <Badge tone="ok">{approved} aprobadas</Badge>
            <Badge tone="bad">{validations.length - approved} rechazadas</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <tbody>
                {validations.length === 0 && <tr><td className="empty">Sin validaciones</td></tr>}
                {validations.slice(-6).reverse().map((v) => (
                  <tr key={v._id}>
                    <td><b>{v.symbol}</b> <small className="muted">{v.requested_phase}</small></td>
                    <td><small className="muted">{v.reason}</small></td>
                    <td className="right"><Badge tone={v.result === 'APPROVED' ? 'ok' : 'bad'}>{v.result === 'APPROVED' ? 'Aprobada' : 'Rechazada'}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
