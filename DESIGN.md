# DESIGN.md

<!-- impeccable:design-schema 1 -->

## World

**Name:** paper-folds-pleats-deployable-orizuru-crane-sequence
**Source ID:** paper-folds-pleats-deployable-orizuru-crane-sequence
**Thesis:** One uncut sheet becomes the finished artifact, with every crease still visible.

## Palette

| Token | Light | Dark | Role |
|-------|-------|------|------|
| --orizuru-ground | #f4efe3 | #1a1816 | Page ground — pale washi |
| --orizuru-vermilion | #d94b35 | #e86b5a | Primary action, key crease lines |
| --orizuru-gold | #c9a65c | #d4b87a | Accent, fold numbers, gold leaf detail |
| --orizuru-sumi | #23201c | #e8e4df | Body text, deep creases, ink |
| --orizuru-sumi-muted | #6b6660 | #a8a39d | Secondary text, light creases |
| --orizuru-paper | #fdfcf8 | #141211 | Card surfaces, elevated sheets |
| --orizuru-crease | #d94b35 | #e86b5a | Active fold line, primary border |
| --orizuru-crease-light | #e8c5c0 | #4a3a36 | Inactive fold, subtle border |
| --orizuru-shadow | rgba(35, 32, 28, 0.12) | rgba(0, 0, 0, 0.35) | Paper lift shadow |

## Materials

- **Crease diagrams**: Angular fold lines radiating from center, shown as thin vermilion strokes
- **Sumi ink notes**: Handwritten-style annotations in sumi black, slightly irregular
- **Numbered fold steps**: Gold circled numbers (1, 2, 3…) marking sequence
- **Paper texture**: Subtle organic grain on elevated surfaces, never synthetic noise
- **Washi edges**: Deckled/feathered edges on cards and panels, not perfect rectangles

## Typography

| Role | Font | Weight | Size Range | Notes |
|------|------|--------|------------|-------|
| Display | "Noto Serif JP", "Playfair Display", serif | 400/700 | clamp(2rem, 5vw, 4rem) | Brush-stroke character, used for hero and section heads |
| Heading | "Noto Sans JP", "Inter", sans-serif | 500/600 | clamp(1.25rem, 2.5vw, 2rem) | Clean, legible, slight humanist warmth |
| Body | "Noto Sans JP", "Inter", sans-serif | 400 | 1rem / 1.6 | Optimized for reading, generous line height |
| Mono | "JetBrains Mono", "Source Code Pro", monospace | 400/500 | 0.875rem | Code, fold step numbers, technical labels |
| Label | "Noto Sans JP", "Inter", sans-serif | 500 | 0.75rem / 1.4 | Uppercase, letter-spacing 0.08em, gold or vermilion |

**Tracking floor:** -0.02em for display, -0.01em for headings, 0 for body
**Measure:** 65-75ch for body, max 40ch for display

## Surface Briefs

### Persuade — Landing Page (`app/page.tsx`)
**Mode:** Persuade
**Goal:** Demonstrate the product's unique mechanism — prompt → diagram + doc on one board — in the Orizuru world.
**First viewport:** Hero with interactive prompt composer, live proof diagram (static SVG showing crease pattern), companion doc preview side-by-side. MIT/self-host/BYOK footer strip.
**Visitor path:** Land → read hook → try prompt (or watch demo) → CTA to `/sign-up` or `/dashboard`.
**Signature interaction:** Prompt input with vermilion crease-line focus state; on submit, diagram and doc "fold into view" with staggered reveal.
**Cross-surface reach:** Palette, crease-line focus, gold step numbers, washi cards carry into Operate surfaces.
**Honest risk:** Hero demo is illustrative (labeled); real generation requires auth + credits.

### Operate — App Shell (`app/(app)/layout.tsx`, `AppSideBar`, `AppHeader`)
**Mode:** Operate
**Goal:** Get out of the way; the board is the work. Chrome feels like folded paper tools.
**Topology:** Sticky header (folded flap), collapsible sidebar (tucked flap), main canvas (uncut sheet).
**Controls:** Vermilion crease lines for active states, gold step numbers for sequential actions, sumi ink for labels.
**State vocabulary:** Idle (pale ground), hover (crease highlight), active (vermilion fold), saved (gold check), error (vermilion tear).
**Responsive:** Sidebar tucks at < 1024px; header condenses to icon flap; fold numbers stack vertically on mobile.

### Operate — Dashboard, Archived, AI, Settings
**Mode:** Operate
**Consistency:** Same paper tokens, washi cards, crease-line dividers, gold step indicators for multi-step flows.
**Empty states:** Blank sheet with folded corner invitation — "Fold your first board" with crease lines pointing to CTA.

### Operate — Workspace (`app/workspace/[projectid]/page.tsx`, `WorkspaceHeader`, `WorkspaceNavActions`)
**Mode:** Operate
**Header:** Folded tab bar (whiteboard/doc) with crease indicator; save/share as paper tools.
**Presence avatars:** 7px + 11px stack, sumi initials on washi, gold dot for live indicator.

### Persuade — Auth (`app/sign-in`, `app/sign-up`)
**Mode:** Persuade (light)
**Treatment:** Centered washi card on pale ground, single crease line leading to Clerk form. GitHub/MIT link in footer.

### Operate — Shared Board (`app/share/[token]/page.tsx`)
**Mode:** Operate
**Treatment:** Same workspace chrome, read-only indicator as gold "view" stamp.

## Components Carrying the World

| Component | World Expression |
|-----------|-----------------|
| Button (primary) | Vermilion washi, crease-line border, lifts on press |
| Button (secondary) | Pale ground, light crease border, gold label |
| Card | Washi surface, deckled corners, paper shadow |
| Input | Crease-line bottom border, vermilion focus fold |
| Tabs | Folded flaps, active tab shows vermilion crease |
| Sidebar | Tucked flap, crease divider between groups |
| Avatar | Washi circle, sumi initials, gold live dot |
| Tooltip | Sumi ink note on folded paper tag |
| Separator | Single crease line (vermilion or light) |

## Motion

- **Fold reveal:** Staggered 120ms steps, cubic-bezier(0.25, 0.46, 0.45, 0.94) — paper folding into place
- **Crease highlight:** 150ms, color shift only, no scale
- **Sidebar tuck:** 200ms, transform + opacity, exponential ease-out
- **Card lift:** 100ms, shadow deepens, translateY(-2px)
- **No**: fade-only transitions, bounce, elastic, or scatter effects

## Responsive Rules

- Breakpoints: 640px (mobile), 1024px (tablet), 1280px (desktop)
- Sidebar: full → icon-only → drawer
- Hero: stacked on mobile, side-by-side on desktop
- Fold numbers: horizontal on desktop, vertical stack on mobile
- Deckled edges: 8px radius desktop, 4px mobile

## Open Source Identity

- MIT license badge in footer (vermilion on gold)
- GitHub link: https://github.com/neerajgir/looma
- "Self-host · BYOK · MIT" as persistent footer triplet
- No fabricated testimonials, metrics, or customers