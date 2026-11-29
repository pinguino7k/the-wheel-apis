// Origen: MANUAL
// Evidencia de que APIs se implementaron con IA (OpenSpec) y cuales a mano.
// Lee el mapa de microservicios, el catalogo de APIs y el comentario "Origen" de cada archivo.
// Uso: npm run listar:origen            -> resumen
//      npm run listar:origen -- --apis  -> ademas lista cada API con su origen
const fs = require('fs');
const path = require('path');
const { SERVICES } = require('../shared/config/services');
const { buildEndpoints } = require('../shared/docs/catalog');

const ROOT = path.resolve(__dirname, '..');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
  const p = path.join(dir, d.name);
  return d.isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
});
const originOf = (file) => {
  const m = fs.readFileSync(file, 'utf8').match(/^\/\/ Origen: (IA|MANUAL)(?: \(OpenSpec change ([\w-]+)\))?/m);
  return m ? { origin: m[1], change: m[2] || '' } : { origin: '?', change: '' };
};
const tree = (dir, prefix = '') => fs.readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.name !== 'node_modules')
  .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name))
  .flatMap((d, i, arr) => {
    const last = i === arr.length - 1;
    const line = `${prefix}${last ? '└── ' : '├── '}${d.name}${d.isDirectory() ? '/' : ''}`;
    return d.isDirectory() ? [line, ...tree(path.join(dir, d.name), prefix + (last ? '    ' : '│   '))] : [line];
  });

const endpoints = buildEndpoints();
const rows = SERVICES.map((s) => {
  const dir = path.join(ROOT, 'services', s.name);
  const files = walk(dir);
  const changes = [...new Set(files.map((f) => originOf(f).change).filter(Boolean))];
  const apis = endpoints.filter((e) => s.routes.some((r) => e.path.startsWith(r))).length;
  return {
    microservicio: s.name,
    puerto: s.port,
    origen: s.origin,
    estructura: s.origin === 'IA' ? 'modular por dominio' : 'capas tecnicas',
    archivos: files.length,
    apis,
    change_openspec: changes.join(', ') || '-'
  };
});

console.log('\nOrigen de los microservicios de The Wheel\n');
console.table(rows);
const total = (o) => rows.filter((r) => r.origen === o).reduce((s, r) => s + r.apis, 0);
console.log(`APIs implementadas con IA (OpenSpec): ${total('IA')}`);
console.log(`APIs desarrolladas/optimizadas a mano: ${total('MANUAL')}`);
console.log(`Total: ${endpoints.length} APIs\n`);

['ms-ciclos', 'ms-noticias'].forEach((name) => {
  const s = SERVICES.find((x) => x.name === name);
  console.log(`Estructura ${s.origin} (${name}):`);
  console.log(`${name}/\n${tree(path.join(ROOT, 'services', name)).join('\n')}\n`);
});

if (process.argv.includes('--apis')) {
  endpoints.forEach((e) => {
    const s = SERVICES.find((x) => x.routes.some((r) => e.path.startsWith(r)));
    console.log(`${s.origin.padEnd(6)} ${s.name.padEnd(17)} ${e.method.padEnd(6)} /api/v1${e.path}`);
  });
}
