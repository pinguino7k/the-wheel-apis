// C) CRUD con otra arquitectura: GraphQL (Apollo Server, puerto 4000).
// Mismos datos de configuracion (coleccion wheel_config) pero con queries y mutations
// en un solo endpoint, pidiendo solo los campos que muestra la vista.
import { useState } from 'react';
import { gql, gqlLogin, gqlSession } from '../api/graphql';
import { Card, PageHead, Loading, ErrorBox, Badge, Modal, Confirm, FieldError, useLoad } from '../components/ui';
import { fmtUsd } from '../lib/format';

const CAMPOS = 'id alcance universo deltaPut deltaCall dteMin dteMax rsiMaxEntrada vixMax peMax diasBloqueoEarnings capitalMaxCiclo registradoPor';
const Q_LISTA = `query { obtenerConfiguraciones { ${CAMPOS} } }`;
const M_NUEVA = `mutation Nueva($input: ConfiguracionInput!) { nuevaConfiguracion(input: $input) { id alcance } }`;
const M_ACTUALIZAR = `mutation Actualizar($id: ID!, $input: ActualizarConfiguracionInput!) { actualizarConfiguracion(id: $id, input: $input) { id alcance } }`;
const M_ELIMINAR = `mutation Eliminar($id: ID!) { eliminarConfiguracion(id: $id) { id mensaje } }`;

const NUM = [
  ['deltaPut', 'Delta PUT', 0.01, true], ['deltaCall', 'Delta CALL', 0.01, true],
  ['dteMin', 'DTE mínimo', 1, true], ['dteMax', 'DTE máximo', 1, true],
  ['rsiMaxEntrada', 'RSI máximo', 1], ['vixMax', 'VIX máximo', 1],
  ['peMax', 'P/E máximo', 1], ['diasBloqueoEarnings', 'Días bloqueo earnings', 1],
  ['capitalMaxCiclo', 'Capital máx. por ciclo (USD)', 100]
];
const INT = ['dteMin', 'dteMax', 'diasBloqueoEarnings'];
const EMPTY = { alcance: '', universo: 'KO, AAPL, MSFT', deltaPut: '-0.30', deltaCall: '0.30', dteMin: '21', dteMax: '45', rsiMaxEntrada: '70', vixMax: '30', peMax: '35', diasBloqueoEarnings: '7', capitalMaxCiclo: '10000' };

function validar(f, editing) {
  const e = {};
  if (!editing && !/^[A-Za-z0-9_]{2,10}$/.test(f.alcance)) e.alcance = 'De 2 a 10 letras o números (ej. GLOBAL, KO)';
  const d = (k) => Number(f[k]);
  if (!(d('deltaPut') < 0 && d('deltaPut') >= -1)) e.deltaPut = 'Entre -1 y 0';
  if (!(d('deltaCall') > 0 && d('deltaCall') <= 1)) e.deltaCall = 'Entre 0 y 1';
  if (!(d('dteMin') >= 1)) e.dteMin = 'Mínimo 1';
  if (!(d('dteMax') >= d('dteMin'))) e.dteMax = 'Debe ser mayor o igual al mínimo';
  return e;
}

function ConfigForm({ initial, onClose, onSaved }) {
  const editing = Boolean(initial);
  const toForm = (c) => Object.fromEntries(Object.keys(EMPTY).map((k) => [k, k === 'universo' ? (c.universo || []).join(', ') : c[k] ?? '']));
  const [form, setForm] = useState(editing ? toForm(initial) : EMPTY);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState(null);
  const errors = validar(form, editing);

  const save = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length) return;
    const input = { universo: form.universo.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) };
    NUM.forEach(([k]) => { if (form[k] !== '') input[k] = INT.includes(k) ? parseInt(form[k], 10) : Number(form[k]); });
    try {
      if (editing) await gql(M_ACTUALIZAR, { id: initial.id, input });
      else await gql(M_NUEVA, { input: { ...input, alcance: form.alcance.toUpperCase() } });
      onSaved(editing ? 'Configuración actualizada con la mutation actualizarConfiguracion' : 'Configuración creada con la mutation nuevaConfiguracion');
    } catch (ex) { setError(ex); }
  };

  return (
    <Modal title={editing ? `Editar configuración ${initial.alcance}` : 'Nueva configuración'} onClose={onClose}>
      <ErrorBox error={error} />
      <form className="form-grid" onSubmit={save} noValidate>
        <label className="field">Alcance
          <input value={form.alcance} disabled={editing} onChange={(e) => setForm({ ...form, alcance: e.target.value })} placeholder="NVDA" />
          <FieldError msg={touched && errors.alcance} />
        </label>
        <label className="field">Universo (acciones separadas por coma)
          <input value={form.universo} onChange={(e) => setForm({ ...form, universo: e.target.value })} />
        </label>
        {NUM.map(([k, label, step, req]) => (
          <label key={k} className="field">{label}{req ? ' *' : ''}
            <input type="number" step={step} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={touched && errors[k] ? 'invalid' : ''} />
            <FieldError msg={touched && errors[k]} />
          </label>
        ))}
        <div className="full row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">{editing ? 'Guardar cambios' : 'Crear configuración'}</button>
        </div>
      </form>
    </Modal>
  );
}

// Si la API GraphQL no estaba encendida al iniciar sesion, aqui se obtiene su token
function Conectar({ user, onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const go = async (e) => {
    e.preventDefault();
    try { await gqlLogin(user.email, password); onDone(); } catch (ex) { setError(ex); }
  };
  return (
    <Card title="Conectar con la API GraphQL">
      <p className="muted">Inicia el servidor GraphQL (npm run dev en el proyecto GraphQL, puerto 4000) y confirma tu contraseña para obtener su token con la mutation autenticarUsuario.</p>
      <ErrorBox error={error} />
      <form className="row" onSubmit={go}>
        <input style={{ maxWidth: 260 }} type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn btn-primary">Conectar</button>
      </form>
    </Card>
  );
}

export default function ConfigGraphQL({ user }) {
  const [token, setToken] = useState(gqlSession.get());
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [msg, setMsg] = useState(null);
  const { data, error, loading, reload } = useLoad(() => (token ? gql(Q_LISTA).then((d) => d.obtenerConfiguraciones) : Promise.resolve([])), [token]);

  const done = (text) => { setEditing(null); setMsg({ ok: true, text }); reload(); };
  const remove = async () => {
    try {
      const r = await gql(M_ELIMINAR, { id: deleting.id });
      setDeleting(null);
      done(r.eliminarConfiguracion.mensaje);
    } catch (ex) { setDeleting(null); setMsg({ ok: false, text: ex.message }); }
  };

  return (
    <>
      <PageHead title="Configuración (GraphQL)" subtitle="CRUD con arquitectura GraphQL: un endpoint /graphql, queries para leer y mutations para escribir">
        {token && <button className="btn btn-primary" onClick={() => setEditing('new')}>+ Nueva configuración</button>}
      </PageHead>
      {!token && <Conectar user={user} onDone={() => setToken(gqlSession.get())} />}
      {msg && <div className={`alert ${msg.ok ? 'alert-ok' : 'alert-bad'}`}>{msg.text}</div>}
      {token && (
        <Card>
          <ErrorBox error={error} />
          {loading && !data ? <Loading /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Alcance</th><th>Universo</th><th>Delta PUT / CALL</th><th>DTE</th><th>VIX máx.</th><th className="right">Capital máx.</th><th className="right">Acciones</th></tr></thead>
                <tbody>
                  {data && data.length === 0 && <tr><td colSpan="7" className="empty">No hay configuraciones</td></tr>}
                  {(data || []).map((c) => (
                    <tr key={c.id}>
                      <td><Badge tone={c.alcance === 'GLOBAL' ? 'warn' : 'info'}>{c.alcance}</Badge></td>
                      <td><small>{(c.universo || []).join(', ') || '—'}</small></td>
                      <td>{c.deltaPut} / {c.deltaCall}</td>
                      <td>{c.dteMin}–{c.dteMax} días</td>
                      <td>{c.vixMax ?? '—'}</td>
                      <td className="right">{fmtUsd(c.capitalMaxCiclo)}</td>
                      <td className="right">
                        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
                          <button className="btn btn-sm" onClick={() => setEditing(c)}>Editar</button>
                          <button className="btn btn-sm btn-danger" disabled={c.alcance === 'GLOBAL'} onClick={() => setDeleting(c)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
      {editing && <ConfigForm initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={done} />}
      {deleting && <Confirm title="Eliminar configuración" onClose={() => setDeleting(null)} onOk={remove}
        text={`¿Eliminar la configuración ${deleting.alcance}? Se ejecuta la mutation eliminarConfiguracion (borrado lógico).`} />}
    </>
  );
}
