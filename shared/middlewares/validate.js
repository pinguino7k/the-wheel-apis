// Origen: IA (OpenSpec change crear-ms-noticias)
// Middleware de validacion con zod: revisa body y query antes de llegar al servicio
// y responde 400 con la lista de campos que tienen error.
const formatIssues = (issues, where) => issues.map((i) => ({
  where,
  field: i.path.join('.') || '(raiz)',
  message: i.message
}));

/**
 * @param {{ body?: import('zod').ZodType, query?: import('zod').ZodType }} schemas
 */
const validate = (schemas = {}) => (req, res, next) => {
  const errors = [];
  if (schemas.body) {
    const r = schemas.body.safeParse(req.body);
    if (!r.success) errors.push(...formatIssues(r.error.issues, 'body'));
  }
  if (schemas.query) {
    const r = schemas.query.safeParse(req.query);
    if (!r.success) errors.push(...formatIssues(r.error.issues, 'query'));
  }
  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Datos de entrada no validos', errors });
  }
  return next();
};

module.exports = { validate };
