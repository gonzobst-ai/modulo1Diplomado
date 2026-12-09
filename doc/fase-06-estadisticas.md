# Fase 6: Estadisticas

## Estado

- **Estado de la fase:** Aprobada por el equipo.
- **Objetivo:** Generar graficos y reportes estadisticos con Chart.js.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
node --check js/statistics.js
node --check js/app.js
```

## Archivos creados o modificados

- `index.html`
- `css/components.css`
- `css/responsive.css`
- `js/statistics.js`
- `js/app.js`

## Funcionalidades implementadas

- Filtros de periodo por fechas.
- Resumen de ingresos, gastos y saldo para el periodo seleccionado.
- Grafico de gastos por categoria.
- Grafico comparativo de ingresos y gastos.
- Grafico de evolucion mensual.
- Boton para restablecer el periodo completo.
- Actualizacion automatica al cambiar movimientos.

## Verificacion

- Los archivos JavaScript de la fase superaron `node --check`.
- Con cinco movimientos de noviembre y diciembre se mostraron ingresos de 1800, gastos de 450 y saldo de 1350.
- El filtro de diciembre excluyo los movimientos de noviembre y mostro ingresos de 1000, gastos de 250 y saldo de 750.
- El boton de restablecimiento devolvio los totales completos.
- Se generaron los tres lienzos Chart.js: categoria, comparativo y evolucion mensual.

## Estado final

- **Clasificacion:** Aprobada por el equipo.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 7.
