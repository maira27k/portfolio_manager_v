"use client"

import * as React from "react"
import { BarChart3, DollarSign, FileText, Home, PieChart, Settings, TrendingUp } from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "#",
      icon: Home,
      isActive: true,
    },
    {
      title: "Portfolio",
      url: "#portfolio",
      icon: PieChart,
    },
    {
      title: "Transactions",
      url: "#transactions",
      icon: DollarSign,
    },
    {
      title: "Performance",
      url: "#performance",
      icon: TrendingUp,
    },
    {
      title: "Benchmark",
      url: "#benchmark",
      icon: BarChart3,
    },
    {
      title: "Tax Records",
      url: "#tax",
      icon: FileText,
    },
    {
      title: "Settings",
      url: "#settings",
      icon: Settings,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <PieChart className="h-6 w-6" />
          <span className="font-semibold">VM2.0</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {data.navMain.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: item.url }))}>
                      <item.icon />
                      <span>{item.title}</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-4 text-sm text-muted-foreground">
          © 2024 VM2.0
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
