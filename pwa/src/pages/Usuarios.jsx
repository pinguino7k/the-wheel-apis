// A) Formulario de Usuarios: alta, consulta, modificacion y baja (CRUD REST hacia ms-usuarios)
// Los datos se guardan en la base elegida al iniciar sesion (MongoDB o Supabase).
import { useState } from 'react';
import { api } from '../api/client';
import { Card, PageHead, Loading, ErrorBox, Badge, Modal, Confirm, FieldError, useLoad } from '../components/ui';
import { validateUser, passwordRules, ROLES } from '../lib/validators';
import { fmtDate } from '../lib/format';

const EMPTY = { usuario: '', nombre: '', apellido: '', email: '', password: '', confirm: '', rol: 'TRADER', activo: true };
const ROL_TONE = { ADMIN: 'warn', TRADER: 'ok', CONSULTA: 'info' };

function UsuarioForm({ initial, onClose, onSaved }) {
  const editing = Boolean(initial);
  const [form, setForm] = useState(editing ? { ...EMPTY, ...initial, password: '', confirm: '' } : EMPTY);
  const [touched, setTouched] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const errors = validateUser(form, editing);
  const err = (k) => (touched[k] || touched.all ? errors[k] : null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const blur = (k) => () => setTouched({ ...touched, [k]: true });

  const save = async (e) => {
    e.preventDefault();
    setTouched({ all: true });
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError(null);
    const body = { nombre: form.nombre.trim(), apellido: form.apellido.trim(), email: form.email.trim(), rol: form.rol, activo: form.activo };
    if (form.password) body.password = form.password;
    try {
      if (editing) await api.updateUser(initial.usuario, body);
      else await api.createUser({ ...body, usuario: form.usuario.trim() });
      onSaved(editing ? 'Usuario actualizado' : 'Usuario registrado');
    } catch (ex) {
      setError(ex);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? `Editar usuario ${initial.usuario}` : 'Nuevo usuario'} onClose={onClose}>
      <ErrorBox error={error} />
      <form className="form-grid" onSubmit={save} noValidate>
        <label className="field">Usuario
          <input value={form.usuario} onChange={set('usuario')} onBlur={blur('usuario')} disabled={editing} placeholder="LRAMIREZ" maxLength={30} className={err('usuario') ? 'invalid' : ''} />
          <FieldError msg={err('usuario')} />
        </label>
        <label className="field">Rol
          <select value={form.rol} onChange={set('rol')}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label className="field">Nombre
          <input value={form.nombre} onChange={set('nombre')} onBlur={blur('nombre')} maxLength={60} className={err('nombre') ? 'invalid' : ''} />
          <FieldError msg={err('nombre')} />
        </label>
        <label className="field">Apellido
          <input value={form.apellido} onChange={set('apellido')} onBlur={blur('apellido')} maxLength={60} className={err('apellido') ? 'invalid' : ''} />
          <FieldError msg={err('apellido')} />
        </label>
        <label className="field full">Correo
          <input type="email" value={form.email} onChange={set('email')} onBlur={blur('email')} placeholder="usuario@thewheel.mx" className={err('email') ? 'invalid' : ''} />
          <FieldError msg={err('email')} />
        </label>
        <label className="field">{editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          <div className="pass-wrap">
            <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} onBlur={blur('password')} autoComplete="new-password" className={err('password') ? 'invalid' : ''} />
            <button type="button" className="btn btn-sm" onClick={() => setShowPass(!showPass)}>{showPass ? 'Ocultar' : 'Ver'}</button>
          </div>
          {(!editing || form.password) && (
            <div className="rules">
              {passwordRules(form.password).map((r) => <span key={r.text} className={r.ok ? 'ok' : 'no'}>{r.ok ? '✓' : '○'} {r.text}</span>)}
            </div>
          )}
        </label>
        <label className="field">Confirmar contraseña
          <input type={showPass ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} onBlur={blur('confirm')} autoComplete="new-password" className={err('confirm') ? 'invalid' : ''} />
          <FieldError msg={err('confirm')} />
        </label>
        <label className="check-line full">
          <input type="checkbox" checked={form.activo} onChange={set('activo')} /> Usuario activo (puede iniciar sesión)
        </label>
        <div className="full row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar usuario'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Usuarios({ user }) {
  const [filters, setFilters] = useState({ q: '', rol: '', includeDeleted: false });
  const [editing, setEditing] = useState(null); // null | 'new' | usuario
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const isAdmin = user.rol === 'ADMIN';
  const { data, error, loading, reload } = useLoad(
    () => api.users({ q: filters.q, rol: filters.rol, includeDeleted: filters.includeDeleted || undefined }).then((r) => r.data),
    [filters]
  );

  const done = (text) => { setEditing(null); setMsg({ ok: true, text }); reload(); };
  const remove = async () => {
    setBusy(true);
    try {
      await api.deleteUser(deleting.usuario);
      setDeleting(null);
      done(`Usuario ${deleting.usuario} eliminado (borrado lógico)`);
    } catch (ex) {
      setDeleting(null);
      setMsg({ ok: false, text: ex.message });
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHead title="Usuarios" subtitle={`Formulario de usuarios · REST → ms-usuarios → ${user.dbServer}`}>
        {isAdmin && <button className="btn btn-primary" onClick={() => setEditing('new')}>+ Nuevo usuario</button>}
      </PageHead>
      {!isAdmin && <div className="alert alert-bad">Tu rol es {user.rol}: puedes consultar, pero solo un ADMIN registra, edita o elimina usuarios.</div>}
      {msg && <div className={`alert ${msg.ok ? 'alert-ok' : 'alert-bad'}`}>{msg.text}</div>}
      <Card>
        <div className="row" style={{ marginBottom: 14 }}>
          <input style={{ maxWidth: 260 }} placeholder="Buscar por nombre, usuario o correo" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
          <select style={{ maxWidth: 180 }} value={filters.rol} onChange={(e) => setFilters({ ...filters, rol: e.target.value })}>
            <option value="">Todos los roles</option>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <label className="check-line"><input type="checkbox" checked={filters.includeDeleted} onChange={(e) => setFilters({ ...filters, includeDeleted: e.target.checked })} /> Mostrar eliminados</label>
        </div>
        <ErrorBox error={error} />
        {loading && !data ? <Loading /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Usuario</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Alta</th>{isAdmin && <th className="right">Acciones</th>}</tr></thead>
              <tbody>
                {data && data.length === 0 && <tr><td colSpan="7" className="empty">No hay usuarios con esos filtros</td></tr>}
                {(data || []).map((u) => (
                  <tr key={u.usuario}>
                    <td><code>{u.usuario}</code></td>
                    <td>{u.nombre} {u.apellido}</td>
                    <td>{u.email}</td>
                    <td><Badge tone={ROL_TONE[u.rol]}>{u.rol}</Badge></td>
                    <td>{u.eliminado ? <Badge tone="bad">Eliminado</Badge> : u.activo ? <Badge tone="ok">Activo</Badge> : <Badge>Inactivo</Badge>}</td>
                    <td>{u.regdate ? fmtDate(u.regdate) : '—'}</td>
                    {isAdmin && (
                      <td className="right">
                        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
                          <button className="btn btn-sm" disabled={u.eliminado} onClick={() => setEditing(u)}>Editar</button>
                          <button className="btn btn-sm btn-danger" disabled={u.eliminado || u.usuario === user.usuario} onClick={() => setDeleting(u)}>Eliminar</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {editing && <UsuarioForm initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={done} />}
      {deleting && (
        <Confirm title="Eliminar usuario" busy={busy} onClose={() => setDeleting(null)} onOk={remove}
          text={`¿Eliminar a ${deleting.nombre} ${deleting.apellido} (${deleting.usuario})? Se hace un borrado lógico y ya no podrá iniciar sesión.`} />
      )}
    </>
  );
}
