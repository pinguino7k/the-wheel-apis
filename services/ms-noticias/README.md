# ms-noticias

Origen: **IA** (OpenSpec change `crear-ms-noticias`, ver `openspec/changes/crear-ms-noticias/` o `openspec/changes/archive/`).

- Puerto: 3025 (detras del gateway en http://localhost:3020)
- Rutas: `/api/v1/news-sentiment`
- Salud: `GET http://localhost:3025/health` | Metricas: `GET /metrics` | Swagger: `/api-docs`

## Estructura propuesta por la IA (modular por dominio)

Cada recurso vive en una sola carpeta `src/modules/<recurso>/` con su modelo, esquemas de
validacion (zod), servicio y rutas. No hay capa de controladores: las rutas usan las fabricas
de handlers de `shared/core/base.controller`. La justificacion esta en el `design.md` del change.

Arranque individual: `npm run start:noticias`
