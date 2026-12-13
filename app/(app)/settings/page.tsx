"use client";

import AIProviderSettings from "@/components/custom/ai/AIProviderSettings";
import CreditsCard from "@/components/custom/dashboard/CreditsCard";
import { useUser } from "@clerk/nextjs";
import { UserRound } from "lucide-react";
import Image from "next/image";
import React from "react";

const SettingsPage = () => {
  const { user, isLoaded } = useUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, AI provider, and credits.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <section className="rounded-xl border bg-card p-5">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <UserRound className="size-4" aria-hidden />
              </span>
              <h2 className="text-sm font-semibold">Profile</h2>
            </div>

            <div className="mt-4 flex items-center gap-4">
              {isLoaded && user?.imageUrl ? (
                <Image
                  src={user.imageUrl}
                  alt={user.fullName || "User avatar"}
                  width={56}
                  height={56}
                  className="size-14 rounded-full object-cover"
                />
              ) : (
                <div className="size-14 animate-pulse rounded-full bg-muted" />
              )}

              <div className="min-w-0">
                <p className="truncate font-medium">
                  {isLoaded ? (user?.fullName ?? "Anonymous") : "Loading..."}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {isLoaded
                    ? (user?.primaryEmailAddress?.emailAddress ?? "No email")
                    : "Loading..."}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Profile details come from your Clerk account. Use the avatar menu
              in the header to manage your identity.
            </p>
          </section>

          <AIProviderSettings />
        </div>

        <div className="space-y-4">
          <CreditsCard />
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
