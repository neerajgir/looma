"use client";

import { SignIn } from "@clerk/nextjs";
import React from "react";
import Link from "next/link";
import { Github, ArrowRight } from "lucide-react";

export default function SignInPage() {
  return (
    <main className="washi-ground min-h-screen flex items-center justify-center p-4">
      {/* Ambient crease lines */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 border-t-2 border-[var(--orizuru-vermilion)]/10 rotate-12" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 border-r-2 border-[var(--orizuru-gold)]/10 -rotate-6" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6" aria-label="Looma home">
            <svg className="size-10" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M16 2 L4 14 L16 26 L28 14 L16 2 Z" stroke="#d94b35" strokeWidth="2.5" fill="none" />
              <path d="M16 2 L16 26 M4 14 L28 14" stroke="#d94b35" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.5" />
              <circle cx="16" cy="14" r="3" fill="#c9a65c" />
            </svg>
            <span className="font-serif text-2xl font-bold text-[var(--orizuru-sumi)]">Looma</span>
          </Link>
          <h1 className="font-serif text-3xl font-medium text-[var(--orizuru-sumi)] mb-2">Sign in</h1>
          <p className="text-[var(--orizuru-sumi-muted)]">Continue to your infinite canvas</p>
        </div>

        {/* Sign In Card */}
        <div className="paper-surface-elevated deckled p-6 sm:p-8">
          <SignIn
            path="/sign-in"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "bg-transparent shadow-none border-0",
                headerTitle: "font-serif text-2xl font-medium text-[var(--orizuru-sumi)]",
                headerSubtitle: "text-[var(--orizuru-sumi-muted)]",
                formFieldInput: "bg-transparent border-b-2 border-[var(--orizuru-crease-light)] focus:border-[var(--orizuru-vermilion)] rounded-none px-0 py-2 text-[var(--orizuru-sumi)] placeholder:text-[var(--orizuru-sumi-muted)]",
                formFieldLabel: "text-sm font-medium text-[var(--orizuru-sumi)] mb-1",
                formFieldError: "text-xs text-[var(--orizuru-vermilion)]",
                formButtonPrimary: "btn-primary w-full mt-4 py-3 text-base",
                formButtonPrimaryHover: "hover:bg-[var(--orizuru-vermilion)]/90",
                footer: "border-t border-[var(--orizuru-crease-light)] pt-4 mt-6",
                footerActionLink: "text-[var(--orizuru-vermilion)] hover:text-[var(--orizuru-vermilion)]/80 font-medium",
              },
            }}
            routing="path"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/dashboard"
          />
        </div>

        {/* Footer */}
        <div className="mt-6 text-center space-y-3">
          <Link
            href="/sign-up"
            className="btn-secondary inline-flex items-center gap-2 w-full sm:w-auto"
          >
            <ArrowRight className="size-4" />
            Create an account
          </Link>
          <div className="flex items-center justify-center gap-4 text-xs text-[var(--orizuru-sumi-muted)]">
            <a
              href="https://github.com/neerajgir/looma"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-[var(--orizuru-vermilion)] transition-colors"
            >
              <Github className="size-3.5" />
              GitHub
            </a>
            <span className="px-2 py-0.5 rounded bg-[var(--orizuru-vermilion)] text-[var(--primary-foreground)] font-medium">MIT</span>
            <span>Self-host</span>
            <span>BYOK</span>
          </div>
        </div>
      </div>
    </main>
  );
}