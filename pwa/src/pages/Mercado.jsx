import { api } from '../api/client';
import { Card, PageHead, Loading, ErrorBox, Badge, useLoad, orNull } from '../components/ui';
import { fmtNum, fmtDate, fmtPct } from '../lib/format';

const sentimentTone = { POSITIVE: 'ok', NEUTRAL: 'muted', NEGATIVE: 'bad' };

export default function Mercado() {
  const { data, error, loading, reload } = useLoad(async () => {
    const [latest, analysis, news] = await Promise.all([
      orNull(api.latestIndices()),
      api.analysis().then((r) => r.data),
      api.news().then((r) => r.data)
    ]);
    return { latest, analysis, news };
  });
  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const { latest, analysis, news } = data;
  const lastBySymbol = Object.values(analysis.reduce((acc, a) => {
    if (!acc[a.symbol] || new Date(a.date) > new Date(acc[a.symbol].date)) acc[a.symbol] = a;
    return acc;
  }, {}));

  return (
    <>
      <PageHead title="Mercado" subtitle="Índices (ms-indices), análisis técnico y financiero (ms-analisis) y noticias (ms-noticias).">
        <button className="btn" onClick={reload}>↻ Actualizar</button>
      </PageHead>
      <Card title={`Índices ${latest ? `del ${fmtDate(latest.date)}` : ''}`} actions={latest && <Badge tone={latest.risk_level === 'HIGH' ? 'bad' : latest.risk_level === 'MEDIUM' ? 'warn' : 'ok'}>Riesgo {latest.risk_level}</Badge>}>
        {!latest ? <div className="empty">Sin foto de índices</div> : (
          <div className="grid g-4">
            {latest.indices.map((i) => (
              <div key={i.symbol} className="card" style={{ boxShadow: 'none' }}>
                <h3>{i.symbol} <small>{i.name}</small></h3>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 6 }}>{fmtNum(i.close)}</div>
                {i.change_pct !== undefined && <Badge tone={i.change_pct >= 0 ? 'ok' : 'bad'}>{fmtPct(i.change_pct)}</Badge>}
              </div>
            ))}
          </div>
        )}
      </Card>
      <div className="grid g-main" style={{ marginTop: 16 }}>
        <Card title="Análisis por acción">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Acción</th><th>Cierre</th><th>RSI 14</th><th>Tendencia</th><th>Señal</th><th>P/E</th><th>Calificación</th></tr></thead>
              <tbody>
                {lastBySymbol.length === 0 && <tr><td colSpan="7" className="empty">Sin análisis</td></tr>}
                {lastBySymbol.map((a) => (
                  <tr key={a._id}>
                    <td><b>{a.symbol}</b><div><small className="muted">{fmtDate(a.date)}</small></div></td>
                    <td>{fmtNum(a.technical.close)}</td>
                    <td>
                      {fmtNum(a.technical.rsi14)}
                      <div className="bar" style={{ width: 70 }}><span style={{ width: `${a.technical.rsi14}%`, background: a.technical.rsi14 > 70 ? 'var(--bad)' : a.technical.rsi14 < 30 ? 'var(--info)' : 'var(--brand)' }} /></div>
                    </td>
                    <td><small>{a.technical.trend || '—'}</small></td>
                    <td><Badge tone={a.technical.signal === 'FAVORABLE' ? 'ok' : a.technical.signal === 'UNFAVORABLE' ? 'bad' : 'muted'}>{a.technical.signal}</Badge></td>
                    <td>{fmtNum(a.financial.pe_ratio)}</td>
                    <td><Badge tone={a.financial.rating === 'APTO' ? 'ok' : a.financial.rating === 'NO_APTO' ? 'bad' : 'warn'}>{a.financial.rating}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Noticias recientes">
          <div className="grid" style={{ gap: 10 }}>
            {news.length === 0 && <div className="empty">Sin noticias</div>}
            {[...news].sort((a, b) => new Date(b.published_at) - new Date(a.published_at)).slice(0, 8).map((n) => (
              <div key={n._id} className="check" style={{ display: 'block' }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <b>{n.symbol || 'Mercado'}</b>
                  <div className="row">
                    {n.blocks_trading && <Badge tone="bad">Bloquea</Badge>}
                    <Badge tone={sentimentTone[n.sentiment.label]}>{n.sentiment.label} {fmtNum(n.sentiment.score)}</Badge>
                  </div>
                </div>
                <div style={{ margin: '6px 0' }}>{n.headline}</div>
                <small className="muted">{n.source} · {fmtDate(n.published_at)}</small>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
