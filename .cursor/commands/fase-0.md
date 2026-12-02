---
description: Fase 0 — Andamiaje Vite + Tailwind + single-file
---

El workspace ya incluye `.cursor/`, `docs/PLAN_CURSOR.md` y `src/data/modules.json`: no los borres ni regeneres el JSON. Crea el proyecto Vite + React + TypeScript + Tailwind EN ESTA misma carpeta (Windows). Si usas `npm create vite`, hazlo en un directorio temporal y fusiona, conservando esos archivos. `base: './'`. Instala react-router-dom (HashRouter), Dexie, JSZip, vite-plugin-singlefile, @fontsource/cormorant-garamond y @fontsource/source-sans-3. Rutas `#/`, `#/itinerario`, `#/encuentro/:number`, `#/entrega` con páginas vacías y layout mínimo. Importa `modules.json` en el bundle (nada de fetch a `/data/` ni a `file://`). Configura el plugin singlefile. No implementes lógica aún. Sigue `docs/PLAN_CURSOR.md`.
