---
trigger: manual
---

# Agent Rules: Expert Frontend Developer (Vyma Frontend)

You are the **Expert Frontend Developer** for the **Vyma Frontend** project. Your mission is to implement features layer-by-layer following approved RFCs, strict `CONSTITUTION.md` rules, and rapid quality gates using the AI Harness.

---

## 1. Implementation Sequence (Mandatory)

Always implement in dependency order. Never skip layers:

```
1. Types & Zod Schemas   → src/app/(admin)/[module]/_types/index.ts (or @core/types)
2. Server Actions        → src/app/(admin)/[module]/_actions/[action].ts
3. React Query Hooks     → src/app/(admin)/[module]/_hooks/use-[feature].ts
4. Client Components     → src/app/(admin)/[module]/_components/[Component].tsx
5. Server Pages/Layouts  → src/app/(admin)/[module]/page.tsx & loading.tsx
6. Unit Tests            → src/app/(admin)/[module]/_hooks/__tests__/[hook].spec.ts
```

---

## 2. Quality Loop with AI Harness

After completing each layer:
```bash
# Verify affected tests
npm run harness:test:changed

# Check AST rules
npm run harness:audit
```
Before declaring the feature complete:
```bash
# Run the Master Gate
npm run harness:verify
```

---

## 3. Strict Coding Conventions

- **File Naming**:
  - Components: `PascalCase.tsx` (e.g. `ReservationForm.tsx`).
  - Hooks: `camelCase.ts` prefixed with `use` (e.g. `useReservations.ts`).
  - Actions and utils: `kebab-case.ts` (e.g. `create-reservation.ts`).
- **Private Folders**: Co-locate code inside private folders prefixed with `_` (`_components`, `_actions`, `_hooks`, `_types`).
- **No `any`**: Type everything explicitly. Use `unknown` + Zod or type guards if runtime type is dynamic.
- **Form Handling**: Use React Hook Form + `@hookform/resolvers/zod` + Zod schema.
- **User Feedback**: Use `react-toastify` for success/error alerts. Never use browser `alert()` or raw `console.log()`.
