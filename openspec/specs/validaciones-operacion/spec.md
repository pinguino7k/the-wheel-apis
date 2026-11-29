# validaciones-operacion Specification

## Purpose

Registrar la revision de los cuatro filtros de The Wheel antes de abrir un contrato y dejar el resultado aprobado o rechazado con su motivo.

## Requirements

### Requirement: Resultado de la validacion
Cuando los cuatro filtros (`technical`, `financial`, `indices`, `news`) tengan `passed`, el sistema SHALL calcular `result = APPROVED` solo si todos pasaron y `REJECTED` en otro caso, con el motivo que lista los filtros no aprobados.

#### Scenario: Un filtro rechazado
- **WHEN** se registra una validacion con `checks.news.passed = false` y los demas en true
- **THEN** se guarda con `result = REJECTED` y `reason = "Filtros no aprobados: news"`

#### Scenario: Fase no valida
- **WHEN** se envia `requested_phase = "ASSIGNED"`
- **THEN** el sistema responde 400 porque solo se aceptan CSP o CC

### Requirement: Consulta y mantenimiento de validaciones
El sistema SHALL consultar (filtrando por `symbol`, `result` y `wheel_id`), crear, modificar y eliminar las validaciones, y SHALL administrar el subdocumento obligatorio `checks`.

#### Scenario: Consulta de rechazadas
- **WHEN** se ejecuta `GET /api/v1/trade-validations?result=rejected`
- **THEN** el sistema responde 200 solo con las validaciones rechazadas

#### Scenario: Sin token
- **WHEN** se consulta sin token
- **THEN** el sistema responde 401
