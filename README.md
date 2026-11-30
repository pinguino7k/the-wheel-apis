# The Wheel - Microservicios

Sistema de microservicios REST para gestionar la estrategia de opciones **The Wheel**
(Cash-Secured Put → Asignacion → Covered Call → Called away) del modulo Inversiones del
sistema del grupo. Laboratorio de Servicios Web, Instituto Tecnologico de Tepic.

Solo opera con cuentas **paper** (Alpaca y Webull). Nunca con capital real.

## Arquitectura

```
                    PWA (React + Vite, instalable)
                               │
                    API Gateway :3020  (proxy, rate limiting, analitica de uso,
                               │        health agregado, Swagger, sirve la PWA)
   ┌──────────────┬────────────┼─────────────┬──────────────┬──────────────────┐
ms-usuarios   ms-ciclos   ms-analisis    ms-indices    ms-noticias   ms-configuracion
  :3021         :3022       :3023          :3024          :3025           :3026
 MANUAL        MANUAL        IA             IA             IA            MANUAL
   └──────────────┴────── shared/ (nucleo comun) ─────────┴──────────────┘
                     MongoDB Atlas  |  Supabase (PostgreSQL)
```

| Microservicio | Rutas `/api/v1` | Origen | Estructura |
|---|---|---|---|
| ms-usuarios | `/auth` | MANUAL | capas tecnicas |
| ms-ciclos | `/active-wheels` | MANUAL | capas tecnicas |
| ms-analisis | `/market-analysis`, `/trade-validations` | IA (OpenSpec) | modular por dominio |
| ms-indices | `/market-indices` | IA (OpenSpec) | modular por dominio |
| ms-noticias | `/news-sentiment` | IA (OpenSpec) | modular por dominio |
| ms-configuracion | `/wheel-config` | MANUAL | capas tecnicas |

`npm run listar:origen` imprime esta tabla, el numero de APIs de cada origen y el arbol de
las dos estructuras. Cada archivo indica su origen en la primera linea (`// Origen: IA (OpenSpec change ...)`
o `// Origen: MANUAL`).

### Optimizaciones manuales

| Microservicio | Optimizacion |
|---|---|
| ms-ciclos | Paginacion en la base (`?page&limit`), proyeccion de campos (`?fields=`), indice compuesto symbol/phase/status |
| ms-usuarios | Limite de 5 intentos fallidos de login por minuto (fuerza bruta) |
| ms-configuracion | Cache en memoria de 60 s para GET (encabezado `X-Cache`), se limpia en cada cambio |
| todos (shared) | helmet, compresion gzip, logs JSON (pino), metricas Prometheus, health check |
| gateway | Rate limiting por IP, analitica de uso por usuario/endpoint, health agregado |

## Spec Driven Development (OpenSpec)

```
openspec/
  config.yaml                constitucion del proyecto (regla: si la estructura no es optima, la IA genera la suya)
  specs/                     specificaciones vigentes (las MANUAL se escribieron a mano)
  changes/                   crear-ms-noticias, crear-ms-indices, crear-ms-analisis (proposal, design, specs, tasks)
```

```bash
npm run openspec:lista                        # changes y su avance
npx openspec show crear-ms-noticias           # ver un change
npm run openspec:validar                      # valida todo en modo estricto
npx openspec archive crear-ms-noticias -y     # archiva y pasa sus specs a openspec/specs
```

## Ejecucion

1. `npm install`
2. Copiar `.env.example` como `.env` y llenar MongoDB Atlas, Supabase y `JWT_SECRET`.
3. `npm run dev` levanta el gateway y los 6 microservicios.
4. PWA: `npm run pwa:dev` (http://localhost:5173) o `npm run pwa:build` para que el gateway la sirva en http://localhost:3020.
   - Vistas: Usuarios (CRUD REST hacia ms-usuarios, `/api/v1/users`), Login (validación y elección de BD), Ciclos (CRUD REST hacia ms-ciclos) y Configuración (GraphQL).
   - La vista Configuración (GraphQL) usa la API GraphQL de la actividad anterior: en esa carpeta ejecutar `npm run dev` (puerto 4000). La PWA la consume en `/graphql` (proxy de Vite o del gateway; variable `GRAPHQL_URL`).
5. Swagger con las 153 APIs: http://localhost:3020/api-docs

## Pruebas

| Tipo | Herramienta | Comando |
|---|---|---|
| Unitarias (mocks) | Jest | `npm run test:unit` |
| Integracion (API + BD) | Jest + Supertest (Supabase simulado y MongoDB Atlas real con `MONGO_TEST_URI`) | `npm run test:integration` |
| Contrato | Pact (PWA → ms-noticias) | `npm run test:contract` |
| Funcionales / E2E | Postman + Newman | `npm run test:e2e` |
| Carga | k6 | `npm run test:carga` |
| Estres | k6 | `npm run test:estres` |
| Seguridad | OWASP ZAP (Docker) y npm audit | `npm run test:seguridad` / `npm run test:seguridad:deps` |
| Smoke | script Node | `npm run test:smoke` |
| Regresion | GitHub Actions (`.github/workflows/regresion.yml`) | `npm run test:regresion` |

## Monitoreo

`npm run monitor:up` levanta con Docker:

| Herramienta | URL | Uso |
|---|---|---|
| Prometheus | http://localhost:9090 | metricas y alertas por umbral (`monitoring/prometheus/alertas.yml`) |
| Grafana | http://localhost:3000 (admin / thewheel) | dashboard "The Wheel - Microservicios" |
| Loki | via Grafana | logging centralizado de los 7 procesos |
| Uptime Kuma | http://localhost:3001 | health checks / uptime |

Ademas: Sentry (error tracking y APM, con `SENTRY_DSN`), monitoreo sintetico
(`npm run monitor:sintetico`) y analitica de uso del gateway (`GET /usage`).
