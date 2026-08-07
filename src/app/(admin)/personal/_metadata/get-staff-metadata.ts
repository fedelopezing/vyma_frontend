import type { Metadata } from "next";
import { getStaffMemberById } from "../_actions/get-staff-member";

/**
 * Genera la metadata dinámica para la vista de detalle de un colaborador.
 */
export async function getStaffDetailMetadata(id: string): Promise<Metadata> {
  const staffMember = await getStaffMemberById(id);

  if (!staffMember) {
    return { title: "Colaborador | Personal | Vyma Admin" };
  }

  return {
    title: `${staffMember.firstName} ${staffMember.lastName} | Personal | Vyma Admin`,
  };
}
