'use client';
import {useEffect} from "react";
import {useBreadcrumb} from "@/contexts/breadcrumb-context";
import {ServicesView} from "@/app/views/configuration/services";

const ProfessionalsPage = () => {
  const {setItems} = useBreadcrumb();

  useEffect(() => {
    setItems([
      { title: "Configuraciones" },
      { title: "Servicios", url: "/admin/configuraciones/servicios" },
    ]);
  }, [setItems]);

  return (
      <ServicesView/>
  );
}

export default ProfessionalsPage;
