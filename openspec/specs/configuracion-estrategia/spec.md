# configuracion-estrategia Specification

## Purpose

Reglas de la estrategia (microservicio ms-configuracion, origen MANUAL): delta objetivo, dias al vencimiento, filtros, riesgo y brokers, por accion o globales.

## Requirements

### Requirement: Rango de dias al vencimiento valido
El sistema SHALL rechazar una configuracion cuyo `dte_min` sea mayor que `dte_max`.

#### Scenario: Rango invertido
- **WHEN** se envia una configuracion con `dte_min = 50` y `dte_max = 20`
- **THEN** el sistema responde 400

#### Scenario: Rango correcto
- **WHEN** se envia `dte_min = 20` y `dte_max = 45`
- **THEN** el sistema responde 201

### Requirement: Cache de consultas
El sistema SHALL responder desde cache las consultas GET repetidas durante 60 segundos (encabezado `X-Cache: HIT`) y SHALL limpiar la cache con cualquier POST, PUT o DELETE.

#### Scenario: Consulta repetida
- **WHEN** se consulta dos veces `GET /api/v1/wheel-config` en menos de 60 segundos
- **THEN** la segunda respuesta trae `X-Cache: HIT`

#### Scenario: Cambio de configuracion
- **WHEN** se modifica una configuracion y despues se consulta
- **THEN** la respuesta trae `X-Cache: MISS` con los datos nuevos
