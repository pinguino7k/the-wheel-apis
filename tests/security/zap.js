// Prueba de seguridad con OWASP ZAP (Docker): escanea las APIs del gateway a partir
// del documento OpenAPI, autenticado con un token real. Uso: npm run test:seguridad
// Requiere Docker Desktop y los microservicios corriendo (npm run dev).
require('dotenv').config({ quiet: true });
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');

const PORT = process.env.PORT || 3020;
const reportsDir = path.resolve(__dirname, 'reports');
fs.mkdirSync(reportsDir, { recursive: true });

(async () => {
  const res = await fetch(`http://localhost:${PORT}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.SMOKE_EMAIL || 'mariajose@thewheel.mx', password: process.env.SMOKE_PASSWORD || 'TheWheel2026', dbServer: process.env.SMOKE_DB || 'MongoDB' })
  });
  if (res.status !== 200) {
    console.error('No se pudo iniciar sesion. Levanta los microservicios con npm run dev');
    process.exit(1);
  }
  const { token } = (await res.json()).data;
  const target = `http://host.docker.internal:${PORT}`;
  const zapOptions = [
    '-config replacer.full_list(0).description=auth',
    '-config replacer.full_list(0).enabled=true',
    '-config replacer.full_list(0).matchtype=REQ_HEADER',
    '-config replacer.full_list(0).matchstr=Authorization',
    '-config replacer.full_list(0).regex=false',
    `-config replacer.full_list(0).replacement=Bearer ${token}`
  ].join(' ');
  const args = ['run', '--rm', '-t', '-v', `${reportsDir}:/zap/wrk:rw`, 'ghcr.io/zaproxy/zaproxy:stable',
    'zap-api-scan.py', '-t', `${target}/api-docs.json`, '-f', 'openapi', '-O', target,
    '-r', 'zap-reporte.html', '-J', 'zap-reporte.json', '-I', '-z', zapOptions];
  console.log('Ejecutando OWASP ZAP (puede tardar varios minutos)...');
  const run = spawnSync('docker', args, { stdio: 'inherit', shell: false });
  console.log(`\nReporte: ${path.join(reportsDir, 'zap-reporte.html')}`);
  process.exit(run.status || 0);
})();
