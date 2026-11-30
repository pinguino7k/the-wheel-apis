// Origen: MANUAL
// Servicio del CRUD de usuarios (formulario de usuarios de la PWA).
// Opera en la base elegida al iniciar sesion: MongoDB (coleccion users)
// o Supabase (tabla zt_usuarios). La llave del usuario es el campo usuario.
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const httpError = require('../../../shared/helpers/httpError');
const { newDetailRow, pushRegistry } = require('../../../shared/helpers/auditoria');
const { isMongoReady } = require('../../../shared/config/mongo.config');
const { getSupabase } = require('../../../shared/config/supabase.config');
const { Model: User } = require('../models/user.model');

const TABLE = 'zt_usuarios';

// ---------------------------- MongoDB ----------------------------
const mongo = () => {
  if (!isMongoReady()) throw httpError(503, 'MongoDB no esta conectado');
};
const fromMongo = (u) => {
  const d = u.DETAIL_ROW || {};
  const regs = d.DETAIL_ROW_REG || [];
  const first = regs[0] || {};
  return {
    usuario: u.usuario,
    nombre: u.nombre,
    apellido: u.apellido,
    email: u.email,
    rol: u.rol,
    activo: d.ACTIVED !== false,
    eliminado: d.DELETED === true,
    reguser: first.REGUSER || null,
    regdate: first.REGDATE || null
  };
};

// ---------------------------- Supabase ---------------------------
const sb = () => {
  const client = getSupabase();
  if (!client) throw httpError(503, 'Supabase no esta conectado');
  return client;
};
const fromSupabase = (r) => ({
  usuario: r.usuario,
  nombre: r.nombre,
  apellido: r.apellido,
  email: r.email,
  rol: r.rol,
  activo: r.activo !== false,
  eliminado: r.eliminado === true,
  reguser: r.reguser || null,
  regdate: r.regdate || null
});
const sbCheck = ({ data, error }) => {
  if (error) {
    if (error.code === '23505') throw httpError(409, 'Ya existe un usuario con ese usuario o email');
    throw httpError(400, `Supabase: ${error.message}`);
  }
  return data;
};

// ----------------------------- CRUD ------------------------------
const list = async (ctx, query = {}) => {
  const includeDeleted = String(query.includeDeleted) === 'true';
  const texto = (query.q || '').trim().toLowerCase();
  let rows;
  if (ctx.dbServer === 'Supabase') {
    let q = sb().from(TABLE).select('*').order('usuario');
    if (!includeDeleted) q = q.eq('eliminado', false);
    if (query.rol) q = q.eq('rol', query.rol);
    rows = sbCheck(await q).map(fromSupabase);
  } else {
    mongo();
    const filter = {};
    if (!includeDeleted) filter['DETAIL_ROW.DELETED'] = { $ne: true };
    if (query.rol) filter.rol = query.rol;
    rows = (await User.find(filter).sort({ usuario: 1 }).lean()).map(fromMongo);
  }
  if (texto) {
    rows = rows.filter((u) => [u.usuario, u.nombre, u.apellido, u.email].join(' ').toLowerCase().includes(texto));
  }
  return rows;
};

const getOne = async (ctx, usuario) => {
  const key = String(usuario).toUpperCase();
  if (ctx.dbServer === 'Supabase') {
    const row = sbCheck(await sb().from(TABLE).select('*').eq('usuario', key).maybeSingle());
    if (!row) throw httpError(404, `No existe el usuario ${key}`);
    return fromSupabase(row);
  }
  mongo();
  const doc = await User.findOne({ usuario: key }).lean();
  if (!doc) throw httpError(404, `No existe el usuario ${key}`);
  return fromMongo(doc);
};

const create = async (ctx, body) => {
  const hash = await bcrypt.hash(body.password, 10);
  const data = {
    usuario: body.usuario.toUpperCase().trim(),
    nombre: body.nombre.trim(),
    apellido: body.apellido.trim(),
    email: body.email.toLowerCase().trim(),
    rol: body.rol || 'TRADER'
  };
  if (ctx.dbServer === 'Supabase') {
    const dup = sbCheck(await sb().from(TABLE).select('usuario').eq('usuario', data.usuario));
    if (dup.length) throw httpError(409, 'Ya existe un usuario con ese usuario o email');
    const row = sbCheck(await sb().from(TABLE).insert([{
      mongo_id: new mongoose.Types.ObjectId().toString(),
      ...data,
      password_hash: hash,
      activo: body.activo !== false,
      eliminado: false,
      reguser: ctx.user
    }]).select('*').single());
    return fromSupabase(row);
  }
  mongo();
  const dup = await User.findOne({ $or: [{ usuario: data.usuario }, { email: data.email }] }).lean();
  if (dup) throw httpError(409, 'Ya existe un usuario con ese usuario o email');
  const detail = newDetailRow(ctx.user);
  detail.ACTIVED = body.activo !== false;
  const doc = await User.create({ ...data, password: hash, DETAIL_ROW: detail });
  return fromMongo(doc.toObject());
};

const update = async (ctx, usuario, body) => {
  const key = String(usuario).toUpperCase();
  const changes = {};
  ['nombre', 'apellido', 'rol'].forEach((f) => { if (body[f] !== undefined) changes[f] = String(body[f]).trim(); });
  if (body.email !== undefined) changes.email = String(body.email).toLowerCase().trim();
  const hash = body.password ? await bcrypt.hash(body.password, 10) : null;

  if (ctx.dbServer === 'Supabase') {
    const row = { ...changes };
    if (hash) row.password_hash = hash;
    if (body.activo !== undefined) row.activo = Boolean(body.activo);
    const data = sbCheck(await sb().from(TABLE).update(row).eq('usuario', key).select('*'));
    if (!data.length) throw httpError(404, `No existe el usuario ${key}`);
    return fromSupabase(data[0]);
  }
  mongo();
  const doc = await User.findOne({ usuario: key });
  if (!doc) throw httpError(404, `No existe el usuario ${key}`);
  if (changes.email && changes.email !== doc.email && await User.exists({ email: changes.email })) {
    throw httpError(409, 'Ya existe un usuario con ese email');
  }
  Object.assign(doc, changes);
  if (hash) doc.password = hash;
  const detail = doc.DETAIL_ROW ? doc.DETAIL_ROW.toObject() : newDetailRow(ctx.user);
  if (body.activo !== undefined) detail.ACTIVED = Boolean(body.activo);
  const holder = { DETAIL_ROW: detail };
  pushRegistry(holder, ctx.user);
  doc.DETAIL_ROW = holder.DETAIL_ROW;
  await doc.save();
  return fromMongo(doc.toObject());
};

// type = logical (borrado logico) | physical (se elimina el registro)
const remove = async (ctx, usuario, type = 'logical') => {
  const key = String(usuario).toUpperCase();
  if (key === String(ctx.user).toUpperCase()) throw httpError(400, 'No puede eliminar su propio usuario');
  const physical = type === 'physical';

  if (ctx.dbServer === 'Supabase') {
    const q = physical
      ? sb().from(TABLE).delete().eq('usuario', key).select('*')
      : sb().from(TABLE).update({ eliminado: true, activo: false }).eq('usuario', key).select('*');
    const data = sbCheck(await q);
    if (!data.length) throw httpError(404, `No existe el usuario ${key}`);
    return { usuario: key, type };
  }
  mongo();
  if (physical) {
    const r = await User.deleteOne({ usuario: key });
    if (!r.deletedCount) throw httpError(404, `No existe el usuario ${key}`);
    return { usuario: key, type };
  }
  const doc = await User.findOne({ usuario: key });
  if (!doc) throw httpError(404, `No existe el usuario ${key}`);
  const holder = { DETAIL_ROW: doc.DETAIL_ROW ? doc.DETAIL_ROW.toObject() : newDetailRow(ctx.user) };
  holder.DETAIL_ROW.ACTIVED = false;
  holder.DETAIL_ROW.DELETED = true;
  pushRegistry(holder, ctx.user);
  doc.DETAIL_ROW = holder.DETAIL_ROW;
  await doc.save();
  return { usuario: key, type };
};

module.exports = { list, getOne, create, update, remove };
