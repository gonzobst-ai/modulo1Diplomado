# Fase 1 - Analisis y planificacion

## Estado inicial

El workspace no contiene archivos ni dependencias previas. Git no esta disponible en el entorno actual como comando ejecutable, por lo que no hay repositorio, cambios ni codigo reutilizable que analizar.

## Resultado del analisis

GastoEstudiantil sera una aplicacion web sin backend, ejecutada en el navegador y organizada en modulos JavaScript con responsabilidades separadas.

### Riesgos identificados

- **localStorage limitado:** el navegador puede rechazar escrituras privadas o bloquear el acceso en determinados contextos.
- **Datos locales no sincronizados:** los registros solo existen en el navegador y perfil utilizados.
- **Corrupcion o formato invalido:** una importacion o escritura defectuosa puede afectar los datos existentes.
- **Chart.js sin acceso a CDN:** el sistema debe manejar la ausencia de red o fallos de carga de la biblioteca.
- **Fechas y zonas horarias:** las conversiones pueden desplazar un registro al dia anterior o siguiente.
- **No usar datos ficticios como operaciones reales:** los datos iniciales deben identificarse claramente como demostracion y no cargarse sin control.

### Dependencias tecnicas

- HTML5 y CSS3.
- JavaScript ES6+ con modulos.
- Chart.js para visualizaciones.
- JSON como fuente de datos iniciales.
- localStorage como almacenamiento persistente.
- Live Server u otro servidor HTTP local para ejecutar la aplicacion.

No se incorporaran React, Angular, Vue, backend ni paquetes de aplicacion innecesarios.

## Arquitectura modular propuesta

```text
Navegador
  -> index.html
  -> css/styles.css
  -> css/dashboard.css
  -> css/responsive.css
  -> js/app.js
       -> storage.js
       -> dashboard.js
       -> movimientos.js
       -> presupuestos.js
       -> estadisticas.js
       -> metas.js
  -> data/datos-iniciales.json
       -> localStorage
```

### Responsabilidades

#### app.js

- Inicializar la aplicacion.
- Configurar navegacion y vistas.
- Coordinar la carga inicial de datos.
- Disparar la renderizacion central despues de cambios.

#### storage.js

- Leer y escribir el estado completo.
- Detectar datos inexistentes o invalidos.
- Cargar datos iniciales cuando corresponda.
- Exportar un respaldo JSON.
- Validar e importar un respaldo.
- Restablecer los datos solo despues de confirmacion.

#### dashboard.js

- Calcular y presentar saldo, ingresos y gastos.
- Mostrar movimientos recientes.
- Presentar indicadores de presupuestos y metas.
- Actualizar los graficos principales.

#### movimientos.js

- Crear, editar y eliminar movimientos.
- Buscar, filtrar y ordenar movimientos.
- Validar descripcion, tipo, categoria, fecha y monto.
- Solicitar confirmacion antes de eliminar.

#### presupuestos.js

- Crear, editar y eliminar presupuestos.
- Calcular consumo, saldo y porcentaje por periodo y categoria.
- Determinar dentro del presupuesto, cercano al limite y excedido.

#### estadisticas.js

- Obtener datos por mes, ano, periodo personalizado y categoria.
- Construir ingresos frente a gastos, gastos por categoria y evolucion mensual.
- Comparar presupuestos contra consumo.

#### metas.js

- Crear, editar y eliminar metas.
- Registrar aportes sin permitir valores negativos o inconsistentes.
- Calcular progreso, estado y porcentaje cumplido.

### Gestion centralizada de datos

Los totales financieros no se almacenaran como campos independientes. Los calculos se obtendran desde movimientos, presupuestos y metas guardados.

Esquema conceptual:

```text
Estado
  settings
  categories
  movements
  budgets
  goals
  goalContributions
```

Las operaciones se basaran en funciones centrales para evitar importes duplicados y resultados desactualizados.

## Flujo principal

1. El navegador carga `index.html`.
2. `app.js` inicializa los modulos.
3. `storage.js` valida el estado de localStorage.
4. Si no existe estado valido, se cargan los datos iniciales desde JSON.
5. El usuario registra o modifica informacion.
6. Las validaciones rechazan datos incompletos o inconsistentes.
7. Los cambios se guardan en localStorage.
8. Los modulos recalculan sus resultados.
9. El Dashboard y los indicadores se actualizan.

## Plan de desarrollo por fases

1. **Configuracion del proyecto:** estructura, HTML base, estilos iniciales, JSON y almacenamiento.
2. **Diseno de interfaz:** navegacion, encabezado, Dashboard y responsive.
3. **Almacenamiento y logica central:** estado, validaciones, IDs y calculos.
4. **Movimientos:** CRUD, historial, filtros, busqueda y ordenamiento.
5. **Presupuestos:** CRUD, consumos, periodos e indicadores.
6. **Estadisticas:** Chart.js y filtros temporales.
7. **Metas:** CRUD y aportes.
8. **Configuracion:** categorias, moneda, exportacion, importacion y restablecimiento.
9. **Pruebas y documentacion:** funcional, responsive, accesibilidad y consistencia.

## Criterios de aceptacion por modulo

### Dashboard

- Muestra saldo, ingresos y gastos calculados desde movimientos.
- Actualiza todos los indicadores despues de operaciones.
- Presenta movimientos recientes y estados de presupuesto/meta.
- Permite filtrar por periodo.
- No usa resultados financieros calculados manualmente o almacenados duplicados.

### Movimientos e historial

- Permite crear ingresos y gastos con descripcion, categoria, fecha y monto.
- Rechaza campos incompletos, montos menores o iguales a cero y fechas invalidas.
- Asigna identificadores unicos.
- Permite editar, eliminar, buscar, filtrar y ordenar.
- Solicita confirmacion antes de eliminar.
- Recalcula todas las vistas relacionadas.

### Presupuestos

- Permite crear, editar y eliminar presupuestos por categoria y periodo.
- Calcula consumo desde gastos reales.
- Calcula saldo y porcentaje de ejecucion.
- Clasifica correctamente los estados dentro, cercano y excedido.

### Estadisticas y reportes

- Presenta los cinco tipos de visualizacion requeridos.
- Filtra por mes, ano, periodo personalizado y categoria.
- Actualiza los datos al modificar movimientos o presupuestos.
- Gestiona estados sin datos sin mostrar valores falsos.

### Metas de ahorro

- Permite crear, editar y eliminar metas.
- Permite registrar aportes positivos dentro de reglas consistentes.
- Actualiza monto ahorrado, progreso y estado.
- Impide aportes negativos o que produzcan valores inconsistentes.

### Configuracion

- Permite administrar categorias.
- Permite seleccionar moneda.
- Exporta el estado completo como JSON.
- Valida e importa respaldos sin perder datos originales ante errores.
- Restablece datos solo con confirmacion.

### Calidad general

- Ejecuta en navegador mediante servidor local.
- Mantiene una interfaz responsive y accesible.
- Conserva datos despues de recargar o cerrar el navegador.
- No deja botones ni acciones sin implementacion.
- No contiene errores criticos en consola.
- Mantiene separacion entre presentacion, logica y datos.

## Intervencion de IA documentada

### Intervencion 1 - Analisis y arquitectura

- **Prompt utilizado:** prompt maestro de GastoEstudiantil.
- **Respuesta obtenida:** analisis inicial del estado, riesgos, arquitectura modular y plan por fases.
- **Evaluacion del equipo:** el enfoque modular permite comenzar con el flujo principal sin introducir dependencias innecesarias.
- **Decision adoptada:** crear primero una estructura HTML/CSS/JavaScript separada y centralizar el estado en localStorage.
- **Verificacion realizada:** revision del workspace y confirmacion de que no existen archivos previos ni codigo reutilizable.
