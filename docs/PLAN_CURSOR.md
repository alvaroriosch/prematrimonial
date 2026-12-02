# Brief para Cursor — App web del Itinerario Prematrimonial

> **Cómo usar este documento (ahorrar tokens):** no lo pegues entero en cada chat. Empieza un chat nuevo por fase, adjunta este archivo y `modules.json`, y pega **solo el prompt corto de esa fase**. No pidas a Cursor que reescriba toda la app en cada iteración. El contenido de los 18 módulos (incluidas lecturas, oraciones y pasajes) ya está en `modules.json`: **impórtalo en el bundle, no lo vuelvas a pegar ni pidas que lo invente**.

---

## 1. Objetivo del producto

Construir una **aplicación web tipo presentación (slides)** para que una pareja revise y complete las **18 sesiones** del *Itinerario virtual de catequesis prematrimonial* de la Vicaría Episcopal Territorial Padre Misericordioso (Coordinación Vicarial de Evangelización de la Familia).

Fuente oficial (no inventar contenido):  
https://itinerarioprematrimonialvetpm.blogspot.com/2020/05/presentacion-del-itinerario.html

La app es el “cuaderno de encuentro” digital: en cada módulo debe poderse **recorrer todo el material del itinerario** (textos, lecturas, oraciones, dinámicas, preguntas, videos embebidos y enlaces), escribir respuestas y, si hace falta, adjuntar alguna foto o un video corto.

**No se publica en internet.** No hay Vercel, Netlify, GitHub Pages ni `git push` como parte del flujo. La pareja y la vicaría se envían **archivos por correo**.

Quien reciba la app debe poder abrirla en **Windows sin instalar nada**: doble clic en un `index.html` (o en un único HTML generado), preferiblemente con Microsoft Edge o Chrome. Las respuestas se **exportan** (ZIP o JSON) y se mandan por correo; la otra persona **importa** ese archivo en la misma app.

También hay una **vista de entrega imprimible a PDF**, cuidada y con la misma estética católica, para adjuntar o imprimir el cuaderno.

No es un CMS, ni la certificación oficial de la vicaría (esa la entrega la Vicaría al terminar, con vigencia de 1 año). La carátula o “constancia del cuaderno” es solo un frontispicio del trabajo de la pareja.

### Qué debe poder hacer la pareja

- Ver una portada bella (título del itinerario, vicaría, los 3 bloques) e indicar sus nombres.
- Recorrer un índice con el progreso de los 18 encuentros.
- En cada módulo, leer **toda** la información necesaria para hacer el encuentro (no solo un resumen y un enlace): intención, momentos, oraciones, lecturas completas, dinámicas, cuestionarios, preguntas a responder y videos de YouTube.
- Escribir respuestas (a veces cada uno, a veces en común) y adjuntar fotos o videos **opcionales y pocos**.
- Autoguardar en el navegador (IndexedDB) para no perder el trabajo al cerrar.
- **Exportar:** ZIP con `respuestas.json` + `media/` si hay archivos; si no hay medios, basta un JSON. Enviar por correo (límite típico de Gmail ~25 MB: avisar del peso).
- **Importar** arrastrando o eligiendo ese JSON/ZIP (el archivo que mandó la otra persona o un respaldo propio). Si ya hay un borrador local distinto, avisar y ofrecer opciones (quedarse con el local, cargar lo importado, fusionar por `updatedAt`).
- Abrir una vista final imprimible / “Guardar como PDF” con portada del cuaderno y las respuestas bien maquetadas.
- Preparar el correo a `prematrimonialvetpm@gmail.com` (`mailto` con asunto y cuerpo; el adjunto lo ponen ellos).
- Ver un checklist de los 18 encuentros (los 4 sincrónicos y el retiro solo como recordatorio informativo).

---

## 2. Contexto oficial (respetar, no reescribir)

- **18 sesiones** asíncronas, mínimo **70 minutos** cada una (~21 horas), en un plazo de **1 mes** máximo, en 3 bloques.
- Además: **4 encuentros sincrónicos** con otras parejas (los 4 jueves del mes, según el blog) y **1 retiro presencial**.
- La certificación se entrega al finalizar y tiene vigencia de **1 año**.
- Evidencias: fotos o archivo al correo `prematrimonialvetpm@gmail.com`.
- Objetivos del itinerario (página de presentación; **los módulos no traen un apartado formal de “Objetivos”**):
  1. Reconocer las virtudes que favorecen replantear el Plan de Vida de Pareja.
  2. Discernir la vocación al amor en el Plan de Dios para la vida matrimonial.
  3. Asumir el matrimonio como Sacramento del amor para la realización de su Proyecto de Vida Matrimonial.

### Los 3 bloques

| Bloque | Nombre | Experiencia | Propósito | Encuentros |
| --- | --- | --- | --- | --- |
| I | La verdad de la persona | Experiencia humana | Reconocimiento de las virtudes de una pareja realmente comprometida para la elaboración del Plan de Vida de Pareja | 1–6 |
| II | La verdad del amor | Experiencia cristiana | Discernimiento de la vida de pareja como una vocación al amor en el Plan de Dios y el Proyecto del Reino | 7–12 |
| III | La verdad del sacramento del matrimonio | Expresión de fe | Planteamiento de la vida conyugal como sacramento del amor en la elaboración del Proyecto de Vida Matrimonial | 13–18 |

Estructura de momentos (cambia por bloque; la app debe respetarla):

- Bloque I: Disponer → Presentar → Evocar → Profundizar → Generalizar → Concluir
- Bloque II: Disposición → Presentación → Encuentro → Interiorización → Conversión → Conclusión
- Bloque III: Disponer → Presentar el hecho → Ver → Discernir → Actuar → Concluir  
  (El 18 añade Testimoniar y Evaluar.)

---

## 3. Stack y empaquetado local (sin instalar, sin publicar)

**Vite + React 18 + TypeScript + Tailwind CSS.**

Por qué: Cursor lo maneja bien (menos tokens), TypeScript sujeta el modelo de datos, Tailwind expresa la paleta y los ornamentos sin un design system pesado, y el resultado es un build estático.

**Abrir en Windows con doble clic (requisito):**

- En `vite.config.ts`: `base: './'` (rutas relativas).
- Usar **`vite-plugin-singlefile`** para generar, en lo posible, **un solo `index.html`** con CSS, JS y fuentes inlined. Ese archivo (o una carpeta `dist/` compacta con `index.html` + assets relativos) es lo que se comparte por correo junto con el ZIP del cuaderno.
- **No hacer `fetch` de `modules.json` ni de `/data/…`**, porque en `file://` suele fallar. El contenido del itinerario se **importa en el bundle** (`import itinerary from './data/modules.json'`).
- Las respuestas **nunca** se cargan solas desde una carpeta del disco al abrir la app: entran por el botón **Importar** o arrastrando un JSON/ZIP. Tras importar, viven en IndexedDB.
- Probar de verdad abriendo el HTML con doble clic en Edge y en Chrome (no solo `npm run dev`).
- Los videos de YouTube sí necesitan internet en el momento de verlos. El resto del itinerario (textos, oraciones, lecturas, preguntas, borrador) debe funcionar sin red.

**Persistencia:** Dexie / IndexedDB como **guardado automático local** (debounce 400–800 ms). Un aviso discreto: “Guardado en este equipo a las …”. Eso no envía nada por correo: hay que exportar.

**Exportar / importar (JSZip):**

- Si hay fotos o videos: ZIP con `respuestas.json` (schema v1) + `media/{nn}/{fieldId}-{seq}.{ext}`.
- Si no hay medios: descargar solo `respuestas.json` (más liviano para el correo).
- Importar acepta ambos formatos (botón y drag-and-drop en portada, índice o pantalla de entrega).
- Aviso de tamaño: si el archivo a exportar supera ~20 MB (Gmail ronda los 25 MB), advertir y sugerir quitar o comprimir videos, o dejar solo fotos + JSON. Los videos son **opcionales y pocos**.

**PDF:** vista de entrega con CSS `@media print` y `window.print` (“Guardar como PDF” del navegador). Maquetación de cuaderno (portada, tipografía, ornamentos suaves, respuestas). Los videos no se incrustan en el PDF; se indica si existía un archivo o un enlace.

**No usar:** backend, cuentas, autenticación, despliegue en Vercel/Netlify/GitHub Pages, ni `fetch` a archivos locales como fuente de los módulos.

---

## 4. Dirección visual: temática católica y pasteles claros

Debe verse **cuidada, serena y digna de una entrega**, no infantil ni recargada. Inspiración: misal o cuaderno de retiro contemporáneo, papel marfil, un vitral muy suave, sin clipart ni dorados chillones.

### Paleta (tokens Tailwind / CSS)

Fondos siempre claros. Los colores “fuertes” solo en botones, chips de bloque, filetes e iconos.

| Token | Hex | Uso |
| --- | --- | --- |
| `ivory` / `background` | `#F7F1E8` | Fondo general (marfil) |
| `ivoryDeep` | `#EFE6D8` | Fondos alternos, pergamino más tostado |
| `surface` | `#FFFDF8` | Superficie de tarjeta |
| `parchment` | `#F8F1E3` | Tarjetas tipo pergamino |
| `text` | `#3F3A45` | Texto principal |
| `textMuted` | `#6E6774` | Secundario, rúbricas |
| `rose` / `primary` | `#C97B84` | Botón principal, rosa empolvado |
| `roseSoft` | `#F6E4E6` | Fondos rosa |
| `marian` | `#6B8CAE` | Azul mariano (iconos, filetes) |
| `marianSoft` | `#E4EEF6` | Fondos azul claro |
| `gold` | `#C4A574` | Dorado suave (cruces, filetes, tipografía de lujo puntual) |
| `goldSoft` | `#F4EBD9` | Fondos arena / oro pálido |
| `sage` / `secondary` | `#7BA39A` | Salvia (éxito, progreso) |
| `sageSoft` | `#E4F0ED` | Fondos salvia |
| `lilac` / `accent` | `#8B7CB3` | Lila (detalles del bloque II) |
| `lilacSoft` | `#EDE7F6` | Fondos lila |
| `border` | `#E6DDD4` | Bordes |
| `block1` | `#F3E6D8` | Bloque I — humanidad / tierra (marfil cálido, durazno) |
| `block2` | `#E4EEF6` | Bloque II — fe / Espíritu (azul mariano claro) |
| `block3` | `#F4EBD9` | Bloque III — sacramento / alianza (dorado suave) |

### Tipografía (empaquetar en el bundle, sin depender de internet)

Instalar p. ej. `@fontsource/cormorant-garamond` y `@fontsource/source-sans-3` (woff2) e importarlos en el CSS de la app para que el HTML único las lleve dentro.

- **Títulos, portada, rúbricas de momentos, oraciones:** *Cormorant Garamond* (o *Playfair Display* si hubiera problema de licencia/archivos), pesos 500–700, con itálica para citas y oraciones.
- **Cuerpo, instrucciones, campos de texto, UI:** *Source Sans 3* (alternativas aceptables: *Nunito Sans* o *Carlito*), 16 px mínimo en cuerpo, interlineado holgado (1.5–1.7).
- Contraste AA. En oraciones, un poco más de interlineado y la serif en itálica.

### Ornamentos e iconografía (SVG propios, ligeros, en `src/assets/icons/`)

Usar con **mucha contención** (un motivo por sección, no un collage):

- Cruz latina simple o cruz floreada muy fina (separadores, portada).
- Alianzas / anillos entrelazados (portada, entrega, bloque III).
- Paloma del Espíritu Santo, trazo lineal (disposición, oraciones).
- Vitral suave: no una foto, sino un degradado o un geométrico muy transparente en la cabecera (rosas, azules, oro pálido).
- Filigranas y filetes: divisores horizontales con una flor o cruz diminuta al centro (`OrnamentDivider`).
- Tarjetas **tipo pergamino**: fondo `parchment`, borde `goldSoft`, sombra muy suave, esquinas apenas redondeadas.

No usar emojis como iconografía principal. No imitar un escudo diocesano oficial ni el logo de la Arquidiócesis si no se tiene permiso; basta el nombre de la Vicaría en texto.

### Componentes visuales

- `OrnamentDivider`, `ParchmentCard`, `StainedGlassHeader` (degradado sutil)
- `IconCross`, `IconRings`, `IconDove` (SVG)
- `CoverPage` — portada con título *Itinerario virtual de catequesis prematrimonial*, nombre de la Vicaría, los 3 bloques, un motivo (anillos o paloma) y el campo de nombres
- `ModuleHeader` — número, título, chip de bloque, intención en tarjeta pergamino
- `PrayerBlock` — serif itálica, rúbricas “Él / Ella / Juntos” cuando aplique
- `ReadingBlock` — lectura o pasaje completo, tipografía cómoda, enlace a la fuente
- `DeliveryPreview` y **`WorkbookCover`** (carátula / constancia del cuaderno, no certificado oficial): nombres de la pareja, fecha, “Cuaderno de encuentro de los 18 módulos”, lista breve de encuentros completados. Sale en la impresión/PDF.

Look general: mucho aire, márgenes de libro, no un dashboard. En móvil, las mismas tarjetas apiladas, ornamentos más simples.

---

## 5. Estructura de carpetas

```text
itinerario-prematrimonial/
├── .cursor/                      # reglas y comandos del agente (no borrar)
├── .cursorignore
├── docs/
│   └── PLAN_CURSOR.md
├── README-INSTALACION.md         # cómo abrir este workspace en Cursor (Windows)
├── README.md                     # cómo abrir la app (doble clic), exportar, importar, imprimir
├── package.json
├── index.html
├── vite.config.ts                # base: './' + vite-plugin-singlefile
├── tailwind.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                 # tokens, fuentes locales, print
    ├── data/
    │   ├── modules.json          # itinerario completo (bundle)
    │   └── loadItinerary.ts
    ├── types/
    │   └── models.ts
    ├── db/
    │   ├── database.ts           # Dexie: borrador local
    │   ├── merge.ts              # fusión importado vs borrador
    │   └── repo.ts
    ├── lib/
    │   ├── progress.ts
    │   ├── exportBundle.ts       # JSON o ZIP
    │   ├── importBundle.ts
    │   └── exportPrint.ts
    ├── assets/
    │   └── icons/                # cruz, anillos, paloma (SVG)
    ├── hooks/
    ├── components/
    │   ├── layout/
    │   ├── visual/               # OrnamentDivider, ParchmentCard, icons
    │   ├── ui/
    │   └── module/               # ReadingBlock, PrayerBlock, Questionnaire…
    └── pages/
        ├── CoverPage.tsx
        ├── IndexPage.tsx
        ├── ModulePage.tsx
        └── DeliveryPage.tsx      # importar, exportar, PDF, carátula
```

Salida de build (lo que se envía por correo, aparte del cuaderno):

```text
dist/index.html                   # idealmente un único archivo
# o dist/index.html + assets relativos, en un ZIP liviano de la app
```

Rutas de la SPA (HashRouter recomendado, más fiable en `file://`): `#/`, `#/itinerario`, `#/encuentro/:number`, `#/entrega`.

---

## 6. Modelo de datos y flujo de archivos

Dos mundos: el **itinerario** (`modules.json`, va en el bundle) y el **cuaderno** (`respuestas.json`, lo genera la pareja).

### Itinerario (ya viene en modules.json)

Cada módulo trae `intention`, `presentar`, `videos`, `moments` (instrucciones, `prayerId`, `activities`, `questionnaireIds`) y `resources[]`.

En cada recurso, cuando se pudo extraer:

- `text`: cuerpo completo (lecturas, oraciones, poema, pasajes bíblicos)
- `fullTextExtracted: true`
- a veces `embeddedQuestions` (preguntas detectadas en la subpágina; pueden incluir preguntas del propio texto bíblico). **No convertir automáticamente todas en campos de entrega.** Mostrarlas en la lectura. Los campos oficiales a guardar siguen siendo `moments.activities` y los `questionnaires`.

Las **letras de canciones** tienen `copyrightRestricted: true` y no llevan `text`. Mostrar título, autor si se conoce, el video embebido y el enlace a la fuente.

El formulario de evaluación del 18 queda como enlace (`pending: true`).

Las oraciones comunes están en `sharedPrayers` (incluida “Estás con nosotros”).

### Cuaderno (`respuestas.json`, schema v1)

```ts
type AnswersBundle = {
  schemaVersion: 1;
  exportedAt: string | null;
  basedOnExportedAt: string | null; // exportedAt del bundle del que partió este borrador (p. ej. al importar)
  couple: CoupleProfile;
  progress: ModuleProgress[];
  answers: FieldAnswer[];
  questionnaires: QuestionnaireAnswer[];
};

type FieldAnswer = {
  fieldId: string;
  moduleNumber: number;
  value: string;
  media: MediaRef[];
  updatedAt: string;            // ISO
};

type MediaRef = {
  path: string;                 // "media/05/m5-e-media-01.jpg"
  name: string;
  mime: string;
  size?: number;
  externalUrl?: string;         // opcional, p. ej. YouTube no listado si el video es pesado
};
```

Nombres estables de medios: `media/{nn}/{fieldId}-{seq}.{ext}`.

### Borrador local e importación

- El trabajo diario se guarda en IndexedDB (bundle + blobs).
- Al abrir la app, se carga el borrador local. **No** se intenta leer archivos del disco por `fetch`.
- Al **importar** un JSON/ZIP: si no hay borrador, se carga tal cual. Si hay borrador y no es el mismo bundle (`basedOnExportedAt` / contenido distinto), diálogo: quedarse con el local, cargar lo importado (ofrecer exportar antes), o fusionar por `updatedAt` (gana el más reciente; en empate, el local). Nunca pisar en silencio.
- Autoguardado. Un módulo puede marcarse completo cuando los `deliverable` obligatorios tienen texto. Medios opcionales no bloquean.

---

## 7. Contenido de los 18 módulos

**Fuente de verdad:** `modules.json`. Copiarlo a `src/data/modules.json` e importarlo en el bundle.

No inventar textos. Si un recurso está `copyrightRestricted` o `pending`, respetarlo.

### Títulos

**Bloque I — La verdad de la persona**

1. Construimos nuestra libertad  
2. Descubrimos nuestro sentido de vida  
3. Organizamos nuestro plan de vida  
4. Fundamentamos nuestra relación en la comprensión  
5. Buscamos nuestro equilibrio creativo *(sin video; usa una dinámica)*  
6. Renovamos nuestra vida de pareja  

**Bloque II — La verdad del amor**

7. Dios Padre nos crea a su imagen y semejanza  
8. Peregrinamos en la Fe  
9. Vivimos en abandono y perdón  
10. Permanecemos en la presencia del Señor  
11. Libres para amar como el Padre nos ama  
12. Somos y amamos como Jesús  

**Bloque III — La verdad del sacramento del matrimonio**

13. ¿Qué se espera de nosotros como matrimonio?  
14. Formamos nuestra identidad matrimonial  
15. Configuramos nuestro horizonte matrimonial  
16. Establecemos nuestros compromisos matrimoniales  
   *(El cuadro de la presentación dice “metas”; el título de la página del encuentro, que es el que usamos, dice “compromisos”.)*  
17. Determinamos los significados propios de nuestra sexualidad matrimonial  
18. Configuramos nuestra cultura matrimonial y familiar  

### Qué hay incrustado

- Lecturas de las subpáginas, poema “Ser libre”, oraciones (incluidas las de subpágina: invocación, Verdier, abandono, elevación, acogida, deporte de amar, “Estás con nosotros”), pasajes bíblicos y cuestionarios/dinámicas (estos últimos en `questionnaires`, no hace falta repetir el `text`).
- 25 reproducciones de video (20 IDs de YouTube). El `fJzfk_UaRRs` (silenciamiento del P. Ignacio Larrañaga) se repite en 7–12 como ejercicio de disposición, no como oración. Embeber con `https://www.youtube.com/embed/{youtubeId}`.

### Qué no está incrustado a propósito

- Letras de “Por el resto de mi vida” y “Nadie como tú”: título + video + enlace al blog.
- Formulario Google del encuentro 18: solo enlace.

La app, en cada encuentro, debe mostrar el `text` de los recursos en un `ReadingBlock` o `PrayerBlock` (desplegable largo, pero completo), no limitarse a “abra este enlace”. El enlace a la fuente se ofrece como referencia.

---

## 8. Pantallas

### Portada (`#/`)

Portada de temática católica: título del itinerario, Vicaría, los 3 objetivos y los 3 bloques, un ornamento (anillos o paloma), nombres de la pareja. Instrucciones breves del itinerario (70 min, 1 mes, correo de entrega, 4 sincrónicos + retiro). Acciones: comenzar / continuar, e **Importar cuaderno** (también por arrastre).

### Índice (`#/itinerario`)

Tres secciones en color de bloque. 18 tarjetas (número, título, estado, porcentaje). Barra de progreso. Acceso a la entrega.

### Módulo (`#/encuentro/:number`)

Navegación entre encuentros y entre momentos (rail en escritorio, chips en móvil). Arriba: intención (y el propósito del bloque; no inventar una lista de “objetivos”). En cada momento:

- Duración e instrucciones.
- Oración completa (`sharedPrayers` o recurso).
- Video(s) de ese momento.
- **Lecturas y pasajes completos** (`resource.text`) en tarjeta pergamino, además del enlace.
- Cuestionario o dinámica interactivos.
- Campos de respuesta.
- Carga opcional de foto/video, con aviso de peso.
- “Guardado en este equipo a las …”.

### Entrega (`#/entrega`)

- Checklist de los 18 encuentros.
- Carátula del cuaderno (nombres, fecha, encuentros completados) — deja claro que **no sustituye** el certificado oficial de la Vicaría.
- Vista previa imprimible / Guardar como PDF (bonita, con ornamentos suaves).
- Exportar ZIP o JSON; Importar (botón y arrastre).
- Aviso si el archivo supera ~20 MB.
- `mailto` a `prematrimonialvetpm@gmail.com`.
- Recordatorio informativo de sincrónicos, retiro y formulario de evaluación (18).

---

## 9. Fases y prompts cortos

Una fase por conversación en Cursor (si el workspace trae `.cursor/commands`, usar el comando de esa fase). No pegar el plan ni `modules.json` en el chat: están en `docs/PLAN_CURSOR.md` y `src/data/modules.json`.

### Fase 0 — Andamiaje

```text
El workspace ya incluye .cursor/, docs/PLAN_CURSOR.md y src/data/modules.json: no los borres ni regeneres el JSON. Crea el proyecto Vite + React + TypeScript + Tailwind EN ESTA misma carpeta (Windows). Si usas npm create vite, hazlo en un directorio temporal y fusiona, conservando esos archivos. base: './'. Instala react-router-dom (HashRouter), Dexie, JSZip, vite-plugin-singlefile, @fontsource/cormorant-garamond y @fontsource/source-sans-3. Rutas #/, #/itinerario, #/encuentro/:number, #/entrega con páginas vacías y layout mínimo. Importa modules.json en el bundle (nada de fetch a /data/ ni a file://). Configura el plugin singlefile. No implementes lógica aún.
```

### Fase 1 — Tipos y carga

```text
Crea src/types/models.ts alineado con modules.json (incluidos resource.text, copyrightRestricted, pending) y el AnswersBundle schema v1 del plan. Loader tipado que importa el JSON. Verifica 18 módulos en orden y que prayerId y questionnaireIds existan. No inventes contenido.
```

### Fase 2 — Tema visual católico

```text
Implementa AppShell, tokens de la paleta (marfil, rosa empolvado, azul mariano, dorado suave, salvia, lila), fuentes locales Cormorant Garamond + Source Sans 3, OrnamentDivider, ParchmentCard e iconos SVG ligeros (cruz, anillos, paloma). Que se vea sereno en desktop y móvil, también en la vista print. Todavía sin formularios complejos.
```

### Fase 3 — Portada e índice

```text
Construye CoverPage (portada católica con el título del itinerario, vicaría, 3 bloques, nombres, importar por botón/arrastre) e IndexPage (18 encuentros por bloque, progreso). Solo textos de modules.json / meta.
```

### Fase 4 — Vista del módulo (contenido completo)

```text
Implementa ModulePage: intención, momentos, videos embebidos, oraciones y ReadingBlock con el text completo de cada recurso, más ActivityField. Navegación entre momentos y encuentros. Las letras copyrightRestricted se muestran solo con título, video y enlace, sin pegar la letra. Los cuestionarios pueden quedar como placeholder en esta fase.
```

### Fase 5 — Cuestionarios y dinámicas

```text
Implementa Questionnaire según modules.json → questionnaires (likert, sí/no, V/F, matriz, dinámica, cuestionario abierto). Enlázalo donde haya questionnaireIds. No cambies el texto de los ítems.
```

### Fase 6 — Autoguardado IndexedDB

```text
Implementa Dexie como único almacén local (bundle + blobs). Autoguardado con debounce. Al abrir, recuperar el borrador. Hooks useCouple, useModuleAnswers y useProgress. Sin fetch de archivos del disco y sin backend.
```

### Fase 7 — Fotos/videos opcionales

```text
MediaUploader en campos type=media. Nombres estables media/{nn}/{fieldId}-{seq}.{ext}. Aviso si el archivo supera ~8–10 MB y si el export total se acerca a 20 MB (límite típico de Gmail ~25 MB). Videos pocos y opcionales; permitir externalUrl (p. ej. YouTube no listado) como alternativa. El encuentro 18 admite testimonio en archivo o enlace.
```

### Fase 8 — Exportar, importar, PDF y entrega

```text
DeliveryPage: checklist; exportar JSON si no hay medios o ZIP (respuestas.json + media/); importar por botón y arrastre, con diálogo de conflicto (local vs importado, fusión por updatedAt); vista imprimible/PDF bella con carátula del cuaderno (no certificado oficial) y mailto a la vicaría. Documenta en el README: abrir con doble clic, exportar, enviar por correo, importar.
```

### Fase 9 — Pulido y prueba en file://

```text
Haz el build singlefile (base './'), ábrelo con doble clic en Edge/Chrome y comprueba que módulos, lecturas, autoguardado, importar/exportar e impresión funcionan sin un servidor. Revisa contraste, teclado, estados vacíos y que ningún texto pastoral haya sido inventado. Corrige UI y bugs.
```

---

## 10. Criterios de aceptación

- 18 encuentros con los títulos de `modules.json`, en 3 bloques, con su propósito oficial.
- Cada módulo muestra su intención real y **no inventa** objetivos formales.
- En cada encuentro se puede leer **el material completo** necesario para recorrerlo: textos de momentos, oraciones, lecturas y pasajes incrustados, dinámicas/cuestionarios, preguntas de entrega y videos embebidos. No basta un índice de enlaces.
- Letras con `copyrightRestricted` no se pegan; sí hay video y enlace.
- El formulario del 18 es un enlace, no un texto inventado.
- La app se abre en Windows **sin instalar nada**, con doble clic en el HTML de producción (`base: './'`, HashRouter, contenido de módulos en el bundle). No depende de `fetch` a archivos locales ni de un deploy.
- Autoguardado en IndexedDB; sobrevive a cerrar la pestaña.
- Exportar genera JSON (sin medios) o ZIP (`respuestas.json` + `media/`). Importar esos archivos por botón o arrastre. Si choca con un borrador local, hay aviso y opciones; no se pisa en silencio.
- Aviso de tamaño cerca del límite de adjuntos de correo (~25 MB). Videos opcionales y pocos.
- Vista de entrega / PDF bella, con carátula del cuaderno (sin hacerse pasar por el certificado oficial de la Vicaría) y camino `mailto` a `prematrimonialvetpm@gmail.com`.
- Estética católica en pasteles: tipografías acordadas, fondos marfil, ornamentos sutiles, tarjetas pergamino, colores de bloque. Fuentes locales, sin depender de Google Fonts en tiempo de ejecución.
- YouTube puede requerir internet; el resto debe poder leerse sin red.
- Avisos de “verificar vigencia” en Zoom, retiro y formulario.
- Atribución a la Vicaría y citas ya presentes en el blog (Gottman, Fisher, etc.).

---

## 11. Pendientes (no inventar)

- No hay apartado formal de “Objetivos” en las páginas de los módulos; no fabricarlo.
- Letras de “Por el resto de mi vida” y “Nadie como tú”: no incrustadas por derechos de autor (título, video, enlace).
- Formulario de evaluación del encuentro 18: solo el enlace de Google Forms (`https://forms.gle/B3UHXjgCbr7aZoMXA`); puede cambiar.
- Encuentro 16: el cuadro de presentación dice “metas”; la página del encuentro (la que usamos) dice “compromisos”.
- Erratas de la fuente se conservan cuando aparecen en el texto extraído (p. ej. “Clavario”, “No preguntamos” interpretado en las instrucciones como “Nos preguntamos”, “y no unimos en el amén” en la rúbrica de “Estás con nosotros”).
- Zoom, fechas de retiro 2026 y formulario: verificar vigencia (extracción al 27 nov 2026).
- En el encuentro 10 el blog menciona una vez `comunionvetpm@arquibogota.org.co`; el correo oficial es `prematrimonialvetpm@gmail.com`.
- `embeddedQuestions` es una ayuda de detección automática; las preguntas oficiales de entrega son las de `moments.activities`.

---

## 12. Notas para Windows + Cursor

- Abrir primero la carpeta del workspace (la que trae `.cursor/`, `docs/` y `src/data/modules.json`). Ver `README-INSTALACION.md`.
- Crear el proyecto con `npm create vite@latest` en PowerShell, **sin borrar** los archivos ya incluidos. Si la carpeta no está vacía, generar Vite en un directorio temporal y fusionar. Si `&&` falla, usar `;`.
- El artefacto para la pareja: el HTML (o ZIP liviano) de la app + el JSON/ZIP del cuaderno, enviados por correo. Abrir con doble clic en Edge o Chrome. Probar ese camino en la fase 9, no solo el servidor de desarrollo.
- HashRouter evita que las rutas se rompan en `file://`.
- No hace falta commitear respuestas de la pareja. No subir videos grandes al correo ni al repo; si un testimonio pesa, usar un enlace no listado.
- Para no gastar tokens: una fase por chat (comandos en `.cursor/commands`), leer el plan y el JSON del disco en vez de pegarlos, diffs pequeños.
