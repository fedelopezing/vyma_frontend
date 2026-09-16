# Vyma Brand Guidelines v1.0

> **Marca:** Vyma (Platform Multi-Tenant SaaS)  
> **Posicionamiento:** Seguridad Enterprise, Tecnología Moderna y Elegancia.  
> **Color Primario:** `#21DEBE` (`hsl(170, 74%, 50%)`)

---

## Quick Reference

| Element         | Value                                         |
| --------------- | --------------------------------------------- |
| Primary Color   | #21DEBE                                       |
| Secondary Color | #0F172A                                       |
| Accent Color    | #38BDF8                                       |
| Primary Font    | Inter, sans-serif                             |
| Heading Font    | Outfit, sans-serif                            |
| Voice & Tone    | Enterprise Security, Modern, Precise, Elegant |

---

## 1. Color Palette

### Primary Colors

| Name          | Hex     | RGB                | HSL         | Usage                                                    |
| ------------- | ------- | ------------------ | ----------- | -------------------------------------------------------- |
| Primary Cyan  | #21DEBE | rgb(33, 222, 190)  | 170 74% 50% | Main CTAs, active highlights, key metrics, brand accents |
| Primary Dark  | #18B59B | rgb(24, 181, 155)  | 170 77% 40% | Hover states, dark mode borders, active states           |
| Primary Light | #E6FAF6 | rgb(230, 250, 246) | 170 70% 94% | Subtly tinted backgrounds, light badges                  |

### Secondary & Accent Colors

| Name            | Hex     | RGB                | HSL         | Usage                                               |
| --------------- | ------- | ------------------ | ----------- | --------------------------------------------------- |
| Secondary Slate | #0F172A | rgb(15, 23, 42)    | 222 47% 11% | Enterprise headers, dark cards, deep contrast       |
| Accent Sky      | #38BDF8 | rgb(56, 189, 248)  | 199 89% 60% | Secondary highlights, data visualization, info tags |
| Accent Violet   | #818CF8 | rgb(129, 140, 248) | 239 84% 67% | Special badges, premium features, gradients         |

### Neutral Palette (Enterprise Dark & Light)

| Name           | Hex (Light) | HSL (Light) | Hex (Dark) | HSL (Dark)  | Usage                          |
| -------------- | ----------- | ----------- | ---------- | ----------- | ------------------------------ |
| Background     | #FFFFFF     | 0 0% 100%   | #090D16    | 222 47% 6%  | Base canvas                    |
| Surface / Card | #F8FAFC     | 210 40% 98% | #111827    | 222 47% 11% | Cards, containers, modals      |
| Text Primary   | #0B0F17     | 222 47% 7%  | #F8FAFC    | 210 40% 98% | Headings, primary text         |
| Text Muted     | #64748B     | 215 16% 47% | #94A3B8    | 215 16% 65% | Subheaders, captions, metadata |
| Border         | #E2E8F0     | 214 32% 91% | #1E293B    | 215 28% 17% | Cards, tables, dividers        |

### Semantic Status Colors

| State   | Hex     | HSL         | Usage                                      |
| ------- | ------- | ----------- | ------------------------------------------ |
| Success | #10B981 | 160 84% 39% | Active status, positive trends             |
| Warning | #F59E0B | 38 92% 50%  | Cautions, pending approvals                |
| Danger  | #EF4444 | 0 84% 60%   | Errors, destructive actions, revoke access |
| Info    | #3B82F6 | 217 91% 60% | System notifications, tooltips             |

---

## 2. Token Architecture (3 Layers)

1. **Primitives Layer:** `--color-teal-500: #21DEBE`, `--color-slate-950: #090D16`
2. **Semantics Layer:** `--primary`, `--background`, `--card`, `--border`, `--sidebar-primary`
3. **Components Layer:** `--button-bg: var(--primary)`, `--card-border: var(--border)`

---

## 3. Typography & Spacing Scale

- **Scale:** 4px (1), 8px (2), 12px (3), 16px (4), 24px (6), 32px (8), 48px (12), 64px (16)
- **Radius:** `--radius: 0.75rem` (12px rounded corners for a modern, sleek enterprise feel)
