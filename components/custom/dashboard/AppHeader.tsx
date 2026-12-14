"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserButton } from "@clerk/nextjs";
import React from "react";
import ThemeToggle from "@/components/custom/ThemeToggle";

const AppHeader = () => {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[var(--orizuru-crease-light)] bg-[var(--orizuru-ground)]/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between px-4">
        <SidebarTrigger className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] transition-colors" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserButton
            appearance={{
              elements: {
                avatarBox: "h-8 w-8",
                userButtonPopoverCard: "paper-surface-elevated deckled border-[var(--orizuru-crease-light)]",
                userButtonPopoverActions: "text-[var(--orizuru-sumi)] hover:bg-[var(--orizuru-crease-light)]",
              },
            }}
          />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;