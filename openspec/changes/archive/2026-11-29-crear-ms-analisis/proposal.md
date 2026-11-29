# Proposal

## Why

El analisis tecnico y financiero de cada accion y las validaciones previas a operar (los cuatro filtros de The Wheel) forman el dominio de **analisis**. Se separan del monolito en el microservicio **ms-analisis**, que mas adelante alojara los cores de elegibilidad y el motor de confluencia. Se genera con IA a partir de esta especificacion (origen: IA).

## What Changes

- Nuevo microservicio `services/ms-analisis` (puerto 3023) que atiende `/api/v1/market-analysis` y `/api/v1/trade-validations` detras del gateway; las rutas publicas no cambian.
- Estructura modular por dominio con dos modulos (ver design.md).
- Validacion de entrada con esquemas antes del servicio.
- Fuera del alcance: calculo automatico de indicadores (RSI, SMA/EMA) desde las barras de Alpaca; se hara en el change de los cores.

## Capabilities

### New Capabilities
- `analisis-mercado`: registro y consulta del analisis tecnico y financiero de cada accion.
- `validaciones-operacion`: registro de la revision de los cuatro filtros (tecnico, financiero, indices y noticias) antes de abrir un contrato y su resultado.

### Modified Capabilities

## Impact

- Codigo: `services/ms-analisis/**`, mapa de servicios del gateway.
- Bases de datos: sin cambios (colecciones `market_analysis`, `trade_validations` y sus tablas).
