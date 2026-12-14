# Looma

<p align="center">
  <img src="./public/icon.png" alt="Looma logo" width="96" height="96" />
</p>

<p align="center">
  <strong>Open-source AI whiteboard. Prompt → diagram + doc on one board.</strong>
</p>

<p align="center">
  <a href="https://github.com/neerajgir/looma"><img src="https://img.shields.io/github/stars/neerajgir/looma?style=flat&logo=github" alt="GitHub stars" /></a>
  <a href="https://github.com/neerajgir/looma/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <a href="https://github.com/neerajgir/looma/issues"><img src="https://img.shields.io/github/issues/neerajgir/looma" alt="GitHub issues" /></a>
  <a href="https://looma-eta-lemon.vercel.app/"><img src="https://img.shields.io/badge/live-demo-looma--eta--lemon-blue" alt="Live demo" /></a>
</p>

<p align="center">
  <a href="https://looma-eta-lemon.vercel.app/"><strong>▶ Try the live demo</strong></a>
</p>

---

## Screenshots

### Landing Page

![Landing Page](./public/screenshots/landing.png)

### Landing Page — Mobile

![Landing Page Mobile](./public/screenshots/landing-mobile.png)

### Dashboard

![Dashboard](./public/screenshots/dashboard.png)

### Sign In

![Sign In](./public/screenshots/sign-in.png)

---

## What is Looma?

Looma is an **open-source, AI-assisted infinite whiteboard**. You write a prompt, and Looma generates:

1. **An editable Excalidraw diagram** — zoom, pan, draw, import, export
2. **A companion Markdown document** — auto-generated, stays in sync

Both live on the **same board**. Share the board, collaborate in near real-time, and own your data.

---

## Deep Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  Next.js App │  │  Excalidraw  │  │  React Components        │  │
│  │  Router      │  │  Canvas      │  │  (Dashboard, Workspace,  │  │
│  │              │  │              │  │   AI, Settings, etc.)    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬───────────────┘  │
│         │                 │                      │                  │
│         └─────────────────┴──────────────────────┘                  │
│                          │                                          │
│                    ┌─────▼─────┐                                    │
│                    │  Axios    │                                    │
│                    │  HTTP     │                                    │
│                    └─────┬─────┘                                    │
└──────────────────────────┼──────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                     NEXT.JS SERVER (API Routes)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ /api/    │ │ /api/    │ │ /api/    │ │ /api/    │ │ /api/    │  │
│  │ projects │ │ whiteboard│ │ docs    │ │ ai       │ │ presence │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘  │
│       │             │            │            │            │         │
│       └─────────────┴────────────┴────────────┴────────────┘         │
│                              │                                       │
│                    ┌─────────▼─────────┐                             │
│                    │  Drizzle ORM      │                             │
│                    │  (Type-safe DB)   │                             │
│                    └─────────┬─────────┘                             │
└──────────────────────────────┼───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                               │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐   │
│  │  Neon Postgres   │  │  Clerk Auth      │  │  AI Provider     │   │
│  │  (Database)      │  │  (OAuth/Email)   │  │  (OpenAI-compat) │   │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

### AI Generation Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER FLOW                                    │
│                                                                      │
│   User types prompt ──► Click "Generate Board"                       │
│                              │                                       │
│                              ▼                                       │
│   ┌────────────────────────────────────────────────────────────┐    │
│   │  1. Credit Check                                           │    │
│   │     • Fetch user credits from DB                           │    │
│   │     • If credits >= 1: proceed                             │    │
│   │     • If credits < 1: show "Insufficient credits"          │    │
│   └────────────────────────────┬───────────────────────────────┘    │
│                                │                                     │
│                                ▼                                     │
│   ┌────────────────────────────────────────────────────────────┐    │
│   │  2. AI Provider Call                                       │    │
│   │     • Send prompt to configured OpenAI-compatible endpoint  │    │
│   │     • Request: Diagram JSON + Markdown doc                  │    │
│   │     • Response: Structured { excalidraw, markdown }         │    │
│   └────────────────────────────┬───────────────────────────────┘    │
│                                │                                     │
│                                ▼                                     │
│   ┌────────────────────────────────────────────────────────────┐    │
│   │  3. Parse & Store                                          │    │
│   │     • Parse AI response                                    │    │
│   │     • Create board in DB (diagram + doc as columns)        │    │
│   │     • Deduct 1 credit from user                            │    │
│   └────────────────────────────┬───────────────────────────────┘    │
│                                │                                     │
│                                ▼                                     │
│   ┌────────────────────────────────────────────────────────────┐    │
│   │  4. Render on Board                                        │    │
│   │     • Load Excalidraw canvas with generated diagram        │    │
│   │     • Load companion doc in side panel                     │    │
│   │     • User can edit both immediately                       │    │
│   └────────────────────────────────────────────────────────────┘    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Collaboration & Presence Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     MULTI-USER COLLABORATION                        │
│                                                                      │
│   User A (Owner)          User B (Viewer/Editor)                    │
│       │                           │                                  │
│       │  Opens board              │  Opens share link                │
│       │                           │                                  │
│       ▼                           ▼                                  │
│   ┌──────────┐               ┌──────────┐                           │
│   │ Excalidraw│               │ Excalidraw│                           │
│   │ Canvas    │               │ Canvas    │                           │
│   └─────┬────┘               └─────┬────┘                           │
│         │                           │                                │
│         │  Edits diagram            │  Edits diagram                │
│         │                           │                                │
│         └───────────┬───────────────┘                                │
│                     │                                                 │
│                     ▼                                                 │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │              PRESENCE API (/api/presence)                    │   │
│   │                                                               │   │
│   │  • Polls every 2-3 seconds                                    │   │
│   │  • Returns: list of active users (userId, name, avatar,       │   │
│   │            cursor position, lastSeen)                          │   │
│   │  • Updates UI: show avatars, live cursors, "who's viewing"    │   │
│   └─────────────────────────────┬─────────────────────────────────┘   │
│                                 │                                     │
│                                 ▼                                     │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │              WHITEBOARD API (/api/whiteboard)                │   │
│   │                                                               │   │
│   │  • Saves diagram changes (debounced)                         │   │
│   │  • Version tracking (updatedAt timestamp)                    │   │
│   │  • Conflict resolution: last-write-wins (simple polling)     │   │
│   └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Database Schema

```
┌─────────────────────────────────────────────────────────────────────┐
│                        DATABASE TABLES                               │
│                                                                      │
│  ┌─────────────────────┐         ┌─────────────────────┐           │
│  │       users         │         │      boards         │           │
│  ├─────────────────────┤         ├─────────────────────┤           │
│  │ id (PK)             │◄───────│ id (PK)             │           │
│  │ clerkId (unique)    │  1:∞    │ userId (FK)         │           │
│  │ email               │         │ name                │           │
│  │ credits (int)       │         │ description         │           │
│  │ createdAt           │         │ diagram (jsonb)     │           │
│  │ updatedAt           │         │ doc (text)          │           │
│  └─────────────────────┘         │ isArchived (bool)   │           │
│                                  │ shareToken (string) │           │
│                                  │ sharePermission     │           │
│                                  │   (view|edit)       │           │
│                                  │ createdAt           │           │
│                                  │ updatedAt           │           │
│                                  └──────────┬──────────┘           │
│                                             │                      │
│                                             │ 1:∞                   │
│                                             ▼                      │
│                                  ┌─────────────────────┐           │
│                                  │      docs           │           │
│                                  ├─────────────────────┤           │
│                                  │ id (PK)             │           │
│                                  │ boardId (FK)        │           │
│                                  │ content (text)      │           │
│                                  │ createdAt           │           │
│                                  │ updatedAt           │           │
│                                  └─────────────────────┘           │
│                                                                      │
│  ┌─────────────────────┐         ┌─────────────────────┐           │
│  │   ai_providers      │         │      credits       │           │
│  ├─────────────────────┤         ├─────────────────────┤           │
│  │ id (PK)             │         │ id (PK)             │           │
│  │ userId (FK)         │         │ userId (FK)         │           │
│  │ baseUrl (string)    │         │ amount (int)        │           │
│  │ apiKey (encrypted)  │         │ reason (string)     │           │
│  │ model (string)      │         │ createdAt           │           │
│  │ createdAt           │         └─────────────────────┘           │
│  └─────────────────────┘                                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Real-Life Use Cases

### 1. **Product Teams — User Flow Documentation**

**Scenario**: A product manager needs to document a complex user onboarding flow for an engineering team.

**How Looma helps**:
- Prompt: *"User flow for onboarding: email signup → email verification → profile setup → first project creation → invite teammates"*
- Generates: Complete flowchart with decision points, error states, and edge cases
- Companion doc includes: Actor descriptions, step-by-step actions, security notes
- Share with engineering team via edit link
- Team collaborates in real-time to refine edge cases

**Value**: 10 minutes to generate a complete flow that would take 2+ hours to draw manually.

---

### 2. **Software Architects — System Design Diagrams**

**Scenario**: An architect needs to visualize a microservices architecture for a design review.

**How Looma helps**:
- Prompt: *"Microservices architecture: React frontend, API gateway, 4 services (auth, orders, payments, notifications), Redis cache, PostgreSQL, RabbitMQ message queue"*
- Generates: Service diagram with connections, data stores, message flows
- Companion doc includes: Service responsibilities, communication patterns, data ownership
- Export as PNG/SVG for presentation slides
- Share read-only link with stakeholders

**Value**: Clear architecture diagram ready for review in minutes.

---

### 3. **Engineering Managers — Sprint Planning Boards**

**Scenario**: A manager needs to visualize task dependencies for sprint planning.

**How Looma helps**:
- Prompt: *"Task dependencies for sprint: Design UI → Build API → Write tests → Code review → Deploy to staging → QA testing → Deploy to production"*
- Generates: Dependency graph with parallel and sequential tasks
- Companion doc includes: Task descriptions, estimated time, assignees
- Share with team for async planning
- Team comments via presence and real-time editing

**Value**: Visual sprint plan that everyone understands at a glance.

---

### 4. **Students & Educators — Learning Diagrams**

**Scenario**: A computer science student needs to understand and present a sorting algorithm.

**How Looma helps**:
- Prompt: *"QuickSort algorithm: partition step, pivot selection, recursive calls on left and right subarrays, base case"*
- Generates: Step-by-step algorithm visualization with array states
- Companion doc includes: Pseudocode, time complexity analysis, example walkthrough
- Export for assignment submission
- Share with study group for collaborative learning

**Value**: Visual learning aid that makes abstract concepts concrete.

---

### 5. **Startup Founders — Pitch Deck Diagrams**

**Scenario**: A founder needs a business model canvas for an investor pitch.

**How Looma helps**:
- Prompt: *"Business model canvas: customer segments, value propositions, channels, revenue streams, key resources, key activities, key partnerships, cost structure"*
- generates: Structured canvas with all 9 building blocks
- Companion doc includes: Detailed explanation of each block, competitive analysis
- Export as high-quality PNG for slides
- Iterate with co-founder in real-time

**Value**: Professional business model visual in 5 minutes, not 5 hours.

---

### 6. **DevOps Engineers — CI/CD Pipeline Diagrams**

**Scenario**: An engineer needs to document the deployment pipeline for team onboarding.

**How Looma helps**:
- Prompt: *"CI/CD pipeline: Git push → GitHub Actions → lint & test → build Docker image → push to ECR → deploy to ECS → health check → blue/green switch"*
- generates: Pipeline flow with decision points and rollback paths
- Companion doc includes: Environment variables, secrets management, monitoring setup
- Share with new team members for onboarding
- Keep updated as pipeline evolves

**Value**: Living documentation that stays in sync with actual infrastructure.

---

### 7. **UX Designers — User Journey Maps**

**Scenario**: A designer needs to map the customer journey for a SaaS product.

**How Looma helps**:
- Prompt: *"User journey for SaaS trial: discover → sign up → onboarding → first value → invite team → upgrade to paid → renew"*
- generates: Journey map with touchpoints, emotions, pain opportunities
- Companion doc includes: Persona descriptions, key metrics, improvement areas
- Share with product team for alignment
- Use as basis for user research interviews

**Value**: Holistic view of user experience that aligns cross-functional teams.

---

### 8. **Researchers — Concept Maps & Literature Reviews**

**Scenario**: A graduate student needs to synthesize findings from multiple research papers.

**How Looma helps**:
- Prompt: *"Concept map for machine learning bias: sources (data, algorithm, human), types (representation, measurement, aggregation), mitigation strategies, evaluation metrics"*
- generates: Interconnected concept map with relationships
- Companion doc includes: Paper citations, key findings, research gaps
- Export for thesis chapter or conference poster
- Share with advisor for feedback

**Value**: Visual synthesis of complex literature that reveals patterns.

---

## Key Capabilities

| Feature | Description |
|---------|-------------|
| 🎨 **Infinite Canvas** | Excalidraw-powered whiteboard with import/export (`.excalidraw`, JSON, PNG, SVG) |
| 🤖 **AI Diagram Generation** | Prompt → diagram + doc. Any OpenAI-compatible provider (OpenAI, OpenRouter, Groq, Gemini, Mistral, DeepSeek, Together, local runtimes) |
| 📝 **Companion Doc** | Markdown generated alongside every diagram, editable and exportable |
| 👥 **Real-time Collaboration** | Presence avatars, live cursors, near-real-time polling |
| 🔗 **Sharing** | View/edit links with opaque tokens |
| 💳 **Credits System** | 1 credit per successful AI generation |
| 🌙 **Dark Mode** | System-aware, manual toggle |
| 🔐 **Authentication** | Clerk (email, OAuth, passkeys) |

---

## Open Source Identity

Looma is **MIT licensed** and built for self-hosting from day one.

- **Self-host**: Deploy to Vercel, Railway, Fly.io, or your own infrastructure
- **BYOK (Bring Your Own Key)**: Configure any OpenAI-compatible API endpoint
- **No telemetry**: Your boards, your keys, your server
- **No lock-in**: Export everything, migrate anywhere

> **No fabricated testimonials, usage numbers, benchmarks, or customers.**
> What you see is what the product does.

---

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm (recommended) or npm/yarn
- Neon Postgres database (or any Postgres)
- Clerk account for authentication

### 1. Clone & Install

```bash
git clone https://github.com/neerajgir/looma.git
cd looma
pnpm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# Database
DATABASE_URL="postgresql://..."

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_..."
CLERK_SECRET_KEY="sk_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/dashboard"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/dashboard"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Database Setup

```bash
# Push schema to database
pnpm db:push

# Optional: Open Drizzle Studio
pnpm db:studio
```

### 4. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Self-Hosting Guide

### Vercel (Recommended)

1. Push your fork to GitHub
2. Import project in Vercel
3. Add environment variables from step 2
4. Deploy

> **Note**: Configure `NEXT_PUBLIC_APP_URL` to your production domain.

### Docker

```dockerfile
# Dockerfile example
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t looma .
docker run -p 3000:3000 --env-file .env looma
```

### Other Platforms

Works on Railway, Fly.io, Render, AWS, GCP, Azure — any platform supporting Node.js + Postgres.

---

## BYOK Configuration

1. Go to **Settings → AI Provider**
2. Add your OpenAI-compatible endpoint:
   - **OpenAI**: `https://api.openai.com/v1`
   - **OpenRouter**: `https://openrouter.ai/api/v1`
   - **Groq**: `https://api.groq.com/openai/v1`
   - **Gemini**: `https://generativelanguage.googleapis.com/v1beta/openai/`
   - **Local (Ollama, LM Studio, etc.)**: `http://localhost:11434/v1`
3. Enter your API key
4. Select model
5. Save

Keys are **encrypted at rest** and **never returned to the client**.

---

## Project Structure

```
looma/
├── app/                    # Next.js App Router pages
│   ├── (app)/             # Authenticated app shell
│   │   ├── dashboard/     # Boards dashboard
│   │   ├── archived/      # Archived boards
│   │   ├── ai/            # AI provider settings
│   │   ├── settings/      # User settings
│   │   └── workspace/     # Board editor
│   ├── share/[token]/     # Shared board (public)
│   ├── sign-in/           # Clerk sign-in
│   └── sign-up/           # Clerk sign-up
├── components/
│   ├── ui/                # shadcn/ui primitives
│   └── custom/            # App-specific components
│       ├── dashboard/     # Sidebar, header, boards list
│       ├── workspace/     # Whiteboard, header, nav, sharing
│       └── ai/            # AI provider settings
├── lib/                   # Utilities, workspace events, AI, crypto
├── db/                    # Drizzle schema & client
├── public/                # Static assets
└── PRODUCT.md             # Product truth (source of truth for design)
```

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, Turbopack)
- **Language**: TypeScript
- **Database**: Neon Postgres + Drizzle ORM
- **Auth**: Clerk
- **Whiteboard**: Excalidraw
- **UI**: shadcn/ui + Radix UI + Tailwind CSS v4
- **AI**: OpenAI-compatible clients (BYOK)
- **Deployment**: Vercel (recommended)

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-thing`
3. Make your changes
4. Run checks: `pnpm lint && pnpm typecheck && pnpm test`
5. Open a Pull Request

Please read `PRODUCT.md` for product principles and `DESIGN.md` for visual guidelines.

---

## License

MIT License — see [LICENSE](./LICENSE) for details.

Copyright (c) 2024 Looma contributors

---

## Links

- **Live Demo**: https://looma-eta-lemon.vercel.app/
- **Repository**: https://github.com/neerajgir/looma
- **Issues**: https://github.com/neerajgir/looma/issues
- **License**: https://github.com/neerajgir/looma/blob/main/LICENSE