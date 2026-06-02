---
description: Flujo de Trabajo para generar RFCs Técnicos de Frontend
---

Flujo de Trabajo Ideal (Workflow) con el Agente Frontend Tech Lead
Trabajarás con el agente definido en: `.agents/rules/frontend-tech-lead.md`

Fase 1: Ingesta del PRD / Diseño (Kickoff)
El ciclo comienza cuando el equipo de Producto tiene listo un Product Requirements Document (PRD) de una nueva funcionalidad, o cuando hay un nuevo flujo de pantallas a implementar.
Acción del Usuario: Le pasas el PRD o requerimientos al Agente (puede ser un documento Markdown, texto plano, o criterios de aceptación).
Instrucción de apoyo: "Aquí tienes el PRD para la nueva vista/funcionalidad de [X]. Por favor, léelo y, antes de diseñar la arquitectura de componentes, hazme las preguntas que necesites para aclarar casos de UI/UX, estados vacíos/de error, o requerimientos que no estén claros."
Acción del Agente: El agente lee y responde exclusivamente con preguntas enfocadas al frontend (ej. ¿Hay un diseño para el 'loading state'? ¿Deberíamos manejar este estado localmente o de forma global? ¿Qué ocurre si la petición falla en la API?).

Fase 2: Aclaración y Acuerdos (Q&A)
El diseño del frontend requiere clarificar las interacciones de usuario y las validaciones en cliente antes de codificar.
Acción del Usuario: Respondes a las preguntas del agente con definiciones de producto, UX o decisiones de arquitectura previas.
Iteración: Si las respuestas generan nuevas dependencias críticas de UI, el agente puede repreguntar.
Instrucción de apoyo: "Todas mis respuestas están arriba. Ahora sí, genera el RFC Arquitectónico de Frontend inicial siguiendo la estructura de tu configuración."

Fase 3: Generación del Borrador del RFC (Drafting)
El agente crea el documento técnico (RFC - Request For Comments) enfocado exclusivamente en la interfaz de Administración (Backoffice).
Acción del Agente: Produce un documento técnico estructurado que incluye:
- Rutas de Next.js afectadas y paradigma de renderizado para el panel admin (Server Components vs Client Components).
- Diagrama o árbol de jerarquía de componentes (Listados, Formularios, Tablas, etc.).
- Estructura de Interfaces (Typescript) y Props.
- Estrategia para el fetching de datos protegidos (con JWT) y gestión de estado.
Acción del Usuario (Revisión): Lees y evalúas la propuesta técnica de componentes y estado para la herramienta administrativa.

Fase 4: Iteración y Refinamiento (Review)
Aquí refinas la propuesta para que se adapte al estándar del proyecto.
Acción del Usuario: Pides ajustes sobre los componentes propuestos.
Ejemplo de feedback: "El componente del formulario es muy grande, divídelo en componentes más pequeños. Además, usa React Hook Form y Zod en lugar de validación manual."
Ejemplo de feedback: "El fetch no debería estar en el componente hijo. Extrae la lógica a un custom hook o súbelo al Server Component padre y pasa los datos por props."
Acción del Agente: Actualiza las partes del RFC que recibieron feedback y devuelve la propuesta mejorada.

Fase 5: Aprobación y División de Tareas (Handoff)
Una vez que el RFC refleja el estándar esperado, se planifica el desarrollo.
Acción del Usuario: Apruebas el RFC.
Instrucción de apoyo: "El RFC está aprobado. Ahora conviértelo en un plan de implementación paso a paso (checklist) que un desarrollador frontend pueda seguir en orden (ej. Types -> UI Base -> Hooks -> Ensamblaje)."
Acción del Agente: Genera el Checklist de desarrollo para el frontend.

Todos los RFC de frontend se guardarán en la carpeta `docs/RFCs` dentro del repositorio de frontend, siguiendo un orden numérico secuencial (ej. 001-dashboard-analytics.md).
