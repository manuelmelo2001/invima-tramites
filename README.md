# Asistente de trámites INVIMA

Herramienta web estática para preparar trámites de **dispositivos médicos y equipos biomédicos** ante el INVIMA (Colombia, Decreto 4725 de 2005). Deja el trámite listo; la radicación la hace una persona.

**Demo:** https://manuelmelo2001.github.io/invima-tramites/

*A static web tool to prepare medical device registrations with Colombia's regulator (INVIMA): requirement checklist per procedure, dossier review, and prefilled data for the official application form.*

## Qué hace

1. **Guía de requisitos por trámite.** Registro sanitario o permiso de comercialización (nuevo o renovación) para riesgo I, IIa, IIb y III, importar o fabricar, tanto de equipo biomédico (listas de chequeo del INVIMA) como de dispositivo médico (tabla de anexos de la hoja "(DM)" del formulario, con los numerales que aplican a cada riesgo), y las modificaciones de adición de referencias (Y1), adición de fabricante (H), adición de importador y cambio de titular. Cada requisito muestra su numeral en la lista de chequeo oficial y, cuando aplica, el artículo del Decreto 4725.
2. **Lista de chequeo del dossier.** Estado por requisito (cumple, parcial, no cumple, no verificable), documento y página, observación, progreso, listado de pendientes, exportación a CSV e impresión. Los requisitos que dependen del producto (estéril, vida útil, poder) se ajustan solos, y los que se completan al final (formulario, poder, pago, lista de normas) no cuentan como faltantes.
3. **Alertas de requerimientos del INVIMA.** Errores frecuentes que el INVIMA ha objetado en autos de requerimiento, redactados como reglas generales y sin datos de ningún caso.
4. **Notas prácticas del gestor.** Criterio de trabajo marcado aparte y desactivable, porque no son requisitos oficiales.
5. **Datos del Formulario Único ASS-RSA-FM007 v17.** Roles, producto, presentación comercial (solo con los valores de las listas desplegables del formulario), componentes y referencias. Incluye revisión de coherencia (referencias sin descripción, códigos repetidos o agrupados, estériles sin vida útil, CVL vencido según el art. 44, etc.), un resumen para copiar y las referencias listas para pegar en el Excel.
6. **Sticker del importador.** Usa "Registro Sanitario" o "Permiso de Comercialización" según el tipo de producto y la clase de riesgo.

La herramienta **no genera ni inventa** resultados de estudios técnicos, de estabilidad o de vida útil: esos datos deben venir del fabricante.

## Uso

Abra `index.html` en el navegador o publique la carpeta en GitHub Pages. No necesita servidor ni dependencias. Los datos se guardan en el navegador (`localStorage`). Puede guardar y abrir un caso como archivo `.json`.

### Datos de notificación electrónica

No se escriben en el código. Copie `config.example.json` como `config.local.json` (ignorado por git) y complete sus datos; la herramienta los carga cuando se sirve desde un servidor local. También puede escribirlos en el formulario, y quedan solo en su navegador.

## Estructura

```
index.html          interfaz
styles.css          estilos (misma identidad visual del portafolio)
app.js              lógica de la interfaz
data/tramites.js    documentos, trámites, alertas, notas y plazos, con su fuente
data/listas.js      listas desplegables de presentación comercial del formulario
config.example.json plantilla de los datos de notificación
```

Para revisar o actualizar un requisito, edite `data/tramites.js`: cada trámite indica el archivo oficial y el numeral de cada documento.

## Fuentes

- Decreto 4725 de 2005.
- Listas de chequeo del INVIMA por trámite para equipo biomédico (riesgo I, IIa, IIb y III; importar y fabricar) y modificaciones.
- Formulario Único ASS-RSA-FM007 v17: tabla de documentos anexos de la hoja "(DM)", notas de tarifas y homologación (Decreto 3275 de 2009), su cartilla instructiva y la hoja "LISTAS DESPLEGABLES PC".
- Circular Externa 5000-0001-22.

## Limitaciones

- La lista oficial de riesgo IIa para fabricar dice "IIB y III" en su encabezado, aunque su contenido corresponde a IIa; la herramienta lo señala.
- Las tarifas cambian cada año: consulte el Manual Tarifario vigente del INVIMA.
- Es una herramienta de apoyo; no reemplaza la revisión de un profesional ni la consulta de los requisitos vigentes en los canales oficiales del INVIMA.

Hecho por [Manuel Melo](https://manuelmelo2001.github.io/).
