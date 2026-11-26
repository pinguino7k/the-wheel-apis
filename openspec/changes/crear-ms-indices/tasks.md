# Tasks

## 1. Implementacion

- [x] 1.1 Crear el modulo `market-indices` (modelo, esquemas, servicio y rutas); verificar con `npm run test:rutas`
- [x] 1.2 Agregar `GET /market-indices/latest` al modulo y al catalogo; verificar en `/api-docs`
- [x] 1.3 Crear `src/app.js` e `index.js` (puerto 3024) y registrar el servicio en el gateway; verificar `GET http://localhost:3024/health`

## 2. Pruebas

- [x] 2.1 Prueba unitaria del calculo de riesgo con el VIX; `npm run test:unit`

## 3. Monitoreo

- [x] 3.1 Agregar ms-indices a Prometheus; verificar el target UP

## Workflow follow-up

- Ejecutar `openspec validate crear-ms-indices --strict` y despues `openspec archive crear-ms-indices`
