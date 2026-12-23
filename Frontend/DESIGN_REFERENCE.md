# Ubuntufy Design Reference (Prompt-Ready)

> **Purpose:** Single source of truth for replicating the Ubuntufy look across all pages (admin, teacher, parent, auth, public). Use this file as context when restyling any page so the product feels cohesive.
>
> **Primary reference:** `Frontend/homepage/home.html` (desired styling — dark navy hero, slick curves, merged/flowing sections, bold-as-a-tool).  
> **Secondary reference:** `Frontend/homepage/stichdemo.html` (same DNA in a lighter editorial variant).  
> **When in conflict, follow `home.html`.**

---

## 1. Brand Essence (what it should feel like)

- **Trustworthy, calm, community-first** — a South African school platform grounded in Ubuntu ("I am because we are").
- **Navy-led, confident** — deep navy is the anchor/standout; it carries authority. Warm gold/amber is the energy/accent. Green is used sparingly for "community/Ubuntu/success" moments.
- **Editorial & spacious** — generous padding, clear hierarchy, nothing cramped. Content breathes.
- **Slick & merged (not boxy)** — sections flow into each other with curves, rounded shapes, and soft gradients. Avoid hard rectangular, "corporate dashboard" blocks. Prefer rounded containers, pill controls, and soft transitions between areas.
- **Human & warm** — real photography, friendly copy, soft surfaces; never cold/clinical.

---

## 2. Design Tokens

### 2.1 Color palette (from `home.html` — primary)

| Role | Token | Hex | Use |
|---|---|---|---|
| Navy / base | `surface` | `#001c3b` | Deepest background, hero base |
| Navy / surface | `surface-dim` | `#022448` | Page sections, dark surfaces |
| Navy / mid | `surface-container` / `primary-container` | `#1e3a5f` | Cards on dark, elevated dark surfaces |
| Navy / high | `surface-container-high` | `#2d486d` | Hover/elevated dark |
| Navy / highest | `surface-container-highest` | `#455f87` | Highest dark elevation |
| Text on dark | `on-surface` | `#f1f0f4` | Primary text on dark/navy |
| Muted on dark | `on-surface-variant` | `#c4c6cf` | Secondary text on dark |
| Outline on dark | `outline` | `#8aa4cf` | Subtle borders/dividers on dark |
| Outline subtle | `outline-variant` | `#2d486d` | Hairline borders on dark |
| Primary (on dark) | `primary` | `#adc8f5` | Links/accents on dark backgrounds |
| Primary inverse | `inverse-primary` / brand navy | `#022448` | The "logo navy" / strong brand mark |
| Gold / accent | `secondary` | `#ffb95f` | Warm accent, highlights |
| Gold / CTA | `secondary-container` | `#fea619` | Primary CTA button fill (stands out on navy) |
| On gold | `on-secondary(-container)` | `#2a1700` | Text/icon on gold CTAs |
| Gold soft | `secondary-fixed` | `#ffddb8` | Soft gold chip/pill background |
| Ubuntu green | `tertiary-fixed` | `#7ffc97` | Positive/community accent (sparingly) |
| Green deep | `tertiary-container` | `#004319` | Deep green band/background |
| Light surface | `inverse-surface` / light bg | `#faf9fc` | Light sections / cards on light variant |
| Light text | `on-background` (light) | `#1a1c1e` | Text on light surfaces |

**Palette rule:** Navy dominates. Gold draws the eye to actions. Green signals community/success. Never use loud unrelated colors; keep it navy + gold + neutral, with green as a deliberate accent.

### 2.2 Core gradients & "merge" treatments
- **Hero gradient (signature):** `linear-gradient(135deg, #001c3b 0%, #022448 52%, #1e3a5f 100%)` (`.ubuntu-hero-gradient-dark`). Use for hero/banner areas so the navy feels rich and dimensional, not flat.
- **Soft glow blobs (light/editorial variant):** blurred, low-opacity circles of `secondary-container` / `primary-fixed` behind content for warmth (see `stichdemo.html` hero). Keep subtle.
- **Section merging:** transition sections with rounded containers, tinted bands (e.g. the green community strip), or gradient fades — not hard 1px rules between unrelated flat blocks.

### 2.3 Typography

- **Family:** `"Atkinson Hyperlegible Next", sans-serif` (loaded from Google Fonts, weights 400/600/700). This is the only font.
- **Scale (home.html):**

| Token | Size / Line / Weight | Use |
|---|---|---|
| `display-lg` | 48/56, 700, -0.02em | Hero headline (desktop) |
| `display-lg-mobile` | 32/40, 700, -0.015em | Hero headline (mobile) |
| `h1` | 30/38, 700, -0.01em | Section/page titles |
| `h1-mobile` | 24/32, 700 | Section titles (mobile) |
| `h2` | 22/30, 600 | Card/feature titles |
| `body-lg` | 18/28, 400 | Lead/intro paragraph |
| `body-md` | 16/24, 400 | Default body |
| `label-caps` | 12/16, 700, +0.05em, UPPERCASE | Eyebrow/label/kicker (e.g. "BUILT FOR SA SCHOOLS") |
| `button` | 16/20, 600 | Buttons & nav actions |

### 2.4 Bold as a design tool (IMPORTANT)

Use weight to create hierarchy and guide the eye — **do not make everything bold**.

- **Bold (700):** hero/section headlines, the brand name, key stat/value callouts, eyebrow labels (caps), primary CTAs, the active/important word in a line.
- **Semibold (600):** card titles (`h2`), nav items, button labels, interactive labels.
- **Regular (400):** body copy, descriptions, helper/supporting text.
- **Pattern to copy:** a bold headline + regular supporting sentence; bold the key phrase, leave the rest normal. In nav, the brand and primary actions read stronger; secondary links are medium/semibold but quieter.
- **Never:** set whole paragraphs to bold, or use more than 2-3 weights in one view.

### 2.5 Shape, radius & "slick curves"

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 0.25rem (4px) | small chips |
| `rounded` / `DEFAULT` | 0.5rem (8px) | inputs, small elements |
| `rounded-md` | 0.75rem (12px) | buttons (squarer variant), small cards |
| `rounded-lg` | 1rem (16px) | inner cards |
| `rounded-xl` | 1.5rem (24px) | feature/portal cards, panels |
| `rounded-2xl` | 2rem (32px) | hero image frame, large containers, dropdowns |
| `rounded-full` | 9999px | **pills** — primary buttons, chips, nav pills, avatars |

**Curve rules:**
- Buttons and chips are **pill-shaped** (`rounded-full`) in the primary style.
- Cards/panels use generous rounding (`rounded-xl` / `rounded-2xl`) — never sharp corners.
- Dropdowns/popovers: `rounded-2xl` + soft shadow + subtle border.
- Images/media: clip inside a rounded container (`rounded-2xl`, `overflow-hidden`).
- Keep corners consistent within a component (don't mix sharp and round in one card).

### 2.6 Spacing, elevation, borders

- **Spacing base:** 8px scale (`xs 4, sm 8, md 16, lg 24, xl 32`). Mobile gutter 12px, mobile margin 16px.
- **Tap targets:** min 48px height for interactive controls.
- **Elevation:** soft, diffused (`shadow-sm` default, `shadow-md`/`shadow-xl` on hover for cards; `shadow-xl` for dropdowns/hero image). No harsh black shadows.
- **Borders:** hairline/subtle (`border-outline-variant` / low-opacity). Borders define, they don't shout. On dark, use `outline-variant` (`#2d486d`) or low-opacity white.
- **Iconography:** Material Symbols Outlined (outlined, friendly). Icons sit in rounded/pill containers when used as feature markers.

---

## 3. Component Patterns (copy these)

### 3.1 Top navigation
- Sticky, light surface (`surface-container-lowest`/white) with subtle bottom border.
- Left: logo mark (rounded square, gold/accent fill) + **bold** `ubuntufy` wordmark in navy.
- Center: nav links (semibold), dropdowns for Features/Portals (rounded-2xl panel, soft shadow).
- Right: language selector (pill/ghost) + text "Log in" + **filled gold pill "Sign up"** CTA.
- Mobile: collapses to a clean drawer; keep 48px tap targets.

### 3.2 Hero (signature)
- **Dark navy gradient** background (`ubuntu-hero-gradient-dark`), light text (`on-surface`).
- Eyebrow: gold pill/chip, uppercase label-caps, bold (`BUILT FOR SOUTH AFRICAN SCHOOLS`).
- Headline: big, **bold**, high-contrast (`on-surface` / white). Short supporting line in muted `on-surface-variant`, regular weight.
- CTAs: primary = **filled gold pill** (`secondary-container`, dark text, bold); secondary = outlined/tonal pill.
- Right/side: rounded-2xl framed image with soft border/shadow.
- Below hero: a **colored community strip** (deep green band) to merge into the page — not a hard break.

### 3.3 Portal / role cards
- Large rounded-xl/2xl cards, clickable, with icon in a rounded container, **bold title**, regular description.
- Slight hover lift (`hover:shadow-xl`, small translate/scale) and border highlight.
- Each portal can carry a subtle role tint but stays within the navy/gold/neutral system.

### 3.4 Feature/showcase cards
- Alternating 2-column editorial layout (image + text), generous whitespace.
- Card: white/light surface, rounded-xl, hairline border, soft hover shadow.
- Eyebrow label-caps (colored, bold/uppercase) + **bold h1** title + regular body + pill CTA.
- Mix one "filled" accent card (gold or navy) per row for rhythm — like `stichdemo` (gold "SMS" card, navy "marks" card).

### 3.5 Buttons
- **Primary CTA:** `rounded-full`, gold fill (`secondary-container`), dark text (`on-secondary-*`), font-weight 600-700, min-h 48px, px-6/8.
- **Secondary:** `rounded-full`, navy/primary fill or outline; or tonal light surface.
- **Ghost/link:** text/tonal, semibold, no heavy border.
- Hover: slight darken/brighten + subtle lift; active: small scale down.

### 3.6 Forms / inputs (apply to auth + admin forms)
- Rounded inputs (`rounded-md/lg`), clear label above, generous padding, 48px height.
- Focus ring in primary/navy tint; error in `error` red with readable message.
- Primary action = gold pill button; secondary = text/outline.
- Keep forms on a clean light card over a soft/gradient background (or navy hero for auth) to stay on-brand.

### 3.7 Tables / data views (apply to admin/teacher lists)
- Light surface card, rounded-xl, hairline border.
- **Bold** column headers (small, caps or semibold), regular row text; key values/IDs can be semibold.
- Status as rounded-full pills (green = good, amber = warn, red = error, navy/neutral = default).
- Plenty of row padding; avoid dense, boxy spreadsheet look.

---

## 4. Layout & responsiveness

- Max content width ~`max-w-7xl` (1280px) centered; generous horizontal padding (`px-6 md:px-24` in hero/sections).
- Sections: `py-16`+ vertical rhythm; alternate light/dark/tinted bands to create flow.
- Mobile-first: stack columns, keep headlines to mobile scale, preserve 48px tap targets and readable line lengths.
- Use the same nav/footer treatment across public/auth pages; app portals keep the same tokens but can use a compact sidebar shell.

---

## 5. Accessibility & tone

- Atkinson Hyperlegible is chosen for readability — keep it.
- Maintain contrast (light text on navy, dark text on gold/light surfaces). Don't put mid-gray text on navy.
- Visible focus states, semantic headings in order, labels on inputs, `aria` on interactive controls.
- Copy tone: clear, warm, respectful, plain-language.

---

## 6. Ready-to-paste prompt (use this when restyling a page)

Copy/paste the block below into a request, then fill in the target page:

```text
Restyle [TARGET PAGE / COMPONENT] to match the Ubuntufy design system defined in `Frontend/DESIGN_REFERENCE.md` (primary reference: `Frontend/homepage/home.html`, secondary: `Frontend/homepage/stichdemo.html`).

Rules to follow:
- Navy-led palette (#001c3b/#022448/#1e3a5f) with gold accent (#fea619/#ffb95f) and sparing green; keep it calm, trustworthy, community-first.
- Font: "Atkinson Hyperlegible Next" only. Use bold as a design tool (700 headlines/labels/key CTAs, 600 titles/nav/buttons, 400 body). Do NOT make whole paragraphs bold.
- Slick curves / merged feel: rounded-full pills for buttons & chips, rounded-xl/2xl for cards & panels, soft shadows, no sharp boxy corners. Sections should flow (navy gradient hero/bands, soft transitions) not hard flat blocks.
- Components: match the nav, hero, card, button, form, and table patterns in DESIGN_REFERENCE.md.
- Keep it spacious, mobile-first, accessible (48px tap targets, clear contrast, visible focus).
- Preserve existing functionality/markup structure where possible; change styling/layout to fit the system.

Output: the updated code for [TARGET PAGE / COMPONENT], consistent with the reference.
```

---

## 7. Quick do / don't

**Do**
- Use navy as the anchor and gold for the primary action.
- Use pills + generous rounding + soft shadow.
- Use weight contrast (bold headline, regular body).
- Let sections breathe and flow into each other.

**Don't**
- Don't introduce new fonts or random bright colors.
- Don't use sharp rectangles or dense "admin gray" boxes.
- Don't bold everything.
- Don't flatten the hero into a plain white block — keep the navy/gradient presence.