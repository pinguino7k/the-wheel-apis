import { api } from '../api/client';
import { Card, PageHead, Loading, ErrorBox, Badge, Kpi, useLoad } from '../components/ui';

export default function Sistema() {
  const { data, error, loading, reload } = useLoad(async () => {
    const [health, usage] = await Promise.all([api.health(), api.usage().then((r) => r.data)]);
    return { health, usage };
  });
  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const { health, usage } = data;
  const maxMin = Math.max(1, ...usage.per_minute.map((m) => m.count));

  return (
    <>
      <PageHead title="Microservicios" subtitle="Salud de cada microservicio y analítica de uso del API Gateway.">
        <button className="btn" onClick={reload}>↻ Actualizar</button>
      </PageHead>
      <div className="grid g-4">
        <Kpi label="Estado general" value={<Badge tone={health.status === 'UP' ? 'ok' : health.status === 'DOWN' ? 'bad' : 'warn'}>{health.status}</Badge>} sub={`${health.services.filter((s) => s.status === 'UP').length} de ${health.services.length} arriba`} />
        <Kpi label="Peticiones registradas" value={usage.total} sub="Desde que inició el gateway" color="var(--gold)" />
        <Kpi label="Usuarios" value={usage.by_user.length} sub="Que consumieron APIs" color="var(--c-csp)" />
        <Kpi label="Endpoints distintos" value={usage.top_endpoints.length} sub="Top 20" color="var(--c-closed)" />
      </div>
      <div style={{ marginTop: 16 }} />
      <Card title="Salud de los microservicios">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Microservicio</th><th>Origen</th><th>Estado</th><th>MongoDB</th><th>Supabase</th><th className="right">Latencia</th></tr></thead>
            <tbody>
              {health.services.map((s) => (
                <tr key={s.service}>
                  <td><b>{s.service}</b></td>
                  <td><Badge tone={s.origin === 'IA' ? 'ia' : 'manual'}>{s.origin === 'IA' ? 'IA (OpenSpec)' : 'Manual'}</Badge></td>
                  <td><Badge tone={s.status === 'UP' ? 'ok' : 'bad'}>{s.status}</Badge></td>
                  <td><small>{s.checks ? s.checks.mongodb : '—'}</small></td>
                  <td><small>{s.checks ? s.checks.supabase : '—'}</small></td>
                  <td className="right">{s.latency_ms} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="grid g-2" style={{ marginTop: 16 }}>
        <Card title="Consumo por microservicio">
          <table><tbody>
            {usage.by_service.map((s) => (
              <tr key={s.key}><td><b>{s.key}</b></td><td style={{ width: '45%' }}><div className="bar"><span style={{ width: `${(s.count / usage.total) * 100}%` }} /></div></td><td className="right">{s.count}</td><td className="right muted">{s.avg_ms} ms</td></tr>
            ))}
          </tbody></table>
        </Card>
        <Card title="Peticiones por minuto">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 140 }}>
            {usage.per_minute.map((m) => (
              <div key={m.minute} title={`${m.minute} UTC: ${m.count}`} style={{ flex: 1, background: 'var(--brand)', borderRadius: 4, height: `${(m.count / maxMin) * 100}%`, minHeight: 3 }} />
            ))}
          </div>
          {usage.per_minute.length === 0 && <div className="empty">Sin datos</div>}
        </Card>
        <Card title="Endpoints más usados">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Endpoint</th><th>Microservicio</th><th className="right">Peticiones</th><th className="right">Errores</th><th className="right">Prom.</th></tr></thead>
              <tbody>
                {usage.top_endpoints.map((e) => (
                  <tr key={e.key}><td><code style={{ whiteSpace: 'nowrap' }}>{e.key}</code></td><td className="muted">{e.service}</td><td className="right">{e.count}</td><td className="right">{e.errors}</td><td className="right">{e.avg_ms} ms</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Consumo por usuario">
          <table><tbody>
            {usage.by_user.map((u) => <tr key={u.key}><td><b>{u.key}</b></td><td className="right">{u.count} peticiones</td><td className="right muted">{u.errors} errores</td></tr>)}
          </tbody></table>
        </Card>
      </div>
    </>
  );
}
