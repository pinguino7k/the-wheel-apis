# Design

## Context

El codigo de noticias estaba repartido en cuatro carpetas por tipo (`models/`, `services/`, `controllers/`, `routes/`) del monolito, mezclado con los otros submodulos. Ya existe un nucleo comun en `shared/` (servicio base de CRUD, servicio de subdocumentos, repositorios MongoDB/Supabase, fabrica `createServiceApp`). Ver proposal.md (Why).

## Goals / Non-Goals

**Goals:**
- Microservicio independiente, con su propio puerto, logs, metricas y documentacion.
- Que todo el codigo de un recurso este en una sola carpeta y sea facil de mover a otro repositorio.
- Rechazar datos invalidos antes de llegar a la base de datos.

**Non-Goals:**
- Cambiar el modelo de datos o las tablas de Supabase.
- Cambiar los microservicios de origen MANUAL.

## Decisions

### Estructura propuesta
La estructura por capas tecnicas del monolito **no es la optima** para un microservicio: para cambiar una sola API hay que tocar cuatro carpetas y la capa de controladores solo reenvia llamadas a las fabricas de `shared/core/base.controller`. Se propone una estructura **modular por dominio** (vertical slice):

```
services/ms-noticias/
  index.js                       arranque (Sentry, conexiones, puerto)
  README.md
  src/
    app.js                       crea la app con createServiceApp y monta los modulos
    modules/
      news-sentiment/
        index.js                 expone { path, router } del modulo
        news-sentiment.model.js  modelo Mongoose y tabla de Supabase
        news-sentiment.schema.js esquemas de validacion (zod) de body y query
        news-sentiment.service.js reglas de negocio sobre el servicio base
        news-sentiment.routes.js rutas que enlazan validacion + handlers
```

- Se elimina la capa `controllers/`: las rutas usan directamente las fabricas de handlers de `shared/core/base.controller`. Alternativa considerada: conservar controladores por recurso; se descarto porque solo duplicaban lineas.
- Se agrega `*.schema.js` con zod y un middleware comun `shared/middlewares/validate.js`. Alternativa: validar solo con Mongoose; se descarto porque en Supabase la validacion ocurre despues y el error no indica todos los campos.

### Bloqueo por accion
`GET /blocking/:symbol` reutiliza `getAll` con los filtros `symbol` y `blocks_trading=true`, por lo que funciona igual en MongoDB y Supabase.

## Risks / Trade-offs

- [Dos estructuras distintas en el mismo repositorio] → El README del repositorio y el comentario "Origen" de cada archivo indican cual es cual.
- [El esquema zod y el modelo Mongoose pueden diferir] → Las pruebas unitarias cubren los casos de validacion de ambos.

## Migration Plan

1. Levantar ms-noticias en el puerto 3025.
2. El gateway enruta `/api/v1/news-sentiment` al nuevo servicio.
3. Rollback: apuntar `MS_NOTICIAS_URL` a una instancia anterior.
