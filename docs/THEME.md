# Theme System

Doconnect uses a **centralised design system** built on Tailwind CSS 3, CSS custom
properties, and shared `ui-*` component classes. Every screen supports **light
and dark** mode.

## How it fits together

```mermaid
flowchart LR
  Tokens["theme/tokens.css<br/>CSS variables"]
  Tailwind["tailwind.config.js<br/>maps tokens → utilities"]
  Styles["styles.css<br/>ui-* components"]
  ThemeSvc["ThemeService<br/>data-theme attribute"]
  Components["Feature templates<br/>ui-card · ui-btn-primary …"]

  Tokens --> Tailwind
  Tokens --> Styles
  ThemeSvc --> Tokens
  Styles --> Components
  Tailwind --> Components
```

## 1. Colour tokens (`src/theme/tokens.css`)

All brand and surface colours are defined as RGB triplets on `:root` and
`[data-theme="dark"]`.

**To retheme the entire app**, change only:

```css
--theme-green: 5 150 105;
--theme-green-light: 110 231 183;
--theme-teal: 5 150 105;
```

Surfaces (`--color-surface`, `--color-content`, `--color-border`) stay neutral
gray so the UI remains elegant regardless of accent colour.

## 2. Tailwind mapping (`tailwind.config.js`)

Tokens are exposed as Tailwind colours:

| Token | Tailwind class examples |
|-------|-------------------------|
| Brand | `bg-brand-600`, `text-brand-700`, `border-brand-300` |
| Surface | `bg-surface`, `bg-surface-secondary` |
| Content | `text-content`, `text-content-muted` |
| Border | `border-border` |

Use these in templates when a one-off utility is needed. Prefer `ui-*` classes
for repeated patterns.

## 3. Component classes (`src/styles.css`)

Reusable patterns live in `@layer components`:

| Class | Use for |
|-------|---------|
| `ui-page` | Page padding and width |
| `ui-card` · `ui-card-body` | Cards and panels |
| `ui-btn-primary` · `ui-btn-secondary` · `ui-btn-danger` | Buttons |
| `ui-input` · `ui-label` | Form controls |
| `ui-setting-row` | Settings list rows |
| `ui-tabs` · `ui-tab` | Tab navigation |
| `ui-badge-*` | Status badges |
| `ui-mfa-*` | MFA settings panels |
| `ui-ai-*` | AI feature panels |

**Rule:** Do not add inline `style=""` or per-component CSS files. Extend
`styles.css` if a pattern is reused across pages.

## 4. Theme toggle (`ThemeService`)

```typescript
// Sets <html data-theme="light|dark">
theme.set('dark');
theme.toggle();
```

Preference is persisted in `localStorage` (`doconnect-theme`). Settings pages in
each portal expose `app-theme-toggle`.

## Dark mode behaviour

When `data-theme="dark"` is set on `<html>`, `tokens.css` swaps surface and
content variables. All `ui-*` classes reference token-based Tailwind colours, so
they adapt automatically.

## Quick modification guide

### Change primary colour

1. Edit `--theme-green` in `src/theme/tokens.css`
2. Run `npm start` — no component changes required

### Add a new button variant

1. Add `.ui-btn-outline` in `styles.css` under `@layer components`
2. Use `class="ui-btn-outline"` in templates

### Add a new shared pattern

1. If used on 2+ pages → add a `ui-*` class in `styles.css`
2. If complex markup → create a component in `shared/components/`

### Page layout checklist

- [ ] Wrap content in `ui-page`
- [ ] Use `ui-card` for sections
- [ ] Use `ui-setting-row` for toggle lists
- [ ] Test in light **and** dark mode
- [ ] Verify mobile (`sm:` / `lg:` breakpoints)

## Guidelines reference

See also `theme-guidelines.md` in the repository root for project conventions
(pure Tailwind, central control, responsive layouts, elegant forms/tables).
