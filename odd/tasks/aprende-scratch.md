# aprende-scratch

Web en Astro para que un niño de 7 años repase y practique Scratch con mini tutoriales encadenados.
Repo independiente en /home/felix/aprende-scratch. Fase actual: diseño visual.

## Specs

- S1: "crear una web que sir de plataforma para aprender scratch"
- S2: "Le doy clases a un niño de 7 años, pero creo que le cuesta entender y recordar algunas cosas y quiero que tenga un lugar donde repasar estructuras y practicar a crear cosas con pequeños tutoriales de programas."
- S3: "Cada programa enseña algo que es aplicable en el siguiente hasta conocer todos los elementos de scratch."
- S4: "La web la construiremos en Astro"
- S5: Práctica: "Ver bloques + hacerlo en Scratch" — "La web muestra los pasos con bloques dibujados; él lo construye en el editor real de Scratch"
- S6: Apoyos: "Botón para leer en voz alta", "Estrellas / progreso guardado", "Fichas de repaso por bloque", "Texto mínimo, muy visual"
- S7: Ubicación: "Repo nuevo e independiente" en "/home/felix/aprende-scratch"
- S8: Primer paso: "Diseño visual primero"
- S9: "me gustaria una primera pagiana de bienvenida, donde se pueda elegir diferentes paths. Este,el actual sería el de iniciacion?"
- S11: "me gustaria que apareciera el gato de scratch para cuando le das al boton para que la voz explique y que tambien en contenido este escrito"
- S12: Pantalla de lección: "Nuevas direcciones en el canvas" — "2-3 propuestas nuevas solo para la pantalla de lección, y eliges"
- S13: Handoff: "Implement the design artboard design/leccion-pasos/03-bloques-y-escenario.html" — "Cada paso enseña lo que pones y lo que verás en el escenario: une causa y efecto; dos focos de atención y los disfraces del escenario son dibujos aproximados". "Take colors, typography, spacing, radius and shadows from design/system.md". "This handoff itself commits nothing."
- S14: Temario y assets: "ok usa los assets oficiales" (respuesta a la propuesta de juegos por camino y a las opciones de imágenes: biblioteca oficial de Scratch)
- S10: "Mi idea es que haya diferentes paths y que la dificualtad augmente progresivamentes, mientras exploramos los diferentes bloques y estructuras de jogica"

## Tasks

- [x] T1 (S1, S2, S5, S6, S8) Direcciones de diseño en design/leccion-scratch/ — inline — elegido 02-mapa-aventura — commit: 09cf1a0
- [ ] T2 (S3, S10, S14) Temario por caminos (Iniciación, Animación, Juegos, Creador): lecciones encadenadas y qué enseña cada una — inline — commit: pendiente
- [x] T3 (S4, S7) Proyecto Astro base con el diseño elegido (portada mapa de aventura, artboard 02) — inline — commit: 6019785, 42dd42f
- [x] T8 (S9, S10) Página de bienvenida con selección de paths (artboard bienvenida-paths/01-islas); el mapa actual pasa a ser el path de iniciación — inline — commit: 693dfc3 (diseño en 09cf1a0)
- [x] T9 (S11) Al pulsar 🔊 aparece el gato de Scratch con un bocadillo que muestra escrito lo que dice la voz — inline — commit: 7b9d42a
- [x] T10 (S5, S6, S11, S12) Direcciones de diseño de la pantalla de lección en design/leccion-pasos/ — worker — commit: 141e2be
- [x] T4 (S5, S6, S11, S13) Página de lección /leccion/<id>/ según artboard leccion-pasos/03-bloques-y-escenario: pasos con bloques dibujados + escenario, 🔊 con el gato, 3 estrellas guardadas en el progreso — worker — commit: 5ecb6cf
- [x] T5 (S6) Estrellas / progreso guardado en el navegador — cubierto por T4 (saveStars) y T3 (mapState) — commit: 42dd42f, 5ecb6cf
- [ ] T6 (S6, S8) Fichas de repaso por bloque: direcciones de diseño en design/fichas-bloques/ (worker), luego implementación en /fichas/ — commit: pendiente
- [ ] T7 (S3) Contenido de las lecciones del temario — commit: pendiente

## Log

- L1: "ok la idea es crear una web que sir de plataforma para aprender scratch. Le doy clases a un niño de 7 años, pero creo que le cuesta entender y recordar algunas cosas y quiero que tenga un lugar donde repasar estructuras y practicar a crear cosas con pequeños tutoriales de programas. Cada programa enseña algo que es aplicable en el siguiente hasta conocer todos los elementos de scratch. La web la construiremos en Astro"
- L2: Respuestas del usuario: ubicación "Repo nuevo e independiente"; práctica "Ver bloques + hacerlo en Scratch"; apoyos "Botón para leer en voz alta, Estrellas / progreso guardado, Fichas de repaso por bloque, Texto mínimo, muy visual"; primer paso "Diseño visual primero"; ruta "/home/felix/aprende-scratch"; carpeta bcn_42_subjects/scratch: "Borrarla" (borrada).
- L3: Diseño escrito en design/leccion-scratch/: 01-paso-a-paso.html (Paso a paso), 02-mapa-aventura.html (Mapa de aventura), 03-tira-y-fichas.html (Tira cómica + fichas). Pendiente de elección del usuario.
- L4: Handoff del canvas: "Implement the design artboard design/leccion-scratch/02-mapa-aventura.html" — "Tradeoff: Portada tipo juego que muestra el camino y las estrellas, muy motivador; más decoración y hace falta otra pantalla para los pasos". "This handoff itself commits nothing." Se implementa dentro de T3; la pantalla de pasos queda para T4.
- L5: T3 implementado sin commit: Astro 6.4.8 (Astro 7 exige Node >=22.23.4; aquí hay 22.22.2). Portada en src/pages/index.astro + components MapStop/NextLesson/BlockChip; lecciones provisionales en src/data/lessons.ts (las sustituye T2); lógica de progreso en src/lib/progress.ts (clave localStorage `aprende-scratch:progress`, {id: estrellas 0..3}). Evidencia: npm test 5/5 (RED observado antes), npm run build OK, HTML servido con 6 paradas y 7 paneles. Sin verificar en navegador: el cableado del script del lado del cliente (no hay navegador headless en WSL). npm audit: 6 avisos en Astro 6 (1 critical en astro), corregidos en Astro 7 al actualizar Node. Enlaces /leccion/<id>/ y /fichas/ dan 404 hasta T4/T6.
- L6: Usuario: "actualiza node" → "listo esta actualizado" (Node 22.24.0 vía apt NodeSource). Proyecto subido a Astro 7.5.1 + `npm audit fix` (sin --force). Evidencia: npm test 5/5, build OK, dev server sirve la portada. Quedan 4 avisos moderados (css-what vía svgo dentro de astro; solo se arreglan con --force, que degradaría astro). Astro 7 deja `astro dev` en segundo plano: parar con `npx astro dev stop`.
- L7: Usuario: "me gusta, pero me gustaria una primera pagiana de bienvenida, donde se pueda elegir diferentes paths. Este,el actual sería el de iniciacion? Mi idea es que haya diferentes paths y que la dificualtad augmente progresivamentes, mientras exploramos los diferentes bloques y estructuras de jogica". Reabre T2 (temario por paths) y añade T8.
- L8: Respuestas del usuario: paths "4 paths: Iniciación, Animación, Juegos, Creador" (Iniciación: eventos, movimiento, repetir → Animación: apariencia, sonido, disfraces → Juegos: si/entonces, sensores, variables → Creador: operadores, listas, mis bloques, clones); desbloqueo "Todos abiertos, con nivel de dificultad visible"; diseño "Varias direcciones en el canvas y eliges".
- L9: Sistema de diseño sincronizado desde src/styles/global.css en design/system.md + design/system.html. Diseño de bienvenida en design/bienvenida-paths/: 01-islas.html (Islas), 02-escalera.html (Escalera de tarjetas), 03-gato-guia.html (Gato guía). Pendiente de elección del usuario. Nota: los chips de bloque con texto blanco sobre algunos colores de Scratch (p. ej. movimiento #4c97ff) no llegan a contraste AA en texto pequeño; decidir al implementar.
- L10: Handoff del canvas: "Implement the design artboard design/bienvenida-paths/01-islas.html" — "Tradeoff: Mundo de juego coherente con el mapa, muy motivador; muestra poca información de cada camino". "Take colors, typography, spacing, radius and shadows from design/system.md". "This handoff itself commits nothing." Elegido 01-islas; 02-escalera y 03-gato-guia quedan como alternativas.
- L11: T8 implementado sin commit. `/` = bienvenida con islas (src/pages/index.astro, components Island/LevelBars/ReadAloud/SiteHeader); el mapa pasa a `/camino/<id>/` (src/pages/camino/[path].astro) con botón "⬅ Caminos"; caminos sin lecciones muestran "¡Este camino está en construcción!". Datos en src/data/paths.ts (solo Iniciación tiene lecciones hasta T2). Lógica en src/lib/paths.ts: todos los caminos abiertos; se recomienda ("Empieza aquí") el primer camino con lecciones pendientes. Evidencia: RED observado en tests/paths.test.ts, npm test 9/9, build OK (5 páginas), rutas 200. Desviación del artboard: la etiqueta "Empieza aquí" usa --accent-dark en vez de --accent para contraste AA con texto de 15px. Sin verificar en navegador el script del lado del cliente.
- L12: Usuario: "comitea". Rama feat/aprende-scratch: 09cf1a0 docs(design), 6019785 build (Astro 7), 42dd42f feat(map), 693dfc3 feat(paths); este documento va en el commit siguiente. T8 sigue abierta hasta la revisión visual. Sin push.
- L13: Usuario: "todo se be bien" — revisión visual de la bienvenida y el mapa aprobada; T8 cerrada.
- L14: Propuesta de temario (6 lecciones por camino) enviada; pendiente de respuesta del usuario.
- L15: Usuario: "me gustaria que apareciera el gato de scratch para cuando le das al boton para que la voz explique y que tambien en contenido este escrito". Se usa el disfraz oficial del gato (cdn.assets.scratch.mit.edu, asset bcf454acf82e4504149f7ffe07081dbc.svg) en public/scratch-cat.svg; el gato de Scratch es marca de la Scratch Foundation, uso educativo privado.
- L16: T9 implementado en 7b9d42a: src/components/CatHelper.astro (en Base layout), ReadAloud.astro muestra el gato + bocadillo, "🔁 Otra vez", cerrar con ✕ o Escape; sin síntesis de voz el texto aparece igual. Evidencia: build OK, páginas sirven #cat-helper y /scratch-cat.svg (200 image/svg+xml), npm test 9/9. Sin test automático: comportamiento solo de DOM/voz, sin navegador headless; pendiente revisión visual del usuario.
- L17: Usuario: "el gato funciona" — revisión visual de T9 aprobada; T9 cerrada.
- L18: Usuario elige "Primero la página de lección" (T4) antes del temario (T2).
- L19: Usuario elige "Nuevas direcciones en el canvas" para la pantalla de lección → T10.
- L20: T10: diseño de la pantalla de lección en design/leccion-pasos/: 01-un-paso-cada-vez.html (Un paso cada vez), 02-tira-de-pasos.html (Tira de pasos), 03-bloques-y-escenario.html (Bloques y escenario). Bloques con texto --ink en todas las categorías (corrige el contraste AA del texto blanco). Pendiente de elección del usuario.
- L21: Handoff del canvas: elegido leccion-pasos/03-bloques-y-escenario; 01 y 02 quedan como alternativas. El usuario no respondió a las dos preguntas (regla de 3 estrellas; texto oscuro en bloques): se toma el artboard elegido como especificación (las tres estrellas del artboard y texto --ink en todos los bloques, también en BlockChip) y se informa.
- L22: T4 implementado por worker en 5ecb6cf: src/pages/leccion/[lesson].astro, ScratchBlock/ScratchScript/LessonStage, src/lib/script.ts, saveStars/lessonStars en src/lib/progress.ts; solo el-gato-baila tiene pasos. Evidencia (re-ejecutada por el padre): npm test 19/19 con RED previo, build 11 páginas, rutas 200. Sin probar en navegador. Abierto: chips 18px con texto oscuro en Apariencia/Sonido ~3.9-4.3:1; design/system.md desactualizado (chips ahora texto oscuro).
- L23: Usuario: "que juegos vamos a implementar y que assets (objetos y disfraces) necesitariamos" y "superyolo".
- L24: Usuario: "la pagina esta bien" — T4 aprobada en navegador; T5 queda cubierta (las estrellas se guardan, suman en la cabecera y marcan la lección en el mapa).
- L25: 441ab81: chips de bloque a 19px/800 con texto --ink (texto grande → AA en todas las categorías); design/system.md y system.html sincronizados (chips con texto oscuro, ScratchBlock, CatHelper). Tests 19/19, build 11 páginas.
- L26: Con "superyolo" el padre continúa con T6 (S8 "Diseño visual primero"): direcciones de diseño de las fichas antes de implementar.
- L27: T6 diseño (worker) en design/fichas-bloques/: 01-album-cromos.html (Álbum de cromos), 02-memoria.html (Memoria, una ficha cada vez), 03-caja-herramientas.html (Caja de herramientas, cajones como Scratch). 14 bloques de 7 categorías; aprendido = lección con al menos una estrella (lecciones 1-3); `girar 15 grados`, `al presionar tecla espacio` y `por siempre` no están en src/data/lessons.ts y se muestran como «Lo aprenderás en el camino Animación/Juegos» hasta T2. Pendiente de elección del usuario.
- L28: Diseño de fichas commiteado en a142880; pendiente de elección del usuario. Usuario: "ok usa los assets oficiales" → se aprueba el temario propuesto (6 lecciones x 4 caminos, juego final por camino) y se usan imágenes de la biblioteca oficial de Scratch para el escenario. T2 en curso.
