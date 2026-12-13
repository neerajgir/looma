import AppHeader from "@/components/custom/dashboard/AppHeader";
import { AppSideBar } from "@/components/custom/dashboard/AppSideBar";
import {
  SidebarProvider,
} from "@/components/ui/sidebar";
import React from "react";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <AppSideBar />
      <div className="flex flex-1 flex-col">
        <AppHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
