# Fase 2: Modelo de datos y almacenamiento

## Estado

- **Estado de la fase:** Aprobada por el equipo.
- **Objetivo:** Implementar JSON, localStorage, persistencia y respaldo.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
Invoke-WebRequest -Uri 'http://127.0.0.1:5500/data/initial-data.json' -UseBasicParsing
```

```javascript
localStorage.setItem('gastoestudiantil-data', JSON.stringify({ ... }));
location.reload();
```

## Archivos creados o modificados

- `data/initial-data.json`
- `js/storage.js`
- `js/utils.js`
- `js/app.js`

## Funcionalidades implementadas

- Modelo inicial con movimientos, presupuestos, metas y preferencias.
- Inicializacion automatica desde JSON solo cuando no existen datos validos.
- Lectura y escritura segura en localStorage.
- Validacion del esquema y recuperacion ante datos invalidos.
- Funciones para exportar e importar respaldos JSON.
- Identificacion de los datos iniciales como demostracion.

## Verificacion

- Node verifico la sintaxis de `storage.js`, `app.js` y `utils.js`.
- El archivo inicial y los modulos JavaScript respondieron con estado HTTP 200.
- El navegador creo `gastoestudiantil-data` en localStorage.
- Los datos permanecieron disponibles despues de actualizar la pagina.
- Un dato invalido fue reemplazado correctamente por los datos iniciales recuperables.

## Estado final

- **Clasificacion:** Implementada y probada.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 3.
