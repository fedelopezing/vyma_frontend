import { notFound } from "next/navigation";
import { StaffDetailCard } from "../_components/StaffDetailCard";
import { getStaffMemberById } from "../_actions/get-staff-member";
import { getStaffDetailMetadata } from "../_metadata/get-staff-metadata";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getAllEstablishments } from "../../clientes/_actions/get-all-establishments";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getStaffDetailMetadata(id);
}

export default async function StaffMemberPage({ params }: PageProps) {
  const { id } = await params;
  const [staffMember, allEstablishments] = await Promise.all([
    getStaffMemberById(id),
    getAllEstablishments(),
  ]);

  if (!staffMember) {
    notFound();
  }

  // Detectar si el colaborador tiene una sede o sucursal asignada
  const numId = Number(id);
  let assignedEstablishment: { id: string; name: string; clientId: string } | null = null;
  if (allEstablishments && allEstablishments.length > 0) {
    for (const est of allEstablishments) {
      const assignments = (
        est as unknown as {
          staffAssignments?: Array<{ staffMemberId?: number; id?: number }>;
        }
      ).staffAssignments;
      const isAssigned =
        Array.isArray(assignments) &&
        assignments.some((a: unknown) => {
          if (typeof a === "object" && a !== null) {
            const assignObj = a as { staffMemberId?: number | string; id?: number | string };
            return Number(assignObj.staffMemberId) === numId || Number(assignObj.id) === numId;
          }
          return Number(a) === numId;
        });
      if (isAssigned) {
        assignedEstablishment = {
          id: est.id,
          name: est.name,
          clientId: est.clientId,
        };
        break;
      }
    }
  }

  const fullName = `${staffMember.firstName} ${staffMember.lastName}`;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto pb-12">
      <BreadcrumbSetter items={[{ title: "Personal", url: "/personal" }, { title: fullName }]} />

      <StaffDetailCard staffMember={staffMember} assignedEstablishment={assignedEstablishment} />
    </div>
  );
}
