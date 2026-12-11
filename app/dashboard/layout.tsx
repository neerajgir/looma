import AppHeader from '@/components/custom/dashboard/AppHeader';
import { AppSideBar } from '@/components/custom/dashboard/AppSideBar';
import { Sidebar, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import React from 'react'

const DashboardLayout = ({children}: {children: React.ReactNode}) => {
  return (
    <SidebarProvider>
        <AppSideBar/>
        <div className="flex flex-1 flex-col">
            <AppHeader/>
        <div className="p-4">
          {children}
        </div>
        </div>
    </SidebarProvider>
  )
}

export default DashboardLayout 