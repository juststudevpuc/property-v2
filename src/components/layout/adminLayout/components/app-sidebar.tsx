import * as React from "react"

import { NavMain } from "@/components/layout/adminLayout/components/nav-main"
import { NavProjects } from "@/components/layout/adminLayout/components/nav-projects"
import { NavSecondary } from "@/components/layout/adminLayout/components/nav-secondary"
import { NavUser } from "@/components/layout/adminLayout/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { TerminalSquareIcon, BotIcon, BookOpenIcon, Settings2Icon, LifeBuoyIcon, SendIcon, FrameIcon, PieChartIcon, MapIcon, TerminalIcon } from "lucide-react"

import {
  LayoutDashboard,
  Newspaper,
  Globe,
  ExternalLink,
} from "lucide-react"

const data = {
  user: {
    name: "Tep Panhasak",
    email: "admin@schneitecproperty.com",
    avatar: "",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/admin",
      icon: <LayoutDashboard />,
    },
    {
      title: "News & Dispatches",
      url: "/admin/news",
      icon: <Newspaper />,
    },
  ],
  navSecondary: [
    {
      title: "Public News Page",
      url: "/news",
      icon: <ExternalLink />,
    },
    {
      title: "View Website",
      url: "/",
      icon: <Globe />,
    },
  ],
  projects: [],
}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<a href="#" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <TerminalIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Acme Inc</span>
                <span className="truncate text-xs">Enterprise</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
