# Fase 8: Configuracion y respaldo

## Estado

- **Estado de la fase:** Implementada y probada.
- **Objetivo:** Implementar temas, preferencias y exportacion/importacion.

## Transcripcion de comandos

```powershell
Set-Location 'C:\proyecto\modulo1'
python -m http.server 5500
```

```powershell
node --check js/settings.js
node --check js/storage.js
node --check js/app.js
```

## Archivos creados o modificados

- `index.html`
- `css/components.css`
- `css/responsive.css`
- `js/settings.js`
- `js/storage.js`
- `js/app.js`

## Funcionalidades implementadas

- Selector de tema en la barra superior y en configuracion.
- Persistencia del tema en localStorage.
- Sincronizacion del tema con las preferencias del respaldo.
- Exportacion completa de movimientos, presupuestos, metas y preferencias.
- Importacion JSON con confirmacion.
- Validacion estructural antes de reemplazar datos.

## Verificacion

- Los archivos JavaScript de la fase superaron `node --check`.
- Los temas Jade, Atardecer y Noche cambiaron la interfaz y persistieron.
- El selector de configuracion sincronizo el tema superior.
- El respaldo se exporto con movimientos, presupuestos, metas y preferencias.
- Un respaldo valido reemplazo los datos y aplico su tema.
- Un respaldo con un movimiento invalido fue rechazado sin borrar los datos existentes.

## Estado final

- **Clasificacion:** Implementada y probada.
- **Pendiente:** Aprobacion del equipo para continuar con la fase 9.
