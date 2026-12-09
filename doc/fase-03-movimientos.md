# Fase 3: Modulo de movimientos

## Estado

- **Estado de la fase:** Aprobada por el equipo.
- **Objetivo:** Implementar el CRUD completo de ingresos y gastos.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
node --check js/movements.js
node --check js/app.js
```

## Archivos creados o modificados

- `index.html`
- `css/components.css`
- `css/responsive.css`
- `js/movements.js`
- `js/app.js`

## Funcionalidades implementadas

- Registro de ingresos y gastos.
- Edicion y eliminacion de movimientos.
- Busqueda por descripcion o categoria.
- Filtro por tipo.
- Validaciones de formulario.
- Actualizacion de localStorage y resumen financiero.

## Verificacion

- Los archivos JavaScript de la fase superaron `node --check`.
- Se creo un movimiento de gasto y se guardo en localStorage.
- El movimiento editado actualizo correctamente el monto almacenado.
- La eliminacion retiro el movimiento del almacenamiento.
- La busqueda filtro correctamente una fila.
- Los filtros mostraron una fila de ingreso y dos filas de gasto.
- Las validaciones bloquearon el formulario vacio y mostraron los errores.
- Los totales del Dashboard se recalcularon despues de crear, editar y eliminar.

## Estado final

- **Clasificacion:** Implementada y probada.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 4.
