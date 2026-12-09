# Pruebas y control de calidad

## Fase 2 - Configuracion del proyecto

### Alcance

- Estructura de archivos.
- HTML semantico.
- Navegacion entre vistas.
- Carga de datos iniciales.
- Responsive base.
- Persistencia en localStorage.
- Sintaxis JavaScript y JSON.

### Casos previstos

1. Abrir la aplicacion en un servidor local.
2. Confirmar que se muestra el Dashboard.
3. Confirmar que se crea el estado inicial si localStorage esta vacio.
4. Recargar la pagina y confirmar que persiste el estado.
5. Navegar por los seis elementos del menu.
6. Abrir el menu reducido en una pantalla movil.
7. Confirmar que no existen errores criticos en consola.
8. Confirmar que los datos iniciales contienen categorias y movimientos vacios.

### Validacion automatica

Las validaciones ejecutadas en esta fase fueron:

- JSON inicial validado con `ConvertFrom-Json`: exitoso.
- Referencias locales del HTML verificadas: exitoso.
- Servidor HTTP temporal iniciado en `http://127.0.0.1:5500`: exitoso.
- `GET /`: respuesta HTTP 200.
- `GET /js/app.js`: respuesta HTTP 200.
- `GET /data/datos-iniciales.json`: respuesta HTTP 200.
- `GET /css/responsive.css`: respuesta HTTP 200.

### Limitaciones

- Node.js no esta disponible en el PATH ni en rutas comunes verificadas.
- Git no esta disponible en el PATH ni en rutas comunes verificadas.
- No fue posible ejecutar automatizacion visual de navegador en esta fase.

## Fase 3 - Diseno de interfaz

### Alcance

- Barra lateral y navegacion.
- Encabezado con perfil local.
- Tarjetas de resumen.
- Indicadores de presupuestos y metas.
- Filtro visual por periodo.
- Estados vacios y componentes reutilizables.
- Menu movil con superposicion y cierre con Escape.
- Responsive y foco visible.

### Casos previstos

1. Abrir el Dashboard y confirmar las tarjetas del saldo, ingresos y gastos.
2. Cambiar el filtro de periodo y confirmar que ingresos y gastos se recalculan.
3. Navegar a cada modulo desde el menu lateral.
4. Confirmar que el boton de movimientos lleva a su vista.
5. Abrir el menu en una pantalla menor a 980 px.
6. Cerrar el menu mediante el boton de superposicion o Escape.
7. Navegar con teclado y confirmar el indicador de foco.
8. Confirmar que no existen botones sin una accion definida.

### Validacion ejecutada

- JSON inicial y referencias locales: exitoso.
- `GET /`: respuesta HTTP 200.
- `GET /css/styles.css`: respuesta HTTP 200.
- `GET /css/dashboard.css`: respuesta HTTP 200.
- `GET /js/app.js`: respuesta HTTP 200.
- Busqueda de enlaces vacios o placeholders HTML: sin coincidencias.
- Controles visuales con navegacion y cierre implementados.

### Limitaciones

- No fue posible ejecutar una revision visual automatizada en navegador.
- No se pudo ejecutar Git para comprobar cambios o crear ramas.

## Fase 4 - Almacenamiento y logica central

### Alcance

- Validacion estructural del estado.
- Identificadores unicos.
- Validacion de movimientos.
- Montos positivos y fechas validas.
- Calculo centralizado de ingresos, gastos y saldo.
- Filtrado centralizado por mes y ano.
- Calculo de presupuestos y metas.
- Exportacion, validacion e importacion de respaldos.

### Casos previstos

1. Al no existir estado, cargar y persistir el JSON inicial.
2. Al existir un estado valido, reutilizarlo sin recargar el JSON.
3. Rechazar un estado con colecciones faltantes.
4. Rechazar montos cero, negativos o no numericos.
5. Rechazar fechas invalidas como `2024-02-30`.
6. Rechazar movimientos sin categoria existente.
7. Crear IDs diferentes en dos operaciones consecutivas.
8. Calcular correctamente ingresos, gastos y saldo.
9. Filtrar movimientos por mes y ano.
10. Clasificar presupuesto dentro, cercano y excedido.
11. Calcular progreso de meta sin superar el objetivo.
12. Exportar JSON serializable.
13. Rechazar un respaldo con estructura invalida.
14. Restaurar un respaldo valido sin perder su estructura.

### Validacion ejecutada

- Datos iniciales JSON: valido.
- Referencias locales de HTML y JavaScript: presentes.
- `js/finance.js` incorporado como modulo independiente.
- `js/storage.js` incorpora exportacion, parseo y restauracion de respaldo.
- `js/app.js` utiliza las funciones centrales de calculo y filtrado.
- No se agregaron totales financieros persistidos duplicados.

### Limitaciones

- Node.js no esta disponible para ejecutar pruebas unitarias automatizadas.
- No se pudo ejecutar el navegador para validar localStorage y modulos ES mediante automatizacion.

## Fase 6 - Presupuestos

### Alcance

- Crear presupuestos por categoria y periodo.
- Editar y eliminar presupuestos.
- Calcular consumo desde gastos reales.
- Consultar disponible y porcentaje de ejecucion.
- Mostrar estados dentro, cercano y excedido.
- Sincronizar cambios con movimientos y Dashboard.

### Casos previstos

1. Crear presupuesto mensual valido.
2. Crear presupuesto anual valido.
3. Crear presupuesto personalizado valido.
4. Rechazar categoria inexistente.
5. Rechazar monto maximo cero o negativo.
6. Rechazar fechas invalidas o invertidas.
7. Rechazar presupuesto duplicado para categoria y periodo.
8. Editar limite y periodo.
9. Cancelar la eliminacion.
10. Eliminar presupuesto.
11. Calcular consumos solo con gastos de categoria y fechas.
12. Clasificar entre 0 y 79 por ciento como dentro.
13. Clasificar entre 80 y 100 por ciento como cercano.
14. Clasificar mayor a 100 por ciento como excedido.
15. Actualizar consumo al cambiar movimientos.

## Fase 7 - Estadisticas y reportes

### Alcance

- Filtros por mes, ano y periodo personalizado.
- Filtro por categoria.
- Ingresos frente a gastos.
- Gastos por categoria.
- Evolucion mensual de gastos.
- Distribucion porcentual de gastos.
- Comparacion de presupuestos y consumo.

### Casos previstos

1. Filtrar reportes por el mes seleccionado.
2. Filtrar reportes por ano.
3. Filtrar reportes por rango personalizado.
4. Filtrar reportes por categoria.
5. Mostrar ingresos frente a gastos.
6. Agrupar gastos por categoria.
7. Mostrar evolucion mensual.
8. Representar distribucion porcentual.
9. Comparar limite y consumo de presupuestos.
10. Actualizar reportes despues de crear, editar o eliminar movimientos.
11. Actualizar reportes despues de cambiar presupuestos.
12. Mostrar estados vacios sin datos falsos.

### Validacion ejecutada

- Modulo `js/estadisticas.js` creado.
- Cuatro lienzos Chart.js agregados al HTML.
- Filtros mensuales, anuales, personalizados y por categoria agregados.
- Datos calculados desde movimientos y presupuestos reales.
- Sincronizacion integrada con movimientos y presupuestos.

## Fase 8 - Metas de ahorro

### Alcance

- Crear, editar y eliminar metas.
- Registrar aportes acumulados.
- Calcular progreso y restante.
- Mostrar metas alcanzadas y pendientes.
- Impedir aportes negativos o superiores al restante.
- Sincronizar el resumen del Dashboard.

### Casos previstos

1. Crear una meta con fechas y monto objetivo validos.
2. Rechazar nombre vacio.
3. Rechazar monto objetivo cero o negativo.
4. Rechazar fecha objetivo anterior al inicio.
5. Rechazar nombre duplicado.
6. Editar una meta existente.
7. Cancelar eliminacion de una meta.
8. Eliminar meta y sus aportes.
9. Registrar aporte positivo.
10. Rechazar aporte negativo o cero.
11. Rechazar fecha de aporte invalida.
12. Rechazar aporte superior al restante.
13. Alcanzar una meta al completar el objetivo.
14. Ocultar el boton de aporte cuando este alcanzada.
15. Actualizar el indicador del Dashboard.

## Fase 9 - Configuracion y respaldo

### Alcance

- Seleccion de moneda.
- Preferencia de presentacion.
- Agregar y eliminar categorias.
- Exportar estado en JSON.
- Importar y validar respaldos.
- Restablecer datos con confirmacion.

### Casos previstos

1. Cambiar la moneda y actualizar la presentacion financiera.
2. Cambiar el tema claro o alto contraste.
3. Agregar una categoria valida.
4. Rechazar categoria sin nombre.
5. Rechazar categoria duplicada.
6. Impedir eliminar una categoria utilizada.
7. Eliminar una categoria no utilizada.
8. Exportar el estado completo como archivo JSON.
9. Rechazar respaldo con JSON invalido.
10. Rechazar respaldo con estructura invalida.
11. Solicitar confirmacion antes de restaurar.
12. Restaurar un respaldo valido.
13. Solicitar doble confirmacion para restablecer.
14. Restablecer categorias iniciales y colecciones vacias.

### Validacion ejecutada

- Modulo `js/configuracion.js` creado.
- Controles de preferencias, categorias y respaldos agregados al HTML.
- Exportacion mediante Blob y descarga JSON.
- Validacion estructural reutilizada antes de restaurar.
- Restablecimiento confirmado dos veces y cargado desde JSON inicial.
- Sincronizacion integrada con todos los modulos.

## Fase 10 - Pruebas y documentacion

### Alcance

- Revision integral de modulos.
- Validacion HTTP de archivos principales.
- Revision de marcadores pendientes.
- Revision de consistencia de datos.
- Actualizacion del README.
- Documentacion de pruebas y limitaciones.

### Verificaciones ejecutadas

- Datos iniciales JSON validados.
- Pagina principal y modulos JavaScript principales respondieron HTTP 200.
- Estilos principales respondieron HTTP 200.
- Busqueda de marcadores `TODO` y vistas pendientes: sin coincidencias.
- Referencias locales de HTML comprobadas.
- Modulos presentes para movimientos, presupuestos, estadisticas, metas y configuracion.

### Revision HTTP final

- `/`: HTTP 200.
- Modulos JavaScript principales: HTTP 200.
- Estilos CSS principales: HTTP 200.
- Datos iniciales JSON: HTTP 200.
- JSON inicial validado con PowerShell.

### Pruebas pendientes por ejecutar manualmente

1. Crear, editar y eliminar movimientos en navegador.
2. Verificar persistencia despues de recargar.
3. Verificar filtros y ordenamientos.
4. Crear presupuestos y validar estados.
5. Cambiar movimientos y observar recalculo presupuestario.
6. Crear metas y registrar aportes.
7. Exportar y restaurar JSON.
8. Restablecer datos con confirmacion.
9. Revisar escritorio, tablet y telefono.
10. Revisar foco visible y navegacion por teclado.
11. Revisar consola del navegador sin errores criticos.

### Limitaciones de ejecucion

- Node.js no esta disponible como ejecutable en el entorno.
- Git no esta disponible como ejecutable en el entorno.
- No fue posible ejecutar automatizacion visual de navegador.

## Intervencion de IA 2 - Desarrollo y validacion

- **Prompt utilizado:** continuacion incremental por fases del prompt maestro.
- **Codigo o recomendacion obtenida:** modulos separados de almacenamiento, calculos, movimientos, presupuestos, estadisticas, metas y configuracion.
- **Evaluacion del equipo:** el enfoque modular permitio integrar cada fase sin concentrar toda la logica en un unico archivo.
- **Cambios implementados:** interfaces CRUD, calculos centralizados, persistencia local, reportes, aportes y respaldos.
- **Pruebas realizadas:** validacion JSON, referencias locales y respuestas HTTP de recursos principales.

## Fase 5 - Gestion de movimientos

### Alcance

- Registro y edicion de movimientos.
- Eliminacion con confirmacion.
- Historial organizado.
- Busqueda por descripcion.
- Filtros por tipo, categoria y rango de fechas.
- Ordenamiento por fecha y monto.
- Recalculo del Dashboard.

### Casos previstos

1. Crear un ingreso valido y persistirlo.
2. Crear un gasto valido y persistirlo.
3. Rechazar descripcion vacia.
4. Rechazar monto cero o negativo.
5. Rechazar fecha invalida.
6. Rechazar categoria inexistente.
7. Editar un movimiento existente.
8. Cancelar la eliminacion al rechazar la confirmacion.
9. Eliminar y recalcular el saldo.
10. Buscar por descripcion.
11. Filtrar por tipo y categoria.
12. Filtrar por rango de fechas.
13. Ordenar por fecha y monto.
14. Mostrar ausencia de resultados.
15. Actualizar Dashboard y movimientos recientes.

### Validacion ejecutada

- Modulo `js/movimientos.js` creado.
- Formulario, tabla, filtros y dialogo agregados al HTML.
- Acciones CRUD conectadas a localStorage.
- Validaciones centrales reutilizadas.
- Dashboard recalcula mediante la funcion central de totales.
- Recursos JavaScript y CSS verificables mediante servidor HTTP.
