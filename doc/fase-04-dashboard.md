# Fase 4: Dashboard

## Estado

- **Estado de la fase:** Aprobada por el equipo.
- **Objetivo:** Calcular y mostrar ingresos, gastos, saldo e indicadores.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
node --check js/dashboard.js
node --check js/app.js
```

## Archivos creados o modificados

- `index.html`
- `css/components.css`
- `css/responsive.css`
- `js/dashboard.js`
- `js/app.js`

## Funcionalidades implementadas

- Totales de ingresos, gastos y saldo calculados desde movimientos almacenados.
- Indicadores de cantidad de movimientos, tasa de ahorro y mayor gasto.
- Grafico de distribucion entre ingresos y gastos.
- Grafico de gastos agrupados por categoria.
- Actualizacion automatica despues de crear, editar o eliminar movimientos.

## Verificacion

- Los archivos JavaScript de la fase superaron `node --check`.
- Con ingresos de 1000, gastos de 300 y saldo de 700, el Dashboard mostro:
  - Tres movimientos.
  - Tasa de ahorro de 70%.
  - Mayor gasto de 200.
- Al registrar un gasto de 50, los gastos aumentaron a 350, el saldo disminuyo a 650 y el contador paso a cuatro movimientos.
- Chart.js cargo correctamente y genero ambos lienzos del Dashboard.
- Los valores coinciden con los movimientos existentes en localStorage.

## Estado final

- **Clasificacion:** Aprobada por el equipo.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 5.
