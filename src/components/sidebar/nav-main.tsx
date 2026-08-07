"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import NavCollapsible from "@/components/sidebar/nav-collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { MenuItemType } from "@/@core";

export function NavMain({ items }: { items: MenuItemType[] }) {
  const pathname = usePathname();

  return (
    <SidebarGroup className="px-4 mt-2">
      <SidebarMenu className="space-y-1">
        {items.map((item, index) => {
          const isItemActive =
            item.url !== "#" &&
            (pathname === item.url || (item.url !== "/" && pathname.startsWith(`${item.url}/`)));
          const hasActiveSubitem = item.items?.some(
            (subItem) =>
              subItem.url !== "#" &&
              (pathname === subItem.url ||
                (subItem.url !== "/" && pathname.startsWith(`${subItem.url}/`))),
          );
          const isActive = isItemActive || hasActiveSubitem;

          return item.items && item.items.length > 0 ? (
            <NavCollapsible key={index} item={{ ...item, isActive }} />
          ) : (
            <SidebarMenuItem key={index}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                isActive={isActive}
                className="flex items-center gap-4 px-4 py-5 rounded-none rounded-lg group transition-colors duration-200 ease-in-out border-l-2 data-[active=true]:bg-sidebar-accent/50 data-[active=true]:text-sidebar-primary data-[active=true]:border-sidebar-primary border-transparent hover:bg-sidebar-accent/50 hover:text-sidebar-foreground hover:border-sidebar-border/50"
              >
                <Link href={item.url}>
                  {item.icon && <item.icon className="w-5 h-5 shrink-0" />}
                  <span className="font-medium text-sm tracking-wide">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
