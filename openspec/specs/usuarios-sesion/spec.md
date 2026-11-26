# usuarios-sesion Specification

## Purpose

Inicio de sesion de The Wheel (microservicio ms-usuarios, origen MANUAL): valida al usuario en la base elegida (MongoDB o Supabase) y emite el token que usan los demas microservicios.

## Requirements

### Requirement: Inicio de sesion con eleccion de base de datos
El sistema SHALL validar `email` y `password` en la base indicada en `dbServer` (MongoDB o Supabase) y SHALL regresar un JWT que incluye el usuario, su rol y la base elegida.

#### Scenario: Credenciales correctas
- **WHEN** se envia `POST /api/v1/auth/login` con credenciales validas y `dbServer = "MongoDB"`
- **THEN** el sistema responde 200 con el token y `user.dbServer = "MongoDB"`

#### Scenario: Credenciales incorrectas
- **WHEN** la contrasena no coincide
- **THEN** el sistema responde 401 sin indicar cual dato fue incorrecto

#### Scenario: Base no valida
- **WHEN** `dbServer` no es MongoDB ni Supabase
- **THEN** el sistema responde 400

### Requirement: Limite de intentos de inicio de sesion
El sistema SHALL limitar los intentos fallidos de inicio de sesion a 5 por minuto por IP y correo.

#### Scenario: Fuerza bruta
- **WHEN** se hacen 6 intentos fallidos en menos de un minuto con el mismo correo
- **THEN** el sexto intento responde 429
