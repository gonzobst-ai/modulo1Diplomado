# Fase 5: Presupuestos

## Estado

- **Estado de la fase:** Implementada y probada.
- **Objetivo:** Registrar, editar y eliminar presupuestos por categoria.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
node --check js/budgets.js
node --check js/app.js
```

## Archivos creados o modificados

- `index.html`
- `css/components.css`
- `css/responsive.css`
- `js/budgets.js`
- `js/app.js`

## Funcionalidades implementadas

- Registro, edicion y eliminacion de presupuestos.
- Configuracion por categoria, monto limite y periodo mensual.
- Cuentas de gastos en el periodo y categoria correspondientes.
- Porcentaje de consumo y barra visual de progreso.
- Alertas normal, cercana al limite y excedida.
- Sincronizacion automatica al cambiar movimientos.

## Verificacion

- Los archivos JavaScript de la fase superaron `node --check`.
- Un presupuesto de 125 para Alimentacion/2026-12 con gastos de 100 mostro 80% y alerta de acercamiento al limite.
- Al editar el limite a 100, el mismo presupuesto mostro 100% y alerta excedida.
- La eliminacion retiro el presupuesto de localStorage.
- El formulario vacio mostro validaciones y no guardo registros.
- Al agregar un gasto de 30 sobre un total de 100, el presupuesto paso a 130/125 y mostro 104% excedido.

## Estado final

- **Clasificacion:** Implementada y probada.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 6.
