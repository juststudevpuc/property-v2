import { Outlet } from "react-router-dom"
import { AppSidebar } from "@/components/layout/adminLayout/components/app-sidebar"
import { SiteHeader } from "@/components/layout/adminLayout/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default function AdminLayout() {
  return (
    <div className="[--header-height:calc(--spacing(14))] min-h-screen bg-[#faf8f6] text-stone-900">
      <SidebarProvider className="flex flex-col">
        <SiteHeader />
        <div className="flex flex-1">
          <AppSidebar />
          <SidebarInset className="bg-[#faf8f6]">
            <main className="flex flex-1 flex-col gap-6 p-6 md:p-8">
              <Outlet />
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}