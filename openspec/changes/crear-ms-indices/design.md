# Design

## Context

Igual que noticias, el codigo de indices estaba en las carpetas por capas del monolito. Ver proposal.md (Why).

## Goals / Non-Goals

**Goals:**
- Microservicio independiente con la misma estructura modular que ms-noticias.
- Consulta rapida de la foto mas reciente.

**Non-Goals:**
- Integrar proveedores de datos de mercado.

## Decisions

### Estructura propuesta
Se reutiliza la estructura modular por dominio definida en el change `crear-ms-noticias`, porque la estructura por capas no es la optima para un microservicio con un solo recurso:

```
services/ms-indices/
  index.js
  README.md
  src/
    app.js
    modules/
      market-indices/
        index.js
        market-indices.model.js
        market-indices.schema.js
        market-indices.service.js
        market-indices.routes.js
```

### Foto mas reciente
`latest` obtiene las fotos activas y elige la de mayor `date` en el servicio. Alternativa: ordenar en la base; se descarto porque el repositorio comun ordena por la llave y las fotos son pocas (una por dia).

## Risks / Trade-offs

- [Muchas fotos acumuladas con los anos] → Si crece, se agrega ordenamiento por fecha en el repositorio comun.
