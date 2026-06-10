"use client";
import { useEffect } from "react";
import { DashboardView } from "@/app/views/admin/dashboard";
import { useBreadcrumb } from "@/contexts/breadcrumb-context";

const DashboardPage = () => {
  const { setItems } = useBreadcrumb();

  useEffect(() => {
    setItems([
      { title: "Dashboard", url: "/dashboard" },
      { title: "Estadísticas", url: "/dashboard/estadisticas" },
    ]);
  }, [setItems]);

  return <DashboardView />;
};

export default DashboardPage;
