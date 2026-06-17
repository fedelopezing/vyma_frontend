"use client";

import * as React from "react";
import Image from "next/image";
import { LayoutDashboard, Users, CreditCard, CalendarDays, BarChart, Settings } from "lucide-react";

import { Sidebar, SidebarContent, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { NavMain } from "@/components/sidebar/nav-main";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/admin/calendario",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Personnel",
      url: "#",
      icon: Users,
      items: [
        { title: "Lista de Personal", url: "/admin/configuraciones/profesionales" },
        { title: "Turnos y Horarios", url: "#" },
        { title: "Liquidaciones", url: "#" },
      ],
    },
    {
      title: "Billing",
      url: "#",
      icon: CreditCard,
    },
    {
      title: "Bookings",
      url: "#",
      icon: CalendarDays,
    },
    {
      title: "Reports",
      url: "#",
      icon: BarChart,
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar
      collapsible="none"
      {...props}
      className="border-r border-border/60 !bg-background/80 backdrop-blur-md min-h-svh h-svh"
    >
      <SidebarHeader className="pt-8 px-8">
        <div className="flex flex-col gap-1 justify-start">
          <div className="flex items-center justify-start h-8">
            <Image
              src="/images/svgs/logo-alt.svg"
              alt="Vyma Logo"
              width={110}
              height={32}
              className="h-8 w-auto object-contain"
              priority
            />
          </div>
          <p className="text-[10px] font-mono text-muted-foreground/50 tracking-[0.2em] uppercase pl-0.5 select-none">
            Management Suite
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
