import {AppSidebar} from "@/components/sidebar/app-sidebar";
import {Separator} from "@/components/ui/separator";
import {SidebarInset, SidebarProvider, SidebarTrigger} from "@/components/ui/sidebar";
import HeaderBreadcrumb from "@/components/sidebar/header-breadcrumb";
import {ThemeToggle} from "@/components/sidebar/button-theme";
import { Icon } from '@iconify/react';


const RootLayout = ({children}: { children: React.ReactNode }) => {

  return (
      <SidebarProvider>
        <AppSidebar/>
        <SidebarInset>
          <header className="flex justify-between h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1"/>
              <Separator orientation="vertical" className="mr-2 h-4"/>
              <HeaderBreadcrumb />
            </div>

            <div className="px-10 flex items-center gap-3">
              <Icon icon="solar:bell-bing-bold-duotone" width={24} />
              <ThemeToggle />
            </div>
          </header>

          {children}
        </SidebarInset>
      </SidebarProvider>
  );
}

export default RootLayout;