# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Broad audience: anyone who thinks visually and needs to turn rough ideas into diagrams, docs, and shared plans. This includes product teams, independent builders, students, educators, and self-hosting developers. No single role is excluded.

## Product Purpose

Looma is an open-source, AI-assisted infinite whiteboard. It turns a written prompt into an editable Excalidraw diagram and a companion markdown document, then lets people collaborate on the board in near real time. Success means a user can move from a vague idea to a shared, documented visual without leaving the product or wiring up extra services.

## Positioning

Looma pairs a bring-your-own-key AI diagram generator with a generated companion doc on the same board. The board, the doc, sharing, presence, and credits are one self-hostable product rather than a diagram widget plus separate documentation tools. Open source and self-hosting are first-class, not an enterprise afterthought.

## Operating Context

Users work in a browser on desktop and mobile. A typical session starts on the dashboard, creates or opens a board, sketches on the Excalidraw canvas, asks the AI helper for a diagram, reviews the generated doc, then shares the board through a link. Collaboration uses near-real-time polling with collaborator avatars and cursor presence. AI providers are configured with an OpenAI-compatible base URL, model, and API key. Credits gate AI generations.

## Capabilities and Constraints

- Infinite Excalidraw whiteboard with import and export for `.excalidraw`, JSON, PNG, and SVG.
- AI diagram generation from a prompt, using any OpenAI-compatible provider with a user-supplied key. Keys are encrypted and never returned to the client.
- A companion markdown doc is generated with each diagram and stored per board.
- Board sharing with view or edit permission, opaque public link, and a shared-board page.
- Near-real-time collaboration through polling: collaborator avatars, live status, and pointer presence.
- Dashboard, archived boards, AI provider settings, credits, and dark mode.
- One credit is consumed per successful AI generation; zero credits blocks generation with a clear error.
- Clerk handles authentication. Neon Postgres with Drizzle ORM handles persistence.
- MIT licensed and publicly hosted at https://github.com/neerajgir/looma.

## Brand Commitments

- Name: Looma.
- Tone: direct, useful, open. No hype, no fake benchmarks, no invented customers.
- Open source is a core identity: self-hosting, BYOK, and the public repository belong in the product story.
- The product is MIT licensed.

## Evidence on Hand

- Public repository: https://github.com/neerajgir/looma
- Working application surfaces: landing, dashboard, archived boards, AI helper, settings, workspace, shared board, authentication.
- Existing visual assets: `Public/icon.png`, `Public/folder.png`.
- No customer testimonials, usage numbers, press coverage, or performance benchmarks exist. Do not fabricate them.

## Product Principles

1. Start from the idea, not the tool: a prompt should become a useful visual and a readable doc.
2. Keep the whole workflow on one board: diagram, doc, sharing, and presence belong together.
3. Own your stack: open source, self-hostable, bring your own AI key.
4. Make collaboration legible: people can see who is present and what changed.
5. Stay honest: show real capabilities and real limits.

## Accessibility & Inclusion

Aim for WCAG 2.2 AA contrast and keyboard access across app surfaces. The audience is broad, so avoid role-specific jargon and do not assume a large screen.
