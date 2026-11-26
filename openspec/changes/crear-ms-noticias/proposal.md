# Proposal

## Why

Las APIs de noticias y sentimiento vivian dentro del monolito Express junto con los otros cinco submodulos. Una falla o un pico de consumo en noticias (que se consultan antes de abrir cada contrato) afectaba a todo el sistema. Se separan en el microservicio **ms-noticias**, generado con IA a partir de esta especificacion (origen: IA).

## What Changes

- Nuevo microservicio `services/ms-noticias` (puerto 3025) que atiende `/api/v1/news-sentiment` detras del gateway; las rutas publicas no cambian.
- La IA propone una estructura modular por dominio (ver design.md) en lugar de la estructura por capas tecnicas del monolito.
- Validacion de entrada (body y query) antes de llegar al servicio, con respuesta 400 que lista los campos con error.
- Nueva API `GET /news-sentiment/blocking/:symbol` que responde si hay noticias que bloquean abrir contratos para una accion (la usa el motor de confluencia y la PWA).
- GET /health, GET /metrics y /api-docs propios del microservicio.
- Fuera del alcance: consumo de APIs externas de noticias (Alpha Vantage) y analisis automatico de sentimiento; los microservicios MANUAL no se tocan.

## Capabilities

### New Capabilities
- `noticias-sentimiento`: registro y consulta de noticias con su sentimiento, evento de resultados (earnings) y regla de bloqueo de operaciones.

### Modified Capabilities

## Impact

- Codigo: `services/ms-noticias/**`, `shared/middlewares/validate.js`, `shared/docs/catalog.js` (nueva API), `gateway` (ruta hacia ms-noticias).
- Dependencias: `zod` para la validacion de esquemas.
- Bases de datos: sin cambios (coleccion `news_sentiment` y tabla `zt_news_sentiment`).
