import * as React from "react"
import { useNavigate, Link } from "react-router-dom"
import {
  Building2,
  ShieldCheck,
  Newspaper,
  Globe,
  LogOut,
  SlidersHorizontal,
  Briefcase,
  MessageSquareQuote,
} from "lucide-react"


import { NavMain } from "@/components/layout/adminLayout/components/nav-main"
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
import { getAdminUser, adminLogout, adminLogoutApi } from "@/lib/api"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const navigate = useNavigate()
  const currentUser = getAdminUser()

  const user = {
    name: currentUser?.name || "Editorial Administrator",
    email: currentUser?.email || "admin@schneitecproperty.com",
    avatar: "",
  }

  const handleSignOut = async () => {
    try {
      await adminLogoutApi()
    } catch {
      adminLogout()
    }
    navigate("/admin/login")
  }

  const navMain = [
    {
      title: "Projects & Residences",
      url: "/admin/projects",
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      title: "Services & Stewardship",
      url: "/admin/services",
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      title: "News & Dispatches",
      url: "/admin/news",
      icon: <Newspaper className="w-4 h-4" />,
    },
    {
      title: "Career Management",
      url: "/admin/career",
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      title: "Feedback Management",
      url: "/admin/feedback",
      icon: <MessageSquareQuote className="w-4 h-4" />,
    },
    {
      title: "Setting",
      url: "/admin/settings",
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
    
  ]

  const navSecondary = [
    {
      title: "View Live Site",
      url: "/",
      icon: <Globe className="w-4 h-4" />,
    },
  ]

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/admin/projects" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-none bg-[#18392f] text-[#c4a35a]">
                <Building2 className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-xs leading-tight">
                <span className="truncate font-serif tracking-wider font-medium text-stone-900">
                  Schneitec Property
                </span>
                <span className="truncate text-[10px] uppercase tracking-widest text-[#c4a35a] font-light">
                  Editorial CMS
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
