"use client";

import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronRight } from "lucide-react";
import { MenuItemType } from "@/@core";
import { usePathname } from "next/navigation";
import Link from "next/link";

type SubItem = NonNullable<MenuItemType["items"]>[number];

/**
 * Determina si un subítem de navegación debe considerarse activo.
 * - Coincidencia exacta con la ruta actual.
 * - Coincidencia por prefijo (subrutas), cediendo prioridad si existe un subítem
 *   hermano con una ruta más específica que también coincide con la URL.
 */
function isSubItemActive(
  subItem: SubItem,
  pathname: string,
  siblings?: SubItem[],
): boolean {
  if (subItem.url === "#") return false;
  if (pathname === subItem.url) return true;

  const isPrefixMatch = subItem.url !== "/" && pathname.startsWith(`${subItem.url}/`);
  if (!isPrefixMatch) return false;

  const hasMoreSpecificSiblingMatch = siblings?.some(
    (sibling) =>
      sibling !== subItem &&
      sibling.url !== "#" &&
      sibling.url.length > subItem.url.length &&
      (pathname === sibling.url || pathname.startsWith(`${sibling.url}/`)),
  );

  return !hasMoreSpecificSiblingMatch;
}

const NavCollapsible = ({ item }: { item: MenuItemType }) => {
  const pathname = usePathname();

  return (
    <Collapsible key={item.title} asChild defaultOpen={item.isActive} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={item.title}
            isActive={item.isActive}
            className="flex items-center gap-4 px-4 py-5 rounded-none rounded-lg group transition-colors duration-200 ease-in-out border-l-2 data-[active=true]:bg-sidebar-accent/50 data-[active=true]:text-sidebar-primary data-[active=true]:border-sidebar-primary border-transparent hover:bg-sidebar-accent/50 hover:text-sidebar-foreground hover:border-sidebar-border/50"
          >
            {item.icon && <item.icon className="w-5 h-5 shrink-0" />}
            <span className="font-medium text-sm tracking-wide">{item.title}</span>
            <ChevronRight className="ml-auto w-4 h-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="ml-6 border-l-transparent pl-4 space-y-1">
            {item.items?.map((subItem) => {
              const isSubActive = isSubItemActive(subItem, pathname, item.items);
              return (
                <SidebarMenuSubItem key={subItem.title}>
                  <SidebarMenuSubButton
                    asChild
                    isActive={isSubActive}
                    className="hover:bg-transparent hover:text-primary transition-colors text-sidebar-foreground/70 py-2 h-auto text-xs font-medium data-[active=true]:bg-transparent data-[active=true]:text-primary data-[active=true]:font-semibold"
                  >
                    <Link href={subItem.url}>
                      <span>{subItem.title}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              );
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
};

export default NavCollapsible;

