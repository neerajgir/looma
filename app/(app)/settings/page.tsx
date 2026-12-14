"use client";

import AIProviderSettings from "@/components/custom/ai/AIProviderSettings";
import CreditsCard from "@/components/custom/dashboard/CreditsCard";
import { useUser } from "@clerk/nextjs";
import { UserRound, Key, Server, Github, ExternalLink } from "lucide-react";
import Image from "next/image";
import React from "react";

const SettingsPage = () => {
  const { user, isLoaded } = useUser();

  return (
    <div className="space-y-6">
      <div className="paper-surface p-5 sm:p-6 deckled">
        <div className="flex items-center gap-2 mb-2">
          <span className="fold-number-lg">
            <UserRound className="size-5" />
          </span>
          <h1 className="font-serif text-2xl font-medium text-[var(--orizuru-sumi)]">Settings</h1>
        </div>
        <p className="text-sm text-[var(--orizuru-sumi-muted)]">
          Manage your account, AI provider, and credits.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <section className="paper-surface-elevated deckled p-5 border border-[var(--orizuru-crease-light)]">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--orizuru-vermilion)]/10 text-[var(--orizuru-vermilion)]">
                <UserRound className="size-4" aria-hidden />
              </span>
              <h2 className="font-medium text-[var(--orizuru-sumi)]">Profile</h2>
            </div>

            <div className="mt-4 flex items-center gap-4">
              {isLoaded && user?.imageUrl ? (
                <Image
                  src={user.imageUrl}
                  alt={user.fullName || "User avatar"}
                  width={56}
                  height={56}
                  className="size-14 rounded-full object-cover border border-[var(--orizuru-crease-light)]"
                />
              ) : (
                <div className="size-14 animate-pulse rounded-full bg-[var(--orizuru-crease-light)]" />
              )}

              <div className="min-w-0">
                <p className="truncate font-medium text-[var(--orizuru-sumi)]">
                  {isLoaded ? (user?.fullName ?? "Anonymous") : "Loading..."}
                </p>
                <p className="truncate text-sm text-[var(--orizuru-sumi-muted)]">
                  {isLoaded
                    ? (user?.primaryEmailAddress?.emailAddress ?? "No email")
                    : "Loading..."}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-[var(--orizuru-sumi-muted)]">
              Profile details come from your Clerk account. Use the avatar menu
              in the header to manage your identity.
            </p>
          </section>

          <AIProviderSettings />
        </div>

        <div className="space-y-4">
          <CreditsCard />

          <section className="paper-surface-elevated deckled p-5 border border-[var(--orizuru-crease-light)]">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--orizuru-gold)]/10 text-[var(--orizuru-gold)]">
                <Github className="size-4" aria-hidden />
              </span>
              <h2 className="font-medium text-[var(--orizuru-sumi)]">Open Source</h2>
            </div>
            <div className="space-y-3 text-sm">
              <a
                href="https://github.com/neerajgir/looma"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors"
              >
                <ExternalLink className="size-3.5" />
                Repository on GitHub
              </a>
              <a
                href="https://github.com/neerajgir/looma/blob/main/LICENSE"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors"
              >
                <ExternalLink className="size-3.5" />
                MIT License
              </a>
              <a
                href="https://github.com/neerajgir/looma/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors"
              >
                <ExternalLink className="size-3.5" />
                Report an Issue
              </a>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded bg-[var(--orizuru-vermilion)] text-[var(--primary-foreground)] text-xs font-medium">MIT</span>
              <span className="px-2.5 py-1 rounded bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] text-xs font-medium">Self-host</span>
              <span className="px-2.5 py-1 rounded bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] text-xs font-medium">BYOK</span>
              <span className="px-2.5 py-1 rounded bg-[var(--orizuru-crease-light)] text-[var(--orizuru-sumi-muted)] text-xs font-medium">No telemetry</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;