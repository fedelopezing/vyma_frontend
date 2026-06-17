import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Bell, Search, User, Building2, ChevronDown, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogoutButton } from "@/components/auth/logout-button";

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="relative bg-background overflow-hidden flex flex-col">
        {/* Subtle Background Glow from Login */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500 blur-[120px] rounded-full"></div>
        </div>

        <header className="grid grid-cols-3 h-16 shrink-0 items-center border-b border-border/60 bg-background/80 backdrop-blur-md px-10 relative z-40">
          {/* Left Side: Company Switcher */}
          <div className="flex items-center justify-start">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-2 bg-secondary/30 hover:bg-secondary/40 text-foreground rounded-xl border border-border/30 hover:border-border/50 transition-all text-sm font-medium outline-none focus-visible:ring-1 focus-visible:ring-primary/50 cursor-pointer h-10">
                  <Building2 className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate max-w-[120px] font-semibold text-xs tracking-wide">
                    Vyma S.A.
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-56 mt-2 border-border/50 bg-background/95 backdrop-blur-md"
              >
                <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">
                  Cambiar Empresa
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem className="cursor-pointer flex items-center justify-between font-medium focus:bg-primary/10 focus:text-primary">
                  <span>Vyma S.A.</span>
                  <span className="w-2 h-2 bg-primary rounded-full"></span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer text-muted-foreground hover:text-foreground focus:bg-secondary/40 focus:text-foreground">
                  Empresa Constructora
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer text-muted-foreground hover:text-foreground focus:bg-secondary/40 focus:text-foreground">
                  Limpieza Express
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem className="cursor-pointer flex items-center gap-2 text-primary focus:text-primary focus:bg-primary/10">
                  <Plus className="w-4 h-4" />
                  <span>Nueva Empresa</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Center: Search (Small) */}
          <div className="flex items-center justify-center">
            <div className="relative w-full max-w-[180px] group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-3.5 h-3.5 group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Buscar..."
                className="w-full bg-secondary/30 border border-transparent text-foreground text-xs rounded-xl py-1.5 pl-8 pr-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50 transition-all placeholder:text-muted-foreground/50 h-8"
              />
            </div>
          </div>

          {/* Right Side: Actions and Profile */}
          <div className="flex items-center justify-end gap-6">
            <button className="relative text-muted-foreground hover:text-foreground transition-colors cursor-pointer active:opacity-80">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-primary rounded-full"></span>
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-border/50">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-none text-foreground">Admin User</p>
                <p className="text-[10px] text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                  Super Admin
                </p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity hover:opacity-80 flex items-center justify-center w-9 h-9 bg-secondary/50 border border-border/50">
                    <User className="w-5 h-5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 mt-2 border-border/50">
                  <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/50" />
                  <DropdownMenuItem className="cursor-pointer">Perfil</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">Ajustes</DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border/50" />
                  <LogoutButton />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="relative z-10 flex-1 overflow-y-auto w-full min-h-screen">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default RootLayout;
