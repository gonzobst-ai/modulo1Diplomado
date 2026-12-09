# Arquitectura y entrega de GastoEstudiantil

## Objetivo

GastoEstudiantil permite gestionar ingresos, gastos, presupuestos, estadísticas, metas de ahorro y preferencias desde una aplicación web local.

## Arquitectura

### Presentación

- `index.html`: estructura semántica y navegación.
- `css/styles.css`: estilos base y distribución general.
- `css/components.css`: componentes visuales.
- `css/responsive.css`: adaptación móvil y tablet.
- `css/themes.css`: temas Jade, Atardecer y Noche.

### Lógica de negocio

- `js/movements.js`: CRUD y filtros de movimientos.
- `js/dashboard.js`: totales e indicadores.
- `js/budgets.js`: límites, consumo y alertas.
- `js/statistics.js`: reportes temporales y gráficos.
- `js/savings.js`: metas y aportes.
- `js/settings.js`: temas, exportación e importación.
- `js/app.js`: integración y navegación.
- `js/utils.js`: utilidades de almacenamiento e identificación.

### Gestión de datos

- `data/initial-data.json`: datos iniciales claramente identificados como demostración.
- `js/storage.js`: validación, lectura, escritura, exportación e importación.
- `localStorage`: persistencia del navegador.

## Esquema de flujo

```text
index.html
    |
    v
app.js
    |
    v
Inicialización -> storage.js -> initial-data.json
    |
    v
localStorage
    |
    v
Módulos de movimientos, dashboard, presupuestos,
estadísticas, metas y configuración
    |
    v
Interfaz HTML + Chart.js
```

## Pruebas realizadas

- Sintaxis JavaScript.
- Persistencia entre recargas.
- Recuperación ante datos inválidos.
- CRUD de movimientos.
- Cálculo del Dashboard.
- Presupuestos y alertas.
- Filtros estadísticos.
- Metas y aportes.
- Temas persistentes.
- Respaldo válido e inválido.
- Responsive móvil y navegación.

## Limitaciones de la primera versión

No se incorporan backend, autenticación, cuentas individuales, API REST, PostgreSQL, sincronización entre dispositivos o respaldo centralizado.

## Backend futuro

Una futura versión podría asumir responsabilidades de autenticación, API REST, persistencia centralizada, control de autorización, auditoría, sincronización multiusuario y respaldo de servidor.
