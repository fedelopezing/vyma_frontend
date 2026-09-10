import Image from "next/image";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Bell, Search, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogoutButton } from "@/components/auth/logout-button";
import { SessionGuardian } from "@/components/auth/session-guardian";
import { auth } from "@/lib/auth";
import { SessionProvider } from "next-auth/react";
import { CompanySwitcher } from "@/components/admin/company-switcher";
import { capitalize } from "@/lib/utils";

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth();

  const activeCompany = session?.companies?.find((c) => c.uuid === session?.companyUuid);
  const rawRole = activeCompany?.role || session?.user?.role;
  const userRoleFormatted = rawRole
    ? rawRole.toLowerCase() === "superadmin"
      ? "Super Admin"
      : rawRole
          .toLowerCase()
          .replace(/_/g, " ")
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ")
    : "Usuario";

  const userName = session?.user?.name ? capitalize(session.user.name) : "Usuario";
  const userEmail = session?.user?.email;
  const userAvatar = session?.user?.avatar;

  return (
    <SessionProvider session={session}>
      <SessionGuardian />
      <SidebarProvider className="h-svh overflow-hidden">
        <AppSidebar />
        <SidebarInset className="relative bg-background overflow-hidden flex flex-col h-svh">
          {/* Subtle Background Glow from Login */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10 z-0">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500 blur-[120px] rounded-full"></div>
          </div>

          <header className="grid grid-cols-3 h-16 shrink-0 items-center border-b border-border/60 bg-background/80 backdrop-blur-md px-10 relative z-40">
            {/* Left Side: Company Switcher */}
            <div className="flex items-center justify-start">
              <CompanySwitcher
                companies={session?.companies || []}
                currentCompanyId={session?.companyUuid}
              />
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
                  <p className="text-sm font-bold leading-none text-foreground">{userName}</p>
                  <p className="text-[10px] text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                    {userRoleFormatted}
                  </p>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity hover:opacity-80 flex items-center justify-center w-9 h-9 bg-secondary/50 border border-border/50 overflow-hidden">
                      {userAvatar ? (
                        <Image
                          src={userAvatar}
                          alt={userName}
                          width={36}
                          height={36}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 mt-2 border-border/50">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{userName}</p>
                        {userEmail && (
                          <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
                        )}
                      </div>
                    </DropdownMenuLabel>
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

          <div className="relative z-10 flex-1 overflow-y-auto w-full">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </SessionProvider>
  );
};

export default AdminLayout;
