# Design system — Aprende Scratch

Source of every value: `src/styles/global.css` unless another path is named.

## Colors

| Token | Value | Usage |
| --- | --- | --- |
| `--sky` | `#dff3ff` | Page background, top band (`src/styles/global.css`) |
| `--grass` | `#bfe8a6` | Page background, bottom band from 55% (`src/styles/global.css`) |
| `--ink` | `#1f2a44` | Main text (`src/styles/global.css`) |
| `--muted` | `#4a5578` | Secondary text (`src/styles/global.css`) |
| `--card` | `#ffffff` | Card and panel surface (`src/styles/global.css`) |
| `--accent` | `#e0457b` | Primary action, current lesson (`src/styles/global.css`) |
| `--accent-dark` | `#a82a59` | Primary action shadow, tag text (`src/styles/global.css`) |
| `--ok` | `#1d7a46` | Completed lesson (`src/styles/global.css`) |
| `--locked` | `#8a93ad` | Locked lesson icon (`src/styles/global.css`) |
| `--line` | `#cfd8ea` | Borders and card shadow (`src/styles/global.css`) |
| `--focus` | `#6b3fd6` | Focus outline (`src/styles/global.css`) |

## Scratch block categories

| Token | Value | Usage |
| --- | --- | --- |
| `--motion` | `#4c97ff` | Movimiento blocks (`src/styles/global.css`) |
| `--looks` | `#9966ff` | Apariencia blocks (`src/styles/global.css`) |
| `--sound` | `#cf63cf` | Sonido blocks (`src/styles/global.css`) |
| `--events` | `#ffbf00` | Eventos blocks (`src/styles/global.css`) |
| `--control` | `#ffab19` | Control blocks (`src/styles/global.css`) |
| `--sensing` | `#5cb1d6` | Sensores blocks (`src/styles/global.css`) |
| `--operators` | `#59c059` | Operadores blocks (`src/styles/global.css`) |
| `--variables` | `#ff8c1a` | Variables blocks (`src/styles/global.css`) |
| `--myblocks` | `#ff6680` | Mis bloques (`src/styles/global.css`) |
| `--music` | `#0fbd8c` | Música extension blocks, last in palette order (`src/styles/global.css`) |

## Typography

| Token | Value | Usage |
| --- | --- | --- |
| `--font` | `ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif` | All text (`src/styles/global.css`) |

Welcome greeting (`src/pages/index.astro`): "¡Hola, Hugo! 👋" 52px/800 `--ink`, subtitle 30px/700 `--muted` (38px / 24px on narrow screens).

Sizes in use (`src/pages/index.astro`, `src/components/*.astro`): page title 30px; panel title 30px; body 20px / 1.45; labels 16–18px bold (700–800); primary button 24px 800.

## Radius, spacing, shadows

- Radius: chips 8px; labels 12px; header pills 18px; buttons 22px; panels 28px; stops 50% (`src/components/*.astro`, `src/pages/index.astro`).
- Spacing: page padding 18px/32px; gaps 10, 12, 16, 24px (`src/pages/index.astro`).
- Shadows: solid offset, no blur — panels `0 8px 0 var(--line)`, primary button `0 6px 0 var(--accent-dark)`, stop bubbles `0 6px 0 rgba(0,0,0,.15)`.

## Components

- **Header pill** (`.total`, `.cards-link`): white, 3px `--line` border, radius 18px, 18–20px bold.
- **Map stop** (`src/components/MapStop.astro`): round bubble 84px (104px when current, gentle bob animation off under reduced motion) + label pill + stars; states done / now / locked.
- **Panel** (`src/components/NextLesson.astro`): white card, 3px border, radius 28px, `0 8px 0 var(--line)` shadow.
- **Primary button** (`.go`): `--accent`, white 24px 800 text, radius 22px, `--accent-dark` offset shadow.
- **Read-aloud button** (`.speak`): 64px wide, white, 3px border, 🔊 with `aria-label`.
- **Block chip** (`src/components/BlockChip.astro`): Scratch category color, radius 8px, dark `--ink` text at 19px/800 on every category (large text, AA on all categories).
- **Scratch block** (`src/components/ScratchBlock.astro`): hat / stack / C-block shapes in the category color, dark `--ink` text 20px/800, "¡nuevo!" tag on new blocks.
- **Cat helper** (`src/components/CatHelper.astro`): Scratch Cat with a speech bubble showing the read-aloud text; "🔁 Otra vez", ✕ or Escape to close.
- Focus: 4px `--focus` outline, offset 4px. Text is minimal and very visual (emoji icons).
