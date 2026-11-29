// Motor de confluencia en la PWA: evalua los 4 filtros de The Wheel con los datos
// de los microservicios (analisis, indices, noticias) y las reglas de configuracion.
export const DEFAULT_FILTERS = { rsi_max_entry: 70, vix_max: 30, pe_max: 40, earnings_block_days: 7 };

export function evaluate({ phase, analysis, indices, blocking, filters }) {
  const f = { ...DEFAULT_FILTERS, ...(filters || {}) };
  const t = analysis && analysis.technical;
  const fin = analysis && analysis.financial;
  const vix = indices && (indices.indices || []).find((i) => i.symbol === 'VIX');

  const technical = !t
    ? { passed: false, note: 'Sin análisis técnico registrado' }
    : phase === 'CSP'
      ? { passed: t.rsi14 <= f.rsi_max_entry && t.signal !== 'UNFAVORABLE', rsi14: t.rsi14, note: `RSI ${t.rsi14} (máx. ${f.rsi_max_entry}), señal ${t.signal}` }
      : { passed: t.signal !== 'UNFAVORABLE', rsi14: t.rsi14, note: `Señal ${t.signal}, RSI ${t.rsi14}` };

  const financial = !fin
    ? { passed: false, note: 'Sin análisis financiero registrado' }
    : { passed: fin.rating !== 'NO_APTO' && fin.pe_ratio <= f.pe_max, pe_ratio: fin.pe_ratio, note: `P/E ${fin.pe_ratio} (máx. ${f.pe_max}), calificación ${fin.rating}` };

  const idx = !indices
    ? { passed: false, note: 'Sin foto de índices' }
    : { passed: indices.trading_allowed !== false && (!vix || vix.close <= f.vix_max), vix: vix && vix.close, note: `Riesgo ${indices.risk_level}${vix ? `, VIX ${vix.close} (máx. ${f.vix_max})` : ''}` };

  const news = !blocking
    ? { passed: false, note: 'No se pudo consultar noticias' }
    : { passed: !blocking.blocked, note: blocking.blocked ? `${blocking.count} noticia(s) bloquean operar` : 'Sin noticias que bloqueen' };

  const checks = { technical, financial, indices: idx, news };
  const approved = Object.values(checks).every((c) => c.passed);
  const suggested = t && t.suggested_strikes ? (phase === 'CSP' ? t.suggested_strikes.put : t.suggested_strikes.call) : null;
  return { checks, approved, suggestedStrike: suggested };
}
