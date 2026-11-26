# ciclos-wheel Specification

## Purpose

Ciclos de la estrategia The Wheel (microservicio ms-ciclos, origen MANUAL): Cash-Secured Put, asignacion, Covered Call y cierre, con sus contratos, ordenes, historial de fases, capital, posicion y metricas.

## Requirements

### Requirement: Inicio del ciclo en fase CSP
Un ciclo nuevo SHALL iniciar en la fase CSP, SHALL generar su `wheel_id` (WHL-0000) si no se envia y SHALL registrar el primer elemento de `phase_history`.

#### Scenario: Abrir un ciclo
- **WHEN** se envia `POST /api/v1/active-wheels` con el simbolo, el broker y el contrato PUT
- **THEN** el sistema responde 201 con `phase = CSP` y un registro en `phase_history`

#### Scenario: Datos invalidos
- **WHEN** falta el broker
- **THEN** el sistema responde 400

### Requirement: Transiciones de fase validas
El sistema SHALL permitir solo las transiciones CSP -> ASSIGNED -> CC -> CLOSED (y CSP -> CLOSED si la PUT expira fuera del dinero) y SHALL agregar cada cambio a `phase_history`.

#### Scenario: Asignacion
- **WHEN** un ciclo en CSP cambia a ASSIGNED
- **THEN** se guarda la fase y el historial crece en uno

#### Scenario: Regreso no permitido
- **WHEN** un ciclo en ASSIGNED intenta regresar a CSP
- **THEN** el sistema responde 400

### Requirement: Consulta paginada y con campos seleccionados
El sistema SHALL aceptar en `GET /api/v1/active-wheels` los parametros `page`, `limit` (maximo 100) y `fields` para regresar solo una pagina y solo los campos pedidos.

#### Scenario: Tablero de la PWA
- **WHEN** se consulta `GET /api/v1/active-wheels?fields=wheel_id,phase&limit=5&page=1`
- **THEN** la respuesta trae como maximo 5 ciclos con solo `wheel_id` y `phase`

#### Scenario: Sin token
- **WHEN** se consulta sin token
- **THEN** el sistema responde 401
