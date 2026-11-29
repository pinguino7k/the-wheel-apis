# analisis-mercado Specification

## Purpose

Guardar el analisis tecnico (RSI, medias moviles, soporte) y financiero (P/E, EPS, capitalizacion) de cada accion para elegir el strike y confirmar la calidad de la empresa.

## Requirements

### Requirement: Registro de analisis
El sistema SHALL guardar un analisis con `symbol`, `date`, `technical` (con `close`, `rsi14` entre 0 y 100 y `signal`) y `financial` (con `pe_ratio` y `rating`), y SHALL crear su DETAIL_ROW.

#### Scenario: Analisis valido
- **WHEN** se envia `POST /api/v1/market-analysis` con los datos obligatorios
- **THEN** el sistema responde 201 con el analisis guardado

#### Scenario: RSI fuera de rango
- **WHEN** se envia un analisis con `technical.rsi14 = 150`
- **THEN** el sistema responde 400 indicando el campo con error

### Requirement: Consulta y mantenimiento de analisis
El sistema SHALL consultar (filtrando por `symbol`), modificar y eliminar (logico o fisico) los analisis, y SHALL administrar los subdocumentos `instrument`, `technical` y `financial`.

#### Scenario: Consulta por accion
- **WHEN** se ejecuta `GET /api/v1/market-analysis?symbol=KO` con token
- **THEN** el sistema responde 200 solo con los analisis de KO

#### Scenario: Analisis inexistente
- **WHEN** se consulta un id que no existe
- **THEN** el sistema responde 404
