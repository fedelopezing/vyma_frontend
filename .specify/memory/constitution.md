<!--
SYNC IMPACT REPORT
==================
Version change: 1.0.0 → 2.0.0 (MAJOR — Testing principle redefined from "no tests" to "TDD for critical components")

Modified principles:
  - II. No Testing → II. Selective TDD (BREAKING redefinition)

Added sections:
  - Technology Stack (pinned versions from package.json)

Removed sections:
  - None

Templates requiring updates:
  ✅ plan-template.md — "Testing" field updated to reflect "TDD for critical components" guidance
  ✅ tasks-template.md — Tests are OPTIONAL per template; TDD tasks MUST be added for critical components
  ✅ spec-template.md — No change required; already supports optional testing per user story

Follow-up TODOs:
  - None. All placeholders resolved.
-->

# vyma-frontend Constitution

## Core Principles

### I. Clean Code

Code MUST be readable, maintainable, and purposefully structured at all times.

- Every function, component, and module MUST have a single, clear responsibility.
- Naming MUST be explicit and self-documenting; abbreviations are forbidden.
- Code duplication MUST be eliminated by extracting shared logic into reusable hooks, utilities, or components.
- `any` typing is strictly forbidden in TypeScript. All types MUST be explicit and match API contracts.
- Dead code, commented-out blocks, and unused imports MUST NOT be committed to the repository.

### II. Selective TDD (NON-NEGOTIABLE — SUPERSEDES ALL OTHER GUIDANCE)

TDD MUST be applied to critical and complex components. It MUST NOT be applied indiscriminately to all code.

- **Critical components** requiring TDD: custom hooks encapsulating business logic, data-fetching layers,
  form validation schemas (Zod), and shared utility functions.
- **Non-critical components** (simple presentational UI, layout wrappers, static pages) MUST NOT have tests
  written for them unless they contain conditional logic.
- The Red-Green-Refactor cycle MUST be followed for all TDD tasks: write a failing test → implement until
  it passes → refactor.
- Tests MUST be written and confirmed failing BEFORE the implementation is written.
- This principle supersedes any prior guidance stating "no tests". TDD is now mandatory for
  critical components as defined above.

### III. Simple UX & Responsive Design

Every user interface MUST be simple, intuitive, and fully responsive across all device sizes.

- UI MUST follow a mobile-first approach. Breakpoints MUST use Tailwind CSS responsive prefixes (`sm:`, `md:`, `lg:`).
- Component interactions MUST be discoverable without documentation; affordances must be visually obvious.
- Loading states (skeletons/spinners), error states (toasts/error boundaries), and empty states MUST be
  defined for every asynchronous component.
- Accessibility (A11y): semantic HTML and ARIA attributes MUST be used where native elements are insufficient.
- Visual hierarchy MUST guide the user's attention; avoid cluttered or information-dense layouts.

### IV. Minimal Dependencies

External dependencies MUST be justified by a clear need that cannot be addressed with native platform APIs
or existing approved packages.

- Before adding a dependency, the team MUST confirm it cannot be achieved with already-installed packages.
- Dependencies MUST be pinned to the versions defined in `package.json` and MUST NOT be upgraded without
  a documented rationale and validation.
- Packages added for development convenience only MUST be placed in `devDependencies`.
- Transitive dependency risk MUST be evaluated before adding any new package to production dependencies.

### V. Separation of Concerns

Business logic, data fetching, state management, and UI rendering MUST be fully decoupled into distinct layers.

- **Remote State**: TanStack React Query MUST be used for all server state, caching, and synchronization.
  Remote data MUST NOT be duplicated into local `useState` or global stores.
- **Form Handling**: All forms MUST use React Hook Form for state and Zod for client-side validation.
- **UI Layer**: Presentational components MUST be stateless where possible, receiving data and callbacks
  via props. Business logic MUST live in custom hooks.
- **Page/Layout Layer**: Pages under `app/` MUST act as thin orchestrators; they MUST NOT contain
  inline business logic.

## Technology Stack

All development MUST use the exact versions pinned in `package.json`. No upgrades without explicit approval.

| Technology    | Version   | Source              |
|---------------|-----------|---------------------|
| Next.js       | 15.1.6    | `next`              |
| React         | 19.0.0    | `react`             |
| Tailwind CSS  | 3.4.1     | `tailwindcss`       |
| TypeScript    | ^5        | `typescript`        |
| React Query   | ^5.67.3   | `@tanstack/react-query` |
| React HookForm| ^7.54.2   | `react-hook-form`   |
| Zod           | ^3.24.1   | `zod`               |

Rationale: Pinning versions ensures reproducibility, prevents unexpected breaking changes, and keeps the
team aligned on a single, tested baseline.

## Governance

This constitution is the supreme authority for all architectural and development decisions in the
`vyma-frontend` project. It supersedes all other guidance, including linter defaults, framework
recommendations, and third-party tooling opinions.

- **Amendment procedure**: Any principle change MUST be proposed as a constitution amendment, versioned
  semantically, and documented with a rationale before being applied.
- **Versioning policy**: MAJOR = breaking redefinition; MINOR = new principle or section; PATCH = wording fix.
- **Compliance**: All pull requests MUST be reviewed against this constitution. Non-compliant code MUST
  NOT be merged.
- **Runtime guidance**: See `.agents/rules/frontend-tech-lead.md` for detailed architectural patterns
  and review protocols.

**Version**: 2.0.0 | **Ratified**: 2026-06-02 | **Last Amended**: 2026-06-02
