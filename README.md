# GastoEstudiantil

GastoEstudiantil es una aplicacion web para que estudiantes puedan administrar ingresos, gastos, presupuestos, metas de ahorro y reportes financieros personales.

## Problema que resuelve

Ayuda a organizar recursos economicos, consultar el saldo disponible y comprender los patrones de gasto mediante una interfaz sencilla y persistente en el navegador.

## Objetivos

- Registrar y controlar ingresos y gastos.
- Consultar el saldo disponible.
- Administrar presupuestos por categoria y periodo.
- Consultar reportes y tendencias.
- Crear metas de ahorro y registrar aportes.
- Conservar la informacion mediante localStorage.
- Funcionar en escritorio, tablet y telefono.

## Funcionalidades

- Dashboard con saldo, ingresos, gastos y movimientos recientes.
- Movimientos con registro, edicion, eliminacion, busqueda y filtros.
- Presupuestos por categoria y periodo con estados de ejecucion.
- Estadisticas con Chart.js y filtros temporales.
- Metas de ahorro con aportes y progreso.
- Categorias administrables y seleccion de moneda.
- Exportacion, restauracion y restablecimiento de datos.

## Tecnologias

- HTML5
- CSS3
- JavaScript ES6+
- JSON
- localStorage
- Chart.js
- Git y GitHub

## Requisitos

- Navegador moderno.
- Servidor HTTP local para evitar restricciones de carga de modulos.
- Conexion opcional a Internet para cargar Chart.js desde CDN.

## Ejecucion

Desde la carpeta del proyecto, iniciar un servidor local:

```text
python -m http.server 5500
```

Luego abrir:

```text
http://localhost:5500
```

No abrir `index.html` mediante `file://` porque los modulos JavaScript y `fetch` requieren HTTP.

## Estructura

```text
GastoEstudiantil/
├── index.html
├── README.md
├── assets/
│   ├── images/
│   └── icons/
├── css/
│   ├── styles.css
│   ├── dashboard.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── storage.js
│   ├── finance.js
│   ├── movimientos.js
│   ├── presupuestos.js
│   ├── estadisticas.js
│   ├── metas.js
│   └── configuracion.js
├── data/
│   └── datos-iniciales.json
└── docs/
    ├── arquitectura.md
    └── pruebas.md
```

## Arquitectura

La aplicacion utiliza HTML para la presentacion, CSS para estilos y una capa JavaScript modular:

- `app.js`: inicializacion y coordinacion de vistas.
- `storage.js`: lectura, escritura y carga inicial de datos locales.
- `finance.js`: validaciones y calculos financieros centralizados.
- `movimientos.js`: operaciones del historial financiero.
- `presupuestos.js`: limites, consumos y estados presupuestarios.
- `estadisticas.js`: filtros y reportes con Chart.js.
- `metas.js`: objetivos y aportes de ahorro.
- `configuracion.js`: preferencias, categorias y respaldos.

## Flujo de informacion

```text
Navegador
  -> Interfaz HTML/CSS
  -> Logica JavaScript
  -> Gestion de datos
  -> JSON / localStorage
  -> Actualizacion del Dashboard
```

## localStorage

El estado se guarda bajo la clave `gastoestudiantil.state`. Los totales financieros no se duplican: se calculan a partir de los movimientos registrados.

Los datos iniciales del archivo `data/datos-iniciales.json` contienen categorias y colecciones vacias. No representan operaciones reales del usuario.

## Instrucciones de uso

1. Abrir la aplicacion mediante un servidor local.
2. Navegar por el menu lateral.
3. Crear ingresos y gastos desde Movimientos.
4. Consultar saldo y movimientos recientes en Dashboard.
5. Configurar limites desde Presupuestos.
6. Revisar reportes desde Estadisticas.
7. Crear metas y registrar aportes desde Metas de ahorro.
8. Administrar categorias y respaldos desde Configuracion.

## Capturas de pantalla

Las capturas deben agregarse a `assets/images` despues de ejecutar manualmente el sistema. Se deben incluir al menos:

- Dashboard en escritorio.
- Movimientos en escritorio.
- Dashboard movil con menu.
- Reportes y metas.

No se incluyen imagenes prediseñadas ni datos ficticios como operaciones reales del usuario.

## Documentacion

- Arquitectura y plan: `docs/arquitectura.md`
- Pruebas: `docs/pruebas.md`

## Evolucion a backend

Un backend futuro podria proporcionar autenticacion, cuentas de usuario, sincronizacion entre dispositivos, respaldos centralizados y almacenamiento compartido. Postgres, Node.js o NestJS podrian reemplazar localStorage sin cambiar los objetivos funcionales de la interfaz.
