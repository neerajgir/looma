"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Github, ExternalLink, Sparkles, FileText, PenTool, Users, Key, Server } from "lucide-react";

const PROMPT_EXAMPLES = [
  "User flow for a password reset with email verification",
  "Architecture diagram: React frontend, Node API, Postgres, Redis",
  "Sequence diagram for OAuth 2.0 authorization code flow",
  "State machine for a shopping cart: idle → adding → checkout → paid",
  "Entity relationship diagram for a blog: users, posts, comments, tags",
];

const PROOF_DIAGRAM_SVG = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#d94b35" />
    </marker>
    <pattern id="paper-grain" width="4" height="4" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.5" fill="#e8c5c0" opacity="0.3"/>
      <circle cx="3" cy="3" r="0.3" fill="#e8c5c0" opacity="0.2"/>
    </pattern>
  </defs>
  <!-- Paper texture background -->
  <rect width="400" height="300" fill="url(#paper-grain)" />
  <!-- Fold lines (crease pattern) -->
  <g stroke="#d94b35" stroke-width="1.5" fill="none" opacity="0.6">
    <line x1="200" y1="50" x2="200" y2="250" />
    <line x1="50" y1="150" x2="350" y2="150" />
    <line x1="100" y1="80" x2="300" y2="220" stroke-dasharray="8,4" />
    <line x1="300" y1="80" x2="100" y2="220" stroke-dasharray="8,4" />
    <ellipse cx="200" cy="150" rx="80" ry="50" stroke-dasharray="6,3" />
  </g>
  <!-- Shapes (diagram elements) -->
  <g font-family="Noto Sans JP, Inter, sans-serif" font-size="11" fill="#23201c">
    <!-- Start node -->
    <ellipse cx="200" cy="65" rx="55" ry="22" fill="#fdfcf8" stroke="#d94b35" stroke-width="2" />
    <text x="200" y="70" text-anchor="middle" font-weight="600">Prompt</text>
    <text x="200" y="82" text-anchor="middle" font-size="9" fill="#6b6660">"User flow for...</text>

    <!-- Process nodes -->
    <rect x="60" y="115" width="110" height="40" rx="6" fill="#fdfcf8" stroke="#23201c" stroke-width="1.5" />
    <text x="115" y="138" text-anchor="middle" font-weight="500">Parse</text>
    <text x="115" y="148" text-anchor="middle" font-size="9" fill="#6b6660">Intent</text>

    <rect x="230" y="115" width="110" height="40" rx="6" fill="#fdfcf8" stroke="#23201c" stroke-width="1.5" />
    <text x="285" y="138" text-anchor="middle" font-weight="500">Generate</text>
    <text x="285" y="148" text-anchor="middle" font-size="9" fill="#6b6660">Excalidraw JSON</text>

    <!-- Doc node -->
    <rect x="145" y="190" width="110" height="40" rx="6" fill="#fdfcf8" stroke="#c9a65c" stroke-width="2" />
    <text x="200" y="212" text-anchor="middle" font-weight="600" fill="#c9a65c">Companion Doc</text>
    <text x="200" y="222" text-anchor="middle" font-size="9" fill="#6b6660">Markdown</text>

    <!-- Board node -->
    <rect x="130" y="245" width="140" height="32" rx="4" fill="#fff8f0" stroke="#d94b35" stroke-width="1.5" stroke-dasharray="4,2" />
    <text x="200" y="264" text-anchor="middle" font-size="10" fill="#d94b35" font-weight="500">Single Board: Diagram + Doc</text>
  </g>
  <!-- Arrows -->
  <g stroke="#23201c" stroke-width="1.5" fill="none" marker-end="url(#arrowhead)">
    <path d="M200 87 L200 115" />
    <path d="M115 155 Q115 175 145 190" />
    <path d="M285 155 Q285 175 255 190" />
    <path d="M200 230 L200 245" stroke="#c9a65c" stroke-width="2" />
  </g>
  <!-- Fold step numbers -->
  <g font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">
    <circle cx="245" cy="55" r="9" fill="#c9a65c" />
    <text x="245" y="58" text-anchor="middle" fill="#23201c">1</text>
    <circle cx="170" cy="105" r="9" fill="#c9a65c" />
    <text x="170" y="108" text-anchor="middle" fill="#23201c">2</text>
    <circle cx="300" cy="105" r="9" fill="#c9a65c" />
    <text x="300" y="108" text-anchor="middle" fill="#23201c">3</text>
    <circle cx="245" cy="230" r="9" fill="#c9a65c" />
    <text x="245" y="233" text-anchor="middle" fill="#23201c">4</text>
  </g>
</svg>
`;

const DOC_PREVIEW_MARKDOWN = `# User Flow: Password Reset with Email Verification

## Overview
A secure, user-friendly password reset flow using email verification tokens.

## Actors
- **User** — Requests reset, clicks link, sets new password
- **System** — Generates tokens, validates, updates credentials
- **Email Service** — Delivers reset link

## Flow Steps

| Step | Actor | Action |
|------|-------|--------|
| 1 | User | Clicks "Forgot password" |
| 2 | System | Validates email exists |
| 3 | System | Generates secure token (1hr TTL) |
| 4 | Email Service | Sends reset link with token |
| 5 | User | Clicks link in email |
| 6 | System | Validates token, shows reset form |
| 7 | User | Enters new password |
| 8 | System | Hashes & stores, invalidates token |
| 9 | User | Redirected to login with success toast |

## Security Notes
- Tokens are single-use, cryptographically random
- Rate limit: 3 requests/hour per email
- Passwords: bcrypt, min 12 chars, no common patterns
- Log all reset attempts (success/failure)

## Error States
- **Invalid/expired token** → Friendly page, offer new request
- **Email not found** → Generic success (prevents enumeration)
- **Weak password** → Inline validation with requirements
`;

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [activeExample, setActiveExample] = useState(0);
  const [isComposing, setIsComposing] = useState(false);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    promptRef.current?.focus();
  }, []);

  const handleExampleClick = (example: string, index: number) => {
    setPrompt(example);
    setActiveExample(index);
    setIsComposing(true);
    setTimeout(() => setIsComposing(false), 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsComposing(true);
    setTimeout(() => setIsComposing(false), 800);
  };

  return (
    <div className="washi-ground min-h-screen font-sans">
      {/* Ambient crease lines */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 border-t-2 border-[var(--orizuru-vermilion)]/10 rotate-12" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 border-r-2 border-[var(--orizuru-gold)]/10 -rotate-6" />
        <div className="absolute top-1/2 left-1/2 w-48 h-48 border-b-2 border-[var(--orizuru-crease-light)]/20 translate-x-[-50%] translate-y-[-50%]" />
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--orizuru-ground)]/80 border-b border-[var(--orizuru-crease-light)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2" aria-label="Looma home">
              <svg className="size-8" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M16 2 L4 14 L16 26 L28 14 L16 2 Z" stroke="#d94b35" strokeWidth="2.5" fill="none" />
                <path d="M16 2 L16 26 M4 14 L28 14" stroke="#d94b35" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.5" />
                <circle cx="16" cy="14" r="3" fill="#c9a65c" />
              </svg>
              <span className="font-serif text-xl font-bold text-[var(--orizuru-sumi)] tracking-tight">Looma</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/sign-in" className="text-sm font-medium text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-sumi)] transition-colors">Sign in</Link>
              <Link href="/sign-up" className="btn-primary text-sm">Get Started</Link>
            </nav>

            <div className="md:hidden flex items-center gap-2">
              <Link href="/sign-in" className="btn-ghost text-sm">Sign in</Link>
              <Link href="/sign-up" className="btn-primary text-sm">Get Started</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left: Prompt Composer */}
          <div className="fold-reveal space-y-6">
            <div className="flex items-center gap-3">
              <span className="fold-number-lg">1</span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[var(--orizuru-sumi)] leading-[1.1]">
                Prompt.<wbr />Fold.<wbr />Board.
              </h1>
            </div>
            <p className="text-lg text-[var(--orizuru-sumi-muted)] max-w-xl leading-relaxed fold-reveal fold-reveal-delay-1">
              Describe a diagram in plain words. Looma generates an editable Excalidraw canvas
              <strong className="text-[var(--orizuru-sumi)]">and</strong> a companion markdown document —
              on one shared board. Open source. Self-hosted. Bring your own key.
            </p>

            {/* Prompt Composer Card */}
            <form onSubmit={handleSubmit} className="paper-surface-elevated p-6 space-y-4 fold-reveal fold-reveal-delay-2">
              <label htmlFor="prompt" className="block text-sm font-medium text-[var(--orizuru-sumi)]">
                What do you want to visualize?
              </label>
              <textarea
                ref={promptRef}
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. User flow for password reset with email verification"
                className="w-full min-h-[100px] resize-none bg-transparent text-[var(--orizuru-sumi)] placeholder:text-[var(--orizuru-sumi-muted)] focus:outline-none"
                rows={4}
                aria-describedby="prompt-hint"
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" className="btn-primary" disabled={!prompt.trim() || isComposing}>
                  {isComposing ? (
                    <>
                      <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Folding…
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Board
                    </>
                  )}
                </Button>
                <span id="prompt-hint" className="text-xs text-[var(--orizuru-sumi-muted)]">
                  1 credit per generation · Requires sign-up
                </span>
              </div>

              {/* Example prompts */}
              <div className="pt-2 border-t border-[var(--orizuru-crease-light)]">
                <p className="text-xs text-[var(--orizuru-sumi-muted)] mb-2">Try an example:</p>
                <div className="flex flex-wrap gap-2" role="listbox" aria-label="Example prompts">
                  {PROMPT_EXAMPLES.map((example, i) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => handleExampleClick(example, i)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        activeExample === i
                          ? "bg-[var(--orizuru-vermilion)] text-[var(--primary-foreground)]"
                          : "bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi)] hover:bg-[var(--orizuru-vermilion)]/10"
                      }`}
                      role="option"
                      aria-selected={activeExample === i}
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </form>

            {/* Open Source Badge Strip */}
            <div className="flex flex-wrap items-center gap-4 text-sm fold-reveal fold-reveal-delay-3">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--orizuru-vermilion)] text-[var(--primary-foreground)] font-medium">
                <span className="text-[10px]">MIT</span> Licensed
              </span>
              <a
                href="https://github.com/neerajgir/looma"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors"
              >
                <Github className="size-4" />
                GitHub
              </a>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] font-medium">
                Self-host
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] font-medium">
                BYOK
              </span>
            </div>
          </div>

          {/* Right: Proof Diagram + Doc Preview */}
          <div className="relative space-y-4">
            {/* Diagram Proof */}
            <div className="paper-surface-elevated deckled overflow-hidden fold-reveal" style={{ aspectRatio: "4/3" }}>
              <div className="absolute top-3 right-3 flex gap-1.5" aria-hidden="true">
                <span className="fold-number">1</span>
                <span className="fold-number">2</span>
                <span className="fold-number">3</span>
                <span className="fold-number">4</span>
              </div>
              <div className="p-4">
                <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: PROOF_DIAGRAM_SVG }} />
              </div>
              <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-[var(--orizuru-paper)] to-transparent border-t border-[var(--orizuru-crease-light)]">
                <p className="text-xs text-[var(--orizuru-sumi-muted)] text-center">
                  Illustrative crease pattern — real generation requires auth & credits
                </p>
              </div>
            </div>

            {/* Doc Preview */}
            <div className="paper-surface-elevated deckled overflow-hidden fold-reveal fold-reveal-delay-1">
              <div className="flex items-center justify-between border-b border-[var(--orizuru-crease-light)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-[var(--orizuru-gold)]" />
                  <span className="font-medium text-[var(--orizuru-sumi)]">Companion Document</span>
                  <span className="fold-number text-[10px]">MD</span>
                </div>
                <span className="text-xs text-[var(--orizuru-sumi-muted)]">Auto-generated</span>
              </div>
              <div className="p-4 max-h-[320px] overflow-y-auto font-mono text-sm text-[var(--orizuru-sumi)] leading-relaxed whitespace-pre-wrap">
                {DOC_PREVIEW_MARKDOWN}
              </div>
              <div className="border-t border-[var(--orizuru-crease-light)] px-4 py-3">
                <p className="text-xs text-[var(--orizuru-sumi-muted)] text-center">
                  Diagram and doc stay together on one board — edit, share, collaborate
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Capabilities Strip */}
        <section className="mt-20 lg:mt-28 fold-reveal fold-reveal-delay-2" aria-labelledby="capabilities-heading">
          <h2 id="capabilities-heading" className="sr-only">Core capabilities</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: PenTool, title: "Infinite Canvas", desc: "Excalidraw whiteboard — zoom, pan, draw, import, export" },
              { icon: FileText, title: "Companion Doc", desc: "Markdown generated alongside every diagram, auto-synced" },
              { icon: Sparkles, title: "AI Generation", desc: "Prompt → diagram + doc. OpenAI-compatible, BYOK" },
              { icon: Users, title: "Real-time Collab", desc: "Presence, cursors, near-real-time polling" },
            ].map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="paper-surface p-5 paper-lift group fold-reveal" style={{ animationDelay: `${360 + i * 120}ms` }}>
                <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--orizuru-vermilion)]/10 text-[var(--orizuru-vermilion)] mb-4 group-hover:bg-[var(--orizuru-vermilion)] group-hover:text-[var(--primary-foreground)] transition-colors">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-medium text-[var(--orizuru-sumi)] mb-1">{title}</h3>
                <p className="text-sm text-[var(--orizuru-sumi-muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mt-20 lg:mt-28 fold-reveal fold-reveal-delay-3" aria-labelledby="how-heading">
          <h2 id="how-heading" className="sr-only">How it works</h2>
          <div className="grid lg:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Connect Your Key", desc: "Add any OpenAI-compatible API key in Settings. Keys are encrypted, never leave your server." },
              { step: "02", title: "Create a Board", desc: "Start from dashboard. One click creates a new infinite canvas." },
              { step: "03", title: "Prompt & Generate", desc: "Describe what you need. Looma folds prompt into diagram + doc on the board." },
            ].map(({ step, title, desc }, i) => (
              <article key={step} className="relative paper-surface p-6 fold-reveal" style={{ animationDelay: `${480 + i * 120}ms` }}>
                <div className="absolute -top-3 left-6 fold-number-lg">{step}</div>
                <div className="pt-8">
                  <h3 className="font-serif text-xl font-medium text-[var(--orizuru-sumi)] mb-2">{title}</h3>
                  <p className="text-[var(--orizuru-sumi-muted)] leading-relaxed">{desc}</p>
                </div>
                {i < 2 && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-1 h-16 bg-gradient-to-b from-[var(--orizuru-vermilion)] to-transparent lg:w-4 lg:h-24" aria-hidden="true" />
                )}
              </article>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-20 lg:mt-32 text-center fold-reveal fold-reveal-delay-4">
          <div className="paper-surface-elevated deckled p-8 sm:p-12 max-w-3xl mx-auto">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[var(--orizuru-sumi)] mb-4">
              Start folding your ideas
            </h2>
            <p className="text-[var(--orizuru-sumi-muted)] mb-6 max-w-lg mx-auto">
              No waitlist. No lock-in. Clone, deploy, bring your key.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/sign-up" className="btn-primary text-lg px-8 py-3">
                <Sparkles className="mr-2 h-5 w-5" />
                Create Free Account
              </Link>
              <a
                href="https://github.com/neerajgir/looma"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-lg px-8 py-3 flex items-center gap-2"
              >
                <Github className="size-5" />
                View on GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--orizuru-crease-light)] bg-[var(--orizuru-paper)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid sm:grid-cols-3 gap-8">
            <div>
              <Link href="/" className="flex items-center gap-2 mb-4" aria-label="Looma home">
                <svg className="size-7" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M16 2 L4 14 L16 26 L28 14 L16 2 Z" stroke="#d94b35" strokeWidth="2.5" fill="none" />
                  <path d="M16 2 L16 26 M4 14 L28 14" stroke="#d94b35" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.5" />
                  <circle cx="16" cy="14" r="3" fill="#c9a65c" />
                </svg>
                <span className="font-serif text-xl font-bold text-[var(--orizuru-sumi)]">Looma</span>
              </Link>
              <p className="text-sm text-[var(--orizuru-sumi-muted)] max-w-xs">
                Open-source AI whiteboard. Prompt → diagram + doc on one board.
              </p>
            </div>

            <nav>
              <h4 className="font-medium text-[var(--orizuru-sumi)] mb-3">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/sign-up" className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors">Get Started</Link></li>
                <li><a href="https://github.com/neerajgir/looma" target="_blank" rel="noopener noreferrer" className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors flex items-center gap-1.5">GitHub <ExternalLink className="size-3" /></a></li>
                <li><a href="https://github.com/neerajgir/looma/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors flex items-center gap-1.5">License (MIT) <ExternalLink className="size-3" /></a></li>
                <li><a href="https://github.com/neerajgir/looma/issues" target="_blank" rel="noopener noreferrer" className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors flex items-center gap-1.5">Issues <ExternalLink className="size-3" /></a></li>
              </ul>
            </nav>

            <div>
              <h4 className="font-medium text-[var(--orizuru-sumi)] mb-3">Open Source Identity</h4>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded bg-[var(--orizuru-vermilion)] text-[var(--primary-foreground)] text-xs font-medium">MIT</span>
                <span className="px-2.5 py-1 rounded bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] text-xs font-medium">Self-host</span>
                <span className="px-2.5 py-1 rounded bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] text-xs font-medium">BYOK</span>
                <span className="px-2.5 py-1 rounded bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] text-xs font-medium">No telemetry</span>
              </div>
              <p className="mt-4 text-xs text-[var(--orizuru-sumi-muted)]">
                Made with care by contributors. No fabricated testimonials, metrics, or benchmarks.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-[var(--orizuru-crease-light)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[var(--orizuru-sumi-muted)]">
              © {new Date().getFullYear()} Looma contributors. Released under the MIT License.
            </p>
            <div className="flex items-center gap-4">
              <a href="https://github.com/neerajgir/looma" target="_blank" rel="noopener noreferrer" className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors" aria-label="GitHub">
                <Github className="size-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}