# indices-mercado Specification

## Purpose

Registrar las fotos diarias de los indices de mercado y calcular el nivel de riesgo para decidir si The Wheel puede abrir contratos ese dia.

## Requirements

### Requirement: Calculo del nivel de riesgo
Al guardar una foto de indices el sistema SHALL calcular `risk_level` a partir del cierre del VIX (LOW menor a 20, MEDIUM de 20 a 29.99, HIGH 30 o mas) y SHALL poner `trading_allowed = false` cuando el riesgo sea HIGH.

#### Scenario: VIX alto
- **WHEN** se registra una foto con el VIX en 32
- **THEN** se guarda con `risk_level = HIGH` y `trading_allowed = false`

#### Scenario: Foto sin indices
- **WHEN** se envia `POST /api/v1/market-indices` con el arreglo `indices` vacio
- **THEN** el sistema responde 400

### Requirement: Foto mas reciente
El sistema SHALL regresar en `GET /api/v1/market-indices/latest` la foto activa con la fecha mas reciente.

#### Scenario: Hay registros
- **WHEN** existen fotos del 10 y del 11 de noviembre
- **THEN** la respuesta es 200 con la foto del 11 de noviembre

#### Scenario: Sin registros
- **WHEN** no existe ninguna foto activa
- **THEN** la respuesta es 404

### Requirement: CRUD de fotos e indices
El sistema SHALL consultar, crear (uno o varios), modificar (uno o varios) y eliminar (logico o fisico) las fotos de indices, y SHALL administrar el subdocumento arreglo `indices` por su `symbol`.

#### Scenario: Agregar un indice a la foto
- **WHEN** se envia `POST /api/v1/market-indices/:indexId/indices` con `{ symbol: "DJI", close: 44000 }`
- **THEN** el sistema responde 201 y el indice queda en el arreglo

#### Scenario: Sin token
- **WHEN** se consulta `GET /api/v1/market-indices` sin token
- **THEN** el sistema responde 401

### Requirement: Salud y metricas del microservicio
El microservicio SHALL exponer `GET /health` y `GET /metrics`.

#### Scenario: Servicio arriba
- **WHEN** hay al menos una base de datos conectada
- **THEN** `GET /health` responde 200 con `status = UP`

#### Scenario: Sin bases de datos
- **WHEN** ninguna base esta conectada
- **THEN** `GET /health` responde 503
