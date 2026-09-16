import type { Metadata } from "next";
import { getServiceById } from "../_actions/get-service";

export async function getServiceDetailMetadata(id: string): Promise<Metadata> {
  const service = await getServiceById(id);

  if (!service) {
    return { title: "Servicio no encontrado | Vyma Admin" };
  }

  return {
    title: `${service.name} | Catálogo de Servicios | Vyma Admin`,
    description: `Detalle operativo y comercial del servicio ${service.name}`,
  };
}

/**
 * Genera la metadata dinámica para la edición de un servicio.
 */
export async function getEditServiceMetadata(id: string): Promise<Metadata> {
  const service = await getServiceById(id);

  if (!service) {
    return { title: "Servicio no encontrado | Vyma Admin" };
  }

  return {
    title: `Editar ${service.name} | Servicios | Vyma Admin`,
    description: `Edición de los parámetros del servicio ${service.name}`,
  };
}
