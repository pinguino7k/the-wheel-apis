# Design

## Context

Analisis y validaciones estaban en las carpetas por capas del monolito. Ver proposal.md (Why).

## Goals / Non-Goals

**Goals:**
- Un microservicio de dominio con dos modulos independientes.
- Dejar el lugar donde vivira el motor de confluencia.

**Non-Goals:**
- Implementar los cores de elegibilidad en este change.

## Decisions

### Estructura propuesta
Se usa la estructura modular por dominio de `crear-ms-noticias`; con dos recursos se ve mejor la ventaja: cada modulo es una carpeta autocontenida que se puede mover a su propio servicio sin tocar el otro.

```
services/ms-analisis/
  index.js
  README.md
  src/
    app.js
    modules/
      market-analysis/      model, schema, service, routes, index
      trade-validations/    model, schema, service, routes, index
```

## Risks / Trade-offs

- [Dos recursos en un mismo proceso] → Si validaciones crece con el motor de confluencia se separa en su propio servicio moviendo su carpeta.
