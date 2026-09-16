# Definition of Done (DoD) - Módulo de Noticias y Publicaciones (RFC-001 / PRD-02)

Este documento detalla la lista exhaustiva de pruebas, validaciones y criterios de aceptación que deben cumplirse para dar por finalizada la implementación y verificación del **Módulo de Noticias y Publicaciones** en el Panel Administrativo (Next.js) y su integración con el backend.

---

## 1. Navegación y Acceso

- [ ] En el menú lateral (Sidebar), aparece la opción **"Noticias"** con su respectivo ícono (`Newspaper`).
- [ ] Al hacer clic en "Noticias" o "Gestión de Noticias", redirige a la ruta `/news`.
- [ ] El layout principal del panel administrativo envuelve la página mostrando el Sidebar, la barra superior (TopBar), el selector de empresa y el perfil del usuario.
- [ ] El Breadcrumb superior refleja correctamente la navegación dinámica del módulo (`Noticias > ...`).

---

## 2. Listado Principal de Noticias (`/news`)

- [ ] **Renderizado de Tabla:** La tabla carga correctamente mostrando las columnas: _Título_, _Categoría_, _Estado_, _Fecha_ y _Acciones_.
- [ ] **Badges de Idioma:** En la columna _Título_, se muestran etiquetas indicadoras de traducción:
  - [ ] Badge `ES` (Español) visible en todas las noticias.
  - [ ] Badge `EN` (Inglés) visible únicamente si la noticia contiene traducción en inglés.
- [ ] **Badge de Estado:**
  - [ ] Las noticias en estado `BORRADOR` se muestran con badge secundario/gris y el ícono de edición.
  - [ ] Las noticias en estado `PUBLICADO` se muestran con badge primario y el ícono de globo terráqueo.
- [ ] **Formato de Categorías y Fechas:**
  - [ ] Las categorías (`NOTICIA`, `COMUNICADO`, `EVENTO_SOCIO`) se muestran formateadas y legibles.
  - [ ] Las fechas se formatean en estándar `DD/MM/YYYY`.
- [ ] **Estados de Carga y Vacío:**
  - [ ] Muestra `Skeleton` loaders mientras React Query obtiene la información de `/api/v1/news/admin`.
  - [ ] Muestra mensaje amigable si la lista de noticias está vacía.
- [ ] **Acciones Rápidas (Hover):** Al pasar el cursor sobre una fila, aparecen los botones de:
  - [ ] _Ver Detalle_ (ojo) -> navega a `/news/[id]`.
  - [ ] _Editar_ (lápiz) -> navega a `/news/[id]/edit`.
  - [ ] _Eliminar_ (basurero) -> abre el diálogo modal de confirmación.

---

## 3. Creación de Noticias (`/news/new`)

- [ ] El botón **"Nueva Noticia"** en el listado redirige a `/news/new`.
- [ ] **Configuración General:**
  - [ ] Selector de Categoría con las opciones: _Noticia_, _Comunicado_, _Evento de Socio_.
  - [ ] Selector de Estado con las opciones: _Borrador_, _Publicado_.
  - [ ] Campo para ingresar URL o subir archivo de Imagen de Portada.
- [ ] **Subida de Imagen de Portada (Media Module):**
  - [ ] Al seleccionar un archivo de imagen local, se envía al endpoint `POST /api/v1/media`.
  - [ ] Se muestra un indicador de carga (`Loader2` spinner) mientras el archivo se sube.
  - [ ] Al finalizar la subida, se previsualiza la imagen en un contenedor ratio 16:9 y se asigna automáticamente la URL devuelta al formulario.
  - [ ] Si la subida falla, se muestra una alerta Toast de error sin romper el formulario.
- [ ] **Pestañas de Idioma (Tabs i18n):**
  - [ ] Pestaña **Español (Principal):** Contiene campos para _Título_, _Resumen corto_ y _Contenido Completo_.
  - [ ] Pestaña **Inglés:** Contiene campos para _Title (English)_, _Short Summary (English)_ y _Full Content (English)_.
- [ ] **Editor de Texto Enriquecido (TipTap WYSIWYG):**
  - [ ] La barra de herramientas permite aplicar: Negrita (**B**), Cursiva (_I_), Encabezado 2 (H2), Encabezado 3 (H3), Lista con viñetas, Lista numerada, Citas (Blockquote), Deshacer (Undo) y Rehacer (Redo).
  - [ ] El texto editado adopta los estilos de tipografía semántica (`.prose`).
  - [ ] El contenido se sincroniza en tiempo real como HTML con el estado de `react-hook-form`.

---

## 4. Reglas de Validación y Negocio (Zod & Backend)

- [ ] **Flujo Borrador (Draft):**
  - [ ] Permite guardar con solo completar los campos en Español (`tituloEs`, `resumenEs`, `contenidoEs`, `imagenPortada`, `categoria`, `estado: BORRADOR`).
  - [ ] Los campos en Inglés son opcionales en este estado.
  - [ ] Al guardar, redirige a `/news` y muestra Toast de éxito.
- [ ] **Flujo Publicado (Publicación Bilingüe Obligatoria):**
  - [ ] Al seleccionar estado `PUBLICADO`, Zod exige que `tituloEn`, `resumenEn` y `contenidoEn` no estén vacíos.
  - [ ] Si se intenta guardar sin la traducción al inglés, el formulario bloquea el envío y resalta los errores de validación en rojo en la pestaña correspondiente.
  - [ ] Una vez completados ambos idiomas, el formulario se envía exitosamente con estado `PUBLICADO`.

---

## 5. Detalle de Noticia (`/news/[id]`)

- [ ] Muestra el encabezado con el título en español, badges de categoría, estado y fecha de última actualización.
- [ ] Dispone de un botón "Editar" que navega a `/news/[id]/edit`.
- [ ] Muestra una vista en paralelo (Grid de 2 columnas) comparando:
  - [ ] **Columna Izquierda (ES):** Título, Resumen y Contenido HTML renderizado con estilos de lectura.
  - [ ] **Columna Derecha (EN):** Title, Summary y Content HTML renderizado (o mensaje indicativo si aún no fue traducido).
- [ ] Si la noticia no existe o el ID es inválido, muestra la página estándar 404 (`notFound()`).

---

## 6. Edición de Noticia (`/news/[id]/edit`)

- [ ] Carga el formulario con todos los valores previos de la noticia (Español, Inglés, Portada, Categoría y Estado).
- [ ] El editor WYSIWYG inicializa con el HTML formateado guardado previamente.
- [ ] La previsualización de la portada muestra la imagen actual.
- [ ] Permite modificar los textos o cambiar la imagen de portada.
- [ ] Al hacer clic en "Actualizar Noticia", ejecuta la Server Action `updateNews` (`PUT /api/v1/news/:id`), revalida las rutas en caché de Next.js y redirige a `/news` con Toast de éxito.

---

## 7. Eliminación de Noticia (Soft Delete)

- [ ] Al hacer clic en el ícono de basurero en la tabla, se abre un diálogo modal de confirmación (`AlertDialog`).
- [ ] El modal especifica el título de la noticia a eliminar.
- [ ] Al cancelar, el modal se cierra sin cambios.
- [ ] Al confirmar "Eliminar", se ejecuta la Server Action `deleteNews` (`DELETE /api/v1/news/:id`):
  - [ ] El botón muestra un estado de carga mientras procesa.
  - [ ] Muestra Toast de éxito y la noticia desaparece de la tabla.

---

## 8. Seguridad y Portal Público

- [ ] **Sanitización XSS:** El backend sanitiza cualquier script malicioso (`<script>`, eventos `onload`/`onerror`) antes de persistir el HTML.
- [ ] **Ocultación de Borradores:** Las noticias en estado `BORRADOR` no deben ser accesibles ni listadas a través del endpoint público (`GET /api/v1/news`).
- [ ] **Autenticación:** Las Server Actions inyectan de forma segura el Bearer Token JWT en las cabeceras de todas las peticiones protegidas (`POST`, `PUT`, `DELETE`, `GET /news/admin`).

---

## 9. Calidad de Código, UI/UX y Accesibilidad

- [ ] **Cero Clases Arbitrarias:** Todo el código implementa tokens de color semánticos del sistema de diseño (`bg-card`, `border-border`, `text-foreground`, etc.).
- [ ] **Micro-interacciones:** Botones, pestañas y filas cuentan con transiciones suaves (`transition-colors`, `hover:bg-muted/50`).
- [ ] **Soporte Light & Dark Mode:** Los contrastes de texto y fondo son legibles y cumplen con las pautas WCAG tanto en modo claro como oscuro.
- [ ] **Build & Linter:** El comando `npm run lint` y `npm run build` compilan con 0 errores de TypeScript y 0 advertencias de ESLint.
