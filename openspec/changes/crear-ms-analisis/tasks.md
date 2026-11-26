# Tasks

## 1. Implementacion

- [x] 1.1 Crear el modulo `market-analysis` (modelo, esquemas, servicio y rutas); verificar con `npm run test:rutas`
- [x] 1.2 Crear el modulo `trade-validations` con la regla de resultado; verificar con `npm run test:rutas`
- [x] 1.3 Crear `src/app.js` e `index.js` (puerto 3023) y registrar el servicio en el gateway; verificar `GET http://localhost:3023/health`

## 2. Pruebas

- [x] 2.1 Prueba unitaria de la regla de resultado de validaciones; `npm run test:unit`

## 3. Monitoreo

- [x] 3.1 Agregar ms-analisis a Prometheus; verificar el target UP

## Workflow follow-up

- Ejecutar `openspec validate crear-ms-analisis --strict` y despues `openspec archive crear-ms-analisis`
