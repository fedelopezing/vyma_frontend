import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Bell, Search } from "lucide-react";
import { SessionGuardian } from "@/components/auth/session-guardian";
import { auth } from "@/lib/auth";
import { SessionProvider } from "next-auth/react";
import { CompanySwitcher } from "@/components/admin/company-switcher";
import { UserNav } from "@/components/admin/user-nav";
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

              <UserNav
                userName={userName}
                userRole={userRoleFormatted}
                userEmail={userEmail}
                userAvatar={userAvatar}
              />
            </div>
          </header>

          <div className="relative z-10 flex-1 overflow-y-auto w-full">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </SessionProvider>
  );
};

export default AdminLayout;
