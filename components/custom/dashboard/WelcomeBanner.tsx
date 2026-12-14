"use client";

import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/nextjs";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import CreateNewBoardDialog from "./CreateNewBoardDialog";

const WelcomeBanner = () => {
  const { user } = useUser();
  return (
    <div className="paper-surface-elevated deckled p-5 sm:p-6 relative overflow-hidden">
      {/* Decorative crease lines */}
      <div className="absolute top-0 right-0 w-32 h-32 border-t-2 border-r-2 border-[var(--orizuru-vermilion)]/20 pointer-events-none" aria-hidden="true" />
      <div className="absolute bottom-0 left-0 w-24 h-24 border-b-2 border-l-2 border-[var(--orizuru-gold)]/20 pointer-events-none" aria-hidden="true" />

      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[var(--orizuru-sumi)]">
            Welcome back, {user?.fullName?.split(" ")[0] || "there"}
          </h2>
          <p className="text-[var(--orizuru-sumi-muted)]">
            Your infinite canvas for diagrams and docs.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
          <CreateNewBoardDialog className="w-full sm:w-auto" />
          <Button variant="outline" render={<Link href="/ai" />} className="w-full sm:w-auto gap-2">
            <Sparkles className="size-4" />
            <span>AI Helper</span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;