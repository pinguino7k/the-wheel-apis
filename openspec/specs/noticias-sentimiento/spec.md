# noticias-sentimiento Specification

## Purpose

Registrar y consultar las noticias de las acciones de The Wheel con su sentimiento para bloquear la apertura de contratos durante eventos de alta volatilidad, como los reportes de resultados.

## Requirements

### Requirement: Consulta de noticias
El sistema SHALL regresar las noticias activas (sin borrado logico) y permitir filtrarlas por `symbol` y `blocks_trading`, con el formato `{ success, dbServer, message, count, data }`.

#### Scenario: Consulta filtrada por accion
- **WHEN** un usuario con token valido ejecuta `GET /api/v1/news-sentiment?symbol=ko`
- **THEN** el sistema responde 200 con las noticias de `KO` y `count` igual al numero de noticias

#### Scenario: Peticion sin token
- **WHEN** se ejecuta `GET /api/v1/news-sentiment` sin el encabezado Authorization
- **THEN** el sistema responde 401

### Requirement: Registro de noticias con validacion
El sistema SHALL validar que una noticia nueva tenga `published_at`, `source`, `headline` y `sentiment` con `score` entre -1 y 1 y `label` POSITIVE, NEUTRAL o NEGATIVE antes de guardarla, y SHALL crear su DETAIL_ROW de auditoria.

#### Scenario: Noticia valida
- **WHEN** se envia `POST /api/v1/news-sentiment` con todos los campos obligatorios
- **THEN** el sistema responde 201 con la noticia guardada y su DETAIL_ROW

#### Scenario: Noticia con datos invalidos
- **WHEN** se envia una noticia sin `headline` o con `sentiment.score` igual a 5
- **THEN** el sistema responde 400 y lista cada campo con error

### Requirement: Bloqueo por reporte de resultados
Una noticia cuyo evento sea un reporte de resultados (`event.is_earnings = true`) SHALL quedar con `blocks_trading = true` aunque el cliente envie otro valor.

#### Scenario: Noticia de earnings
- **WHEN** se registra una noticia con `event.is_earnings = true` y `blocks_trading = false`
- **THEN** la noticia se guarda con `blocks_trading = true`

### Requirement: Consulta de bloqueo por accion
El sistema SHALL responder en `GET /api/v1/news-sentiment/blocking/:symbol` si existe al menos una noticia activa que bloquee operar la accion, junto con esas noticias.

#### Scenario: Accion bloqueada
- **WHEN** existe una noticia activa de `AAPL` con `blocks_trading = true`
- **THEN** `GET /api/v1/news-sentiment/blocking/AAPL` responde 200 con `data.blocked = true` y la lista de noticias

#### Scenario: Accion libre
- **WHEN** no hay noticias activas que bloqueen `MSFT`
- **THEN** la respuesta es 200 con `data.blocked = false` y una lista vacia

### Requirement: Modificacion y borrado de noticias
El sistema SHALL modificar una o varias noticias, y SHALL eliminar con borrado logico (por defecto) o fisico (`type=physical`), dejando registro en DETAIL_ROW.

#### Scenario: Borrado logico
- **WHEN** se ejecuta `DELETE /api/v1/news-sentiment/:newsId`
- **THEN** la noticia queda con `ACTIVED = false` y `DELETED = true` y ya no aparece en la consulta general

#### Scenario: Noticia inexistente
- **WHEN** se ejecuta `PUT /api/v1/news-sentiment/:newsId` con un id que no existe
- **THEN** el sistema responde 404

### Requirement: Subdocumentos sentiment y event
El sistema SHALL permitir consultar, agregar, modificar y quitar los subdocumentos `sentiment` y `event`; `sentiment` es obligatorio y no se puede quitar.

#### Scenario: Quitar sentimiento
- **WHEN** se ejecuta `DELETE /api/v1/news-sentiment/:newsId/sentiment`
- **THEN** el sistema responde 400 porque el subdocumento es obligatorio

### Requirement: Salud y metricas del microservicio
El microservicio SHALL exponer `GET /health` con el estado de MongoDB y Supabase y `GET /metrics` en formato Prometheus.

#### Scenario: Servicio arriba
- **WHEN** al menos una base de datos esta conectada y se consulta `GET /health`
- **THEN** responde 200 con `status = UP`

#### Scenario: Sin bases de datos
- **WHEN** ninguna base de datos esta conectada
- **THEN** `GET /health` responde 503 con `status = DOWN`
