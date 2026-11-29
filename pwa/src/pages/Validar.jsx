import { useState } from 'react';
import { api } from '../api/client';
import { Card, PageHead, ErrorBox, Badge, orNull } from '../components/ui';
import { evaluate } from '../lib/confluencia';
import { fmtUsd, fmtDate } from '../lib/format';

const NAMES = { technical: 'Análisis técnico', financial: 'Análisis financiero', indices: 'Índices de mercado', news: 'Noticias y sentimiento' };
const SOURCES = { technical: 'ms-analisis', financial: 'ms-analisis', indices: 'ms-indices', news: 'ms-noticias' };

export default function Validar({ go }) {
  const [symbol, setSymbol] = useState('KO');
  const [phase, setPhase] = useState('CSP');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(null);

  const run = async (e) => {
    e.preventDefault();
    setBusy(true); setError(null); setSaved(null);
    const s = symbol.trim().toUpperCase();
    try {
      const [analysisList, indices, blocking, configs] = await Promise.all([
        api.analysis({ symbol: s }).then((r) => r.data),
        orNull(api.latestIndices()),
        api.blocking(s).then((r) => r.data),
        api.configs().then((r) => r.data)
      ]);
      const analysis = analysisList.sort((a, b) => new Date(b.date) - new Date(a.date))[0] || null;
      const config = configs.find((c) => c.scope === s) || configs.find((c) => c.scope === 'GLOBAL') || configs[0];
      setResult({ symbol: s, phase, analysis, indices, blocking, config, ...evaluate({ phase, analysis, indices, blocking, filters: config && config.filters }) });
    } catch (err) { setError(err); } finally { setBusy(false); }
  };

  const register = async () => {
    try {
      const checks = Object.fromEntries(Object.entries(result.checks).map(([k, v]) => [k, { passed: v.passed, note: v.note, ...(v.rsi14 !== undefined ? { rsi14: v.rsi14 } : {}), ...(v.pe_ratio !== undefined ? { pe_ratio: v.pe_ratio } : {}), ...(v.vix !== undefined ? { vix: v.vix } : {}) }]));
      const res = await api.createValidation({ symbol: result.symbol, requested_phase: result.phase, checks });
      setSaved(res.data);
    } catch (err) { setError(err); }
  };

  return (
    <>
      <PageHead title="Validar operación" subtitle="Motor de confluencia: los 4 filtros deben pasar antes de abrir un contrato." />
      <Card>
        <form className="row" onSubmit={run}>
          <label className="field" style={{ width: 160 }}>Acción<input value={symbol} onChange={(e) => setSymbol(e.target.value)} required maxLength={10} /></label>
          <div className="field" style={{ display: 'grid', gap: 6 }}>
            <span className="muted" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Operación</span>
            <div className="segmented">
              <button type="button" className={phase === 'CSP' ? 'on' : ''} onClick={() => setPhase('CSP')}>Vender PUT (CSP)</button>
              <button type="button" className={phase === 'CC' ? 'on' : ''} onClick={() => setPhase('CC')}>Vender CALL (CC)</button>
            </div>
          </div>
          <button className="btn btn-primary" style={{ alignSelf: 'flex-end' }} disabled={busy}>{busy ? 'Evaluando…' : 'Evaluar filtros'}</button>
        </form>
      </Card>
      <div style={{ marginTop: 16 }}><ErrorBox error={error} /></div>
      {result && (
        <div className="grid g-main" style={{ marginTop: 16 }}>
          <Card title={`Filtros de ${result.symbol} para ${result.phase === 'CSP' ? 'Cash-Secured Put' : 'Covered Call'}`}>
            <div className="grid" style={{ gap: 10 }}>
              {Object.entries(result.checks).map(([k, c]) => (
                <div key={k} className={`check ${c.passed ? 'pass' : 'fail'}`}>
                  <div className="icon">{c.passed ? '✓' : '✕'}</div>
                  <div style={{ flex: 1 }}>
                    <div className="row" style={{ justifyContent: 'space-between' }}><b>{NAMES[k]}</b><small className="muted">{SOURCES[k]}</small></div>
                    <div className="muted">{c.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <div className="grid" style={{ alignContent: 'start' }}>
            <div className={`verdict ${result.approved ? 'ok' : 'bad'}`}>{result.approved ? 'OPERACIÓN APROBADA' : 'OPERACIÓN RECHAZADA'}</div>
            <Card title="Datos usados">
              <table><tbody>
                <tr><td className="muted">Análisis del</td><td className="right">{result.analysis ? fmtDate(result.analysis.date) : '—'}</td></tr>
                <tr><td className="muted">Precio de cierre</td><td className="right">{fmtUsd(result.analysis && result.analysis.technical.close)}</td></tr>
                <tr><td className="muted">Strike sugerido</td><td className="right">{fmtUsd(result.suggestedStrike)}</td></tr>
                <tr><td className="muted">Índices del</td><td className="right">{result.indices ? fmtDate(result.indices.date) : '—'}</td></tr>
                <tr><td className="muted">Configuración</td><td className="right">{result.config ? <code>{result.config.scope}</code> : 'valores por defecto'}</td></tr>
              </tbody></table>
            </Card>
            {saved ? (
              <div className="alert alert-ok">Validación registrada con resultado <b>{saved.result}</b>. {saved.result === 'APPROVED' && <button className="btn btn-sm" onClick={() => go('ciclos')}>Abrir el ciclo</button>}</div>
            ) : (
              <button className="btn btn-primary" onClick={register}>Registrar validación</button>
            )}
            {!result.approved && <Badge tone="warn">No abras contratos hasta que pasen los 4 filtros</Badge>}
          </div>
        </div>
      )}
    </>
  );
}
