"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import {
  ArchiveIcon,
  CoinsIcon,
  LayoutGrid,
  SettingsIcon,
  SparkleIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import CreateNewBoardDialog from "./CreateNewBoardDialog";

export function AppSideBar() {
  const path = usePathname();
  const { user, isLoaded } = useUser();
  const [credits, setCredits] = useState<number | null>(null);
  const [creditsLoading, setCreditsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setCreditsLoading(true);

    axios
      .get<{ credits: number | null }>("/api/users")
      .then(({ data }) => {
        if (!cancelled) setCredits(data.credits ?? null);
      })
      .catch(() => {
        if (!cancelled) setCredits(null);
      })
      .finally(() => {
        if (!cancelled) setCreditsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [path]);

  const navItems = [
    { href: "/dashboard", label: "All Files", icon: LayoutGrid },
    { href: "/archived", label: "Archived", icon: ArchiveIcon },
    { href: "/ai", label: "AI Helper", icon: SparkleIcon },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-[var(--orizuru-crease-light)]">
        <div className="flex items-center gap-2">
          <Image src="/icon.png" alt="Looma icon" width={40} height={40} />
          <h2 className="font-serif text-xl font-bold text-[var(--orizuru-sumi)]">Looma</h2>
        </div>
        <div className="mt-3 h-px bg-gradient-to-r from-transparent via-[var(--orizuru-vermilion)]/30 to-transparent" aria-hidden="true" />
      </SidebarHeader>

      <SidebarContent className="space-y-1">
        <SidebarGroup>
          <CreateNewBoardDialog />
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-medium uppercase tracking-wider text-[var(--orizuru-gold)]">
            Boards
          </SidebarGroupLabel>
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const isActive = path === item.href;
            return (
              <SidebarMenuButton
                key={item.href}
                render={<Link href={item.href} />}
                className={`p-3 transition-all ${
                  isActive
                    ? "bg-[var(--orizuru-vermilion)]/10 text-[var(--orizuru-vermilion)] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-6 before:w-[2px] before:bg-[var(--orizuru-vermilion)]"
                    : "text-[var(--orizuru-sumi-muted)] hover:bg-[var(--orizuru-crease-light)] hover:text-[var(--orizuru-sumi)]"
                }`}
                isActive={isActive}
              >
                <Icon className="size-4 mr-3 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </SidebarMenuButton>
            );
          })}
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-medium uppercase tracking-wider text-[var(--orizuru-gold)]">
            Tools
          </SidebarGroupLabel>
          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            const isActive = path === item.href;
            return (
              <SidebarMenuButton
                key={item.href}
                render={<Link href={item.href} />}
                className={`p-3 transition-all ${
                  isActive
                    ? "bg-[var(--orizuru-vermilion)]/10 text-[var(--orizuru-vermilion)] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-6 before:w-[2px] before:bg-[var(--orizuru-vermilion)]"
                    : "text-[var(--orizuru-sumi-muted)] hover:bg-[var(--orizuru-crease-light)] hover:text-[var(--orizuru-sumi)]"
                }`}
                isActive={isActive}
              >
                <Icon className="size-4 mr-3 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </SidebarMenuButton>
            );
          })}
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-[var(--orizuru-crease-light)] p-3 space-y-3">
        <SidebarMenuButton
          render={<Link href="/settings" />}
          className="h-auto p-3"
          isActive={path === "/settings"}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--orizuru-gold)]/10 text-[var(--orizuru-gold)]">
            <CoinsIcon className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-[var(--orizuru-sumi)]">
              {creditsLoading
                ? "Loading credits…"
                : credits === null
                ? "No credits data"
                : `${credits} credit${credits === 1 ? "" : "s"}`}
            </span>
            <span className="block text-xs font-normal text-[var(--orizuru-sumi-muted)]">
              1 credit per AI generation
            </span>
          </span>
        </SidebarMenuButton>

        <div className="flex items-center gap-3 p-1">
          {isLoaded && user?.imageUrl ? (
            <Image
              src={user.imageUrl}
              alt={user.fullName || "User avatar"}
              height={40}
              width={40}
              className="rounded-full object-cover border border-[var(--orizuru-crease-light)]"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-[var(--orizuru-crease-light)] animate-pulse" />
          )}
          {isLoaded && user && (
            <div className="text-sm truncate">
              <p className="font-medium truncate text-[var(--orizuru-sumi)]">{user.fullName}</p>
              <p className="text-xs text-[var(--orizuru-sumi-muted)] truncate">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}