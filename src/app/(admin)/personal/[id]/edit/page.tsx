import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffForm } from "../../_components/StaffForm";
import { getStaffMemberById } from "../../_actions/get-staff-member";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

import { getAllEstablishments } from "../../../clientes/_actions/get-all-establishments";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Editar Colaborador | Personal | Vyma Admin",
};

export default async function EditStaffPage({ params }: PageProps) {
  const { id } = await params;
  const [staffMember, allEstablishments] = await Promise.all([
    getStaffMemberById(id),
    getAllEstablishments(),
  ]);

  if (!staffMember) {
    notFound();
  }

  const fullName = `${staffMember.firstName} ${staffMember.lastName}`;

  // Detectar si el colaborador tiene una sede asignada
  let initialEstablishmentId: string | undefined = undefined;
  if (allEstablishments && allEstablishments.length > 0) {
    const numId = Number(id);
    for (const est of allEstablishments) {
      const assignments = (est as unknown as { staffAssignments?: unknown[] }).staffAssignments;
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
        initialEstablishmentId = est.id;
        break;
      }
    }
  }

  // Convert API data to form default values
  const defaultValues = {
    ...staffMember,
    position:
      typeof staffMember.position === "object" && staffMember.position !== null
        ? staffMember.position.name
        : staffMember.position || "",
    positionId:
      staffMember.positionId ??
      (typeof staffMember.position === "object" && staffMember.position !== null
        ? staffMember.position.id
        : undefined),
    birthDate: staffMember.birthDate ? String(staffMember.birthDate).split("T")[0] : undefined,
    hireDate: staffMember.hireDate ? String(staffMember.hireDate).split("T")[0] : "",
    terminationDate: staffMember.terminationDate
      ? String(staffMember.terminationDate).split("T")[0]
      : undefined,
    hourlyRate: staffMember.hourlyRate ?? undefined,
    address: staffMember.address ?? undefined,
    assignedEstablishmentId: initialEstablishmentId,
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Personal", url: "/personal" },
          { title: fullName, url: `/personal/${id}` },
          { title: "Editar Legajo" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Editar Colaborador</h1>
        <p className="text-muted-foreground mt-2">
          Actualiza los datos personales, condiciones laborales o esquema salarial del colaborador.
        </p>
      </div>

      <StaffForm staffId={staffMember.id} defaultValues={defaultValues} />
    </div>
  );
}
