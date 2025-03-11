"use client"

import NavCollapsible from "@/components/sidebar/nav-collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from "@/components/ui/sidebar"
import {MenuItemType} from "@/@core";

export function NavMain({items}: { items: MenuItemType[] }) {
  return (
      <SidebarGroup>
        <SidebarGroupLabel>Negocio</SidebarGroupLabel>
        <SidebarMenu>
          {items.map((item, index) => (
              item.items && item.items.length > 0 ? (
                  <NavCollapsible key={index} item={item}/>
              ) : (
                  <SidebarMenuItem key={index}>
                    <a href={item.url}>
                      <SidebarMenuButton tooltip={item.title}>
                        {item.icon && <item.icon/>}
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </a>
                  </SidebarMenuItem>
              )
          ))}
        </SidebarMenu>
      </SidebarGroup>
  )
}
