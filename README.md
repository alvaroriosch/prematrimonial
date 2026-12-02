# Itinerario prematrimonial

Cuaderno local de los 18 encuentros. Para usarlo no hace falta instalar nada ni publicar la app.

El desarrollo en Cursor está en `README-INSTALACION.md`. El plan y los textos de los módulos están en `docs/PLAN_CURSOR.md` y `src/data/modules.json`.

## Abrir

1. En esta carpeta, ejecuta `npm run build`.
2. Abre `dist/index.html` con doble clic.
3. Usa Microsoft Edge o Chrome.

El itinerario va dentro de ese archivo. Las respuestas no se leen solas del disco: se guardan en este navegador. Para traer un cuaderno de otra persona, usa Importar.

## Exportar

En Entrega, elige **Exportar cuaderno**.

- Sin fotos ni videos se descarga `respuestas.json`.
- Con fotos o videos se descarga `cuaderno.zip`, con `respuestas.json` y la carpeta `media/`.
- Si el archivo se acerca a 20 MB, la app avisa. Gmail admite unos 25 MB. Quita algún video, comprímelo o déjalo como enlace.

## Enviar por correo

En Entrega, **Escribir a prematrimonialvetpm@gmail.com** abre el mensaje con asunto y texto. El archivo no se adjunta solo: después de exportar, añádelo tú.

Para que la otra persona continúe el cuaderno, envíale ese mismo JSON o ZIP.

## Importar

En la portada, el índice o Entrega puedes usar **Importar cuaderno** o arrastrar el JSON o el ZIP.

Si este equipo ya tiene un cuaderno distinto, la app pregunta:

- quedarse con lo de este equipo
- cargar el archivo (puedes exportar antes)
- fusionar: queda la respuesta más reciente; si la fecha coincide, se queda la de este equipo

## PDF

En Entrega, **Guardar como PDF** abre la impresión del navegador. La primera página es la carátula del cuaderno. No es el certificado oficial de la Vicaría. Los videos no se imprimen: se indica el archivo o el enlace.

## Publicar en GitHub Pages

El mismo `npm run build` deja un solo `dist/index.html`. Con `base: './'` y las rutas en `#`, ese archivo se abre con doble clic y también se publica en GitHub Pages.

En Windows:

1. Crea un repositorio público vacío en GitHub, sin README ni `.gitignore`.
2. En esta carpeta, abre PowerShell y ejecuta:

```powershell
git init
git add .
git commit -m "Publicar el itinerario"
git branch -M main
git remote add origin https://github.com/<usuario>/<repo>.git
git push -u origin main
```

Sustituye `<usuario>` y `<repo>` por los tuyos. `git branch -M main` deja la rama en `main`, que es la que dispara el workflow.

3. En GitHub, abre **Settings > Pages** y en **Source** elige **GitHub Actions**.
4. Cuando el workflow termine, la dirección queda en `https://<usuario>.github.io/<repo>/`.

Las respuestas no entran en el repositorio: `.gitignore` deja fuera `respuestas*.json`, los `.zip` de exportación y las carpetas `media/` de prueba. La versión web y el HTML local guardan el cuaderno por separado. Para pasar las respuestas, usa Exportar e Importar.
