# 🛡️ Guía Operativa del Arnés de IA (AI Harness) — Vyma Frontend

El **AI Harness** es la infraestructura de compuertas deterministas que garantiza que cualquier agente de IA o desarrollador produzca código que cumpla al 100% con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md) y los estándares visuales de Next.js 15 y React 19.

---

## ⚡ Comandos Disponibles y Cuándo Utilizarlos

### 1. `npm run harness:verify` (Master Gate)
* **Cuándo usarlo:** Antes de dar por finalizada cualquier tarea, solicitar revisión o preparar un Pull Request.
* **Qué hace:** Ejecuta en secuencia:
  1. `tsc --noEmit` (tipado estricto)
  2. `constitution-audit.ts` (reglas de arquitectura, RSC, PascalCase y UI)
  3. `lint-changed.ts` (ESLint enfocado)
  4. `test-changed.ts` (Vitest enfocado)
* **Tiempo:** ~15 a 30 segundos.

```bash
# Validar archivos modificados en Git:
npm run harness:verify

# Validar todo el proyecto src/:
npm run harness:verify -- --all
```

---

### 2. `npm run harness:audit` (Auditoría Constitucional Rápida)
* **Cuándo usarlo:** En cualquier momento durante la codificación, para chequear que no haya violaciones constitucionales.
* **Qué detecta:**
  - `ZeroAnyPolicy`: Uso de `any` en archivos de producción.
  - `NoUseClientInPage`: Presencia de `'use client'` en páginas y layouts de App Router.
  - `ComponentPascalCase`: Componentes que no respetan PascalCase.
  - `NoNativeImg`: Uso de `<img />` en vez de `<Image>` de Next.js.
  - `NoConsoleLog`: Logs de depuración olvidados en el código.
  - `NoArbitraryTailwindValues`: Clases ad-hoc como `bg-[#123456]` o `w-[320px]`.
  - `PrivateFolderConvention`: Estructuras de carpetas sin prefijo `_`.
* **Tiempo:** ~200 a 400 milisegundos.

```bash
# Auditar solo cambios en git:
npm run harness:audit

# Auditar un módulo o archivo específico:
npx ts-node scripts/harness/constitution-audit.ts src/app/(admin)/reservas
```

---

### 3. `npm run harness:test:changed` (Ejecutor Rápido de Tests)
* **Cuándo usarlo:** Al finalizar cada capa de implementación en el backend o frontend (ej: luego de crear los hooks de React Query).
* **Qué hace:** Detecta los archivos modificados y ejecuta únicamente los tests relacionados en Vitest.

```bash
npm run harness:test:changed
```

---

### 4. `npm run test:cov` (Auditoría de Cobertura)
* **Cuándo usarlo:** En la Fase 4 de Auditoría antes de aprobar un Pull Request.
* **Umbrales requeridos:** 80% en líneas, funciones y sentencias; 75% en ramas.

```bash
npm run test:cov
```

---

## 💬 Prompts Recomendados para Interactuar con Agentes

### Para Iniciar un Módulo Nuevo (Fase 1: Tech Lead)
> "Actúa como el agente `architect-tech-lead` (`.agents/rules/architect-tech-lead.md`). Tengo el PRD del nuevo módulo en `docs/PRDs/PRD-mi-modulo.md`. Por favor revísalo y hazme las preguntas técnicas que consideres necesarias sobre los límites de Server Components y validaciones antes de redactar el RFC."

### Para Codificar Capas (Fase 2: Developer)
> "Actúa como `frontend-developer` (`.agents/rules/frontend-developer.md`). Toma el RFC aprobado en `docs/RFCs/RFC-015-mi-modulo.md` e implementa la Capa 1 (_types) y la Capa 2 (_actions). Al terminar cada capa ejecuta `npm run harness:test:changed` para validar que no haya regresiones."

### Para Elevar la UI (Fase 3: UI/UX Designer)
> "Ejecuta el workflow `/improve-ui-ux` sobre `src/app/(admin)/mi-modulo/`. Actúa como `ui-ux-designer`, lee `.interface-design/system.md`, revisa los estados interactivos, elimina clases arbitrarias y aplica micro-animaciones. Antes de cerrar ejecuta `npm run harness:verify`."

### Para Ajustar un Componente Puntual
> "Ejecuta el workflow `/refine-component` sobre `src/app/(admin)/mi-modulo/_components/MiTarjeta.tsx`. El objetivo es mejorar la legibilidad y agregar estados hover y active según el sistema de diseño."

### Para Auditoría Final (Fase 4: Guardian)
> "Actúa como `constitution-guardian` (`.agents/rules/constitution-guardian.md`) y realiza la auditoría de cierre sobre `src/app/(admin)/mi-modulo/`. Ejecuta `npm run harness:verify -- --all` y emite tu veredicto formal."
