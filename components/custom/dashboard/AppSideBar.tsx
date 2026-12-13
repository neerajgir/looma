"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  ArchiveIcon,
  LayoutGrid,
  SettingsIcon,
  SparkleIcon,
  UsersRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
        <Button
          variant="outline"
          className="h-auto w-full p-4 my-3 block text-left"
        >
          <div className="text-sm font-normal flex justify-between">
            <span>2 files created</span>
            <span>total 3</span>
          </div>
          <Progress value={66} className="h-2 mt-2" />
        </Button>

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
