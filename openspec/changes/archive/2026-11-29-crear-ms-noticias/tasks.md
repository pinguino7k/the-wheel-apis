# Tasks

## 1. Implementacion

- [x] 1.1 Crear `shared/middlewares/validate.js` (valida body y query con zod y responde 400 con la lista de errores); verificar con prueba unitaria
- [x] 1.2 Crear el modulo `news-sentiment` con modelo, esquemas, servicio y rutas en la estructura propuesta; verificar que `npm run test:rutas` pasa
- [x] 1.3 Agregar la API `GET /news-sentiment/blocking/:symbol` al modulo y al catalogo; verificar en `/api-docs`
- [x] 1.4 Crear `src/app.js` e `index.js` del microservicio con `createServiceApp` (puerto 3025); verificar `GET http://localhost:3025/health`
- [x] 1.5 Registrar ms-noticias en `shared/config/services.js` para que el gateway lo enrute; verificar `GET http://localhost:3020/api/v1/news-sentiment`

## 2. Pruebas

- [x] 2.1 Pruebas unitarias de la regla de earnings y de la validacion (Jest con mocks); `npm run test:unit`
- [x] 2.2 Contrato Pact entre la PWA (consumidor) y ms-noticias (proveedor); `npm run test:contract`

## 3. Monitoreo

- [x] 3.1 Exponer `/metrics` y agregar ms-noticias a `monitoring/prometheus/prometheus.yml`; verificar el target UP en Prometheus

## Workflow follow-up

- Ejecutar `openspec validate crear-ms-noticias --strict` y despues `openspec archive crear-ms-noticias`
