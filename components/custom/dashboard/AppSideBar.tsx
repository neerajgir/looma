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
  UsersRound,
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

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <Image src="/icon.png" alt="Looma icon" width={40} height={40} />
          <h2 className="text-xl font-bold">Looma</h2>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <CreateNewBoardDialog/>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>My Boards</SidebarGroupLabel>
          <SidebarMenuButton
            render={<Link href="/dashboard" />}
            className="p-5 mt-2"
            isActive={path === "/dashboard"}
          >
            <LayoutGrid />
            <span>All Files</span>
          </SidebarMenuButton>

          <SidebarMenuButton
            render={<Link href="/shared-files" />}
            className="p-5 mt-2"
            isActive={path === "/shared-files"}
          >
            <UsersRound />
            <span>Share</span>
          </SidebarMenuButton>

          <SidebarMenuButton
            render={<Link href="/archived" />}
            className="p-5 mt-2"
            isActive={path === "/archived"}
          >
            <ArchiveIcon />
            <span>Archived</span>
          </SidebarMenuButton>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Others</SidebarGroupLabel>
          <SidebarMenuButton
            render={<Link href="/ai" />}
            className="p-5 mt-2"
            isActive={path === "/ai"}
          >
            <SparkleIcon />
            <span>AI Helper</span>
          </SidebarMenuButton>

          <SidebarMenuButton
            render={<Link href="/settings" />}
            className="p-5 mt-2"
            isActive={path === "/settings"}
          >
            <SettingsIcon />
            <span>Settings</span>
          </SidebarMenuButton>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenuButton
          render={<Link href="/settings" />}
          className="h-auto p-3"
          isActive={path === "/settings"}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <CoinsIcon className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">
              {creditsLoading
                ? "Loading credits..."
                : credits === null
                  ? "No credits data"
                  : `${credits} credit${credits === 1 ? "" : "s"}`}
            </span>
            <span className="block text-xs font-normal text-muted-foreground">
              1 credit per AI generation
            </span>
          </span>
        </SidebarMenuButton>

        <div className="flex items-center gap-3 p-2">
          {isLoaded && user?.imageUrl ? (
            <Image
              src={user.imageUrl}
              alt={user.fullName || "User avatar"}
              height={40}
              width={40}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
          )}
          {isLoaded && user && (
            <div className="text-sm truncate">
              <p className="font-medium truncate">{user.fullName}</p>
              <p className="text-xs text-muted-foreground truncate">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
