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
</p>

---

## What is Looma?

Looma is an **open-source, AI-assisted infinite whiteboard**. You write a prompt, and Looma generates:

1. **An editable Excalidraw diagram** — zoom, pan, draw, import, export
2. **A companion Markdown document** — auto-generated, stays in sync

Both live on the **same board**. Share the board, collaborate in near real-time, and own your data.

### Key Capabilities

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

- **Repository**: https://github.com/neerajgir/looma
- **Issues**: https://github.com/neerajgir/looma/issues
- **License**: https://github.com/neerajgir/looma/blob/main/LICENSE