"use client";

import * as React from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";

import { Sidebar, SidebarContent, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { NavMain } from "@/components/sidebar/nav-main";
import { buildNavItems } from "@/@core/config/modules-registry";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();

  const navItems = React.useMemo(() => {
    const activeCompany = session?.companies?.find((c) => c.uuid === session?.companyUuid);
    const activeModules =
      activeCompany?.activeModules || session?.user?.company?.activeModules || [];
    const isSuperAdmin =
      session?.user?.role?.toLowerCase() === "superadmin" || !!session?.user?.isSuperAdmin;

    return buildNavItems(activeModules, isSuperAdmin);
  }, [session]);

  return (
    <Sidebar
      collapsible="none"
      {...props}
      className="border-r border-sidebar-border bg-sidebar/95 backdrop-blur-md h-full"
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
          <p className="text-[10px] font-mono text-sidebar-foreground/50 tracking-[0.2em] uppercase pl-0.5 select-none">
            Management Suite
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
