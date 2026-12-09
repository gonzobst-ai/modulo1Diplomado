# Fase 7: Metas de ahorro

## Estado

- **Estado de la fase:** Implementada y probada.
- **Objetivo:** Crear y administrar metas de ahorro y sus aportes.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
node --check js/savings.js
node --check js/app.js
```

## Archivos creados o modificados

- `index.html`
- `css/components.css`
- `css/responsive.css`
- `js/savings.js`
- `js/app.js`

## Funcionalidades implementadas

- Creacion y edicion de metas.
- Eliminacion de metas.
- Registro de aportes acumulados.
- Porcentaje y barra de progreso.
- Estado de meta en progreso o cumplida.
- Persistencia en localStorage.

## Verificacion

- Los archivos JavaScript de la fase superaron `node --check`.
- El formulario vacio valido nombre, objetivo y fecha.
- Una meta de 500 mostro 40% despues de un aporte de 200.
- Un segundo aporte de 300 cambio el estado a Meta cumplida y el progreso a 100%.
- La edicion modifico el objetivo y conservo el ahorro acumulado.
- La eliminacion retiro la meta de localStorage.

## Estado final

- **Clasificacion:** Implementada y probada.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 8.
