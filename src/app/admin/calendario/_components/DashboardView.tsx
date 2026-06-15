import { PageHeader } from "@/components/ui/page-header";

export function DashboardView() {
  return (
    <div className="p-4 lg:px-8 py-6">
      <PageHeader
        title="Dashboard de Estadísticas"
        subtitle="Analiza el rendimiento, turnos completados y la eficiencia operativa en tiempo real."
        breadcrumbs={[
          { title: "Dashboard", url: "/admin/calendario" },
          { title: "Estadísticas" },
        ]}
      />
      
      <div className="flex flex-1 flex-col gap-4">
        <div className="grid auto-rows-min gap-4 md:grid-cols-3">
          <div className="aspect-video rounded-xl bg-muted/50" />
          <div className="aspect-video rounded-xl bg-muted/50" />
          <div className="aspect-video rounded-xl bg-muted/50" />
        </div>
        <div className="min-h-[50vh] flex-1 rounded-xl bg-muted/50" />
      </div>
    </div>
  );
}
