# Cómo usar este workspace (Windows + Cursor)

Esta carpeta es el **proyecto del agente** que construirá la app del Itinerario Prematrimonial. Ya trae el plan, los 18 módulos y las reglas de Cursor. Todavía no es la app terminada: falta crear el proyecto Vite (fase 0) y luego las fases 1–9.

## 1. Dónde descomprimir

1. Copia `itinerario-workspace.zip` a tu PC (por ejemplo `C:\Proyectos\`).
2. Clic derecho → **Extraer todo…** (o 7-Zip) a:

   `C:\Proyectos\itinerario-prematrimonial\`

   Al terminar debes ver, entre otras cosas:

   - `.cursor\` (reglas y comandos; en el Explorador activa “Elementos ocultos” si no aparece)
   - `.cursorignore`
   - `docs\PLAN_CURSOR.md`
   - `src\data\modules.json`
   - `README-INSTALACION.md`

3. **No** extraigas solo el contenido de `.cursor` en otro lado: Cursor debe abrir **esta carpeta raíz** como workspace.

## 2. Abrir en Cursor

1. Abre Cursor.
2. **File → Open Folder…** y elige `C:\Proyectos\itinerario-prematrimonial`.
3. Comprueba que en el chat el agente tiene las reglas (en particular `00-proyecto`) y que puede leer `docs/PLAN_CURSOR.md` y `src/data/modules.json`.

No pegues el plan ni el JSON en el chat: pesan mucho en tokens. El agente debe leerlos del disco.

## 3. Arrancar la fase 0 (y luego la 1)

En un chat nuevo, usa el comando **`/fase-0`** (o escribe: “Haz la fase 0 según `.cursor/commands/fase-0.md` y `docs/PLAN_CURSOR.md`”).

El agente va a montar Vite + React + TypeScript + Tailwind **en esta misma carpeta**. Si necesita `npm create vite`, debe hacerlo en un directorio temporal y **fusionar**, sin borrar:

- `.cursor/`
- `docs/PLAN_CURSOR.md`
- `src/data/modules.json`

En PowerShell, si `&&` falla, usar `;`. Hace falta **Node.js** (LTS) instalado para desarrollar; quien más adelante *reciba* la app no instala nada: abrirá el HTML con doble clic.

Cuando la fase 0 compile (`npm run dev`) y las rutas vacías existan, cierra ese chat y en uno nuevo lanza **`/fase-1`** (tipos y carga). Así en todas las fases: **una por conversación**.

## 4. Qué no hacer

- No publiques la web (no Vercel, Netlify ni GitHub Pages).
- No inventes textos de los módulos.
- No subas videos grandes; el cuaderno se envía por correo (Gmail ~25 MB).

El detalle de producto, diseño, datos y criterios está en `docs/PLAN_CURSOR.md`.
