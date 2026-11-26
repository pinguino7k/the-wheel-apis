# Proposal

## Why

Los indices de mercado (SPX, NDX, DJI y VIX) son la regla de mitigacion de riesgo de The Wheel: con VIX alto no se abren contratos. Esta consulta se hace antes de cada operacion, por lo que se separa en el microservicio **ms-indices** para escalarlo y monitorearlo por su cuenta. Se genera con IA a partir de esta especificacion (origen: IA).

## What Changes

- Nuevo microservicio `services/ms-indices` (puerto 3024) que atiende `/api/v1/market-indices` detras del gateway; las rutas publicas no cambian.
- Estructura modular por dominio igual a la de ms-noticias (ver design.md).
- Validacion de entrada con esquemas antes del servicio.
- Nueva API `GET /market-indices/latest` con la foto mas reciente, su nivel de riesgo y si se permite operar (la consumen el motor de confluencia y la PWA).
- Fuera del alcance: descarga automatica de cotizaciones desde Alpaca o Alpha Vantage.

## Capabilities

### New Capabilities
- `indices-mercado`: registro y consulta de las fotos diarias de indices con el calculo del nivel de riesgo a partir del VIX.

### Modified Capabilities

## Impact

- Codigo: `services/ms-indices/**`, `shared/docs/catalog.js`, mapa de servicios del gateway.
- Bases de datos: sin cambios (coleccion `market_indices` y tabla `zt_market_indices`).
