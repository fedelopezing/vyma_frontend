'use client';
import {useEffect} from "react";
import {useBreadcrumb} from "@/contexts/breadcrumb-context";
import {ProfessionalsView} from "@/app/views/configuration/professionals";

const ProfessionalsPage = () => {
  const {setItems} = useBreadcrumb();

  useEffect(() => {
    setItems([
      { title: "Configuraciones" },
      { title: "Profesionales", url: "/admin/configuraciones/profesionales" },
    ]);
  }, [setItems]);

  return (
      <ProfessionalsView/>
  );
}

export default ProfessionalsPage;
