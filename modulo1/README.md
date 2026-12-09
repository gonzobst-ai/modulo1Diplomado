# GastoEstudiantil

GastoEstudiantil es una aplicacion web para registrar, organizar y controlar ingresos y gastos personales de estudiantes.

## Caracteristicas

- Registro, edición, búsqueda y eliminación de movimientos.
- Dashboard con ingresos, gastos, saldo e indicadores.
- Presupuestos por categoría y período mensual.
- Estadísticas con filtros temporales y gráficos Chart.js.
- Metas de ahorro y registro de aportes.
- Temas visuales Jade, Atardecer y Noche.
- Persistencia mediante localStorage.
- Exportación e importación validada de respaldos JSON.
- Interfaz responsive y accesible.

## Tecnologías

- HTML5.
- CSS3.
- JavaScript ES6+.
- JSON.
- localStorage.
- Chart.js.
- Git y GitHub.

## Ejecutar el proyecto

El proyecto debe ejecutarse mediante un servidor HTTP local. Desde la raíz `modulo1`:

```powershell
python -m http.server 5500
```

Luego abrir:

`http://127.0.0.1:5500`

No abrir `index.html` mediante el protocolo `file://`, porque la carga de módulos JavaScript y JSON requiere HTTP.

## Datos iniciales

El archivo `data/initial-data.json` contiene datos de demostración. Está identificado mediante `demoData: true` y no representa registros financieros reales.

## Arquitectura

La aplicación utiliza una arquitectura modular de tres niveles:

1. Presentación: `index.html` y archivos CSS.
2. Lógica de negocio: módulos JavaScript de movimientos, dashboard, presupuestos, estadísticas y metas.
3. Gestión de datos: `storage.js`, JSON inicial y localStorage.

## Flujo de datos

1. El navegador carga `index.html`.
2. `app.js` inicializa los módulos.
3. `storage.js` verifica los datos existentes en localStorage.
4. Si no existen datos válidos, carga `data/initial-data.json`.
5. Las operaciones actualizan localStorage.
6. Dashboard, presupuestos, estadísticas y metas se recalculan.

## Estructura

```text
modulo1/
├── index.html
├── README.md
├── css/
├── data/
├── js/
└── assets/
```

## Respaldo

Desde Configuración puede exportarse un archivo JSON con los movimientos, presupuestos, metas y preferencias.

La importación valida el esquema y reemplaza los datos actuales solo después de la confirmación del usuario.

## Alcance de la primera versión

La primera versión es completamente local y no incluye backend, autenticación, cuentas individuales, sincronización entre dispositivos ni almacenamiento centralizado.

Una futura versión con backend utilizaría una API REST, PostgreSQL y servicios de autenticación para centralizar datos y sincronizar dispositivos.
