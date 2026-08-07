import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffForm } from "../../_components/StaffForm";
import { getStaffMemberById } from "../../_actions/get-staff-member";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Editar Colaborador | Personal | Vyma Admin",
};

export default async function EditStaffPage({ params }: PageProps) {
  const { id } = await params;
  const staffMember = await getStaffMemberById(id);

  if (!staffMember) {
    notFound();
  }

  const fullName = `${staffMember.firstName} ${staffMember.lastName}`;

  // Convert API data to form default values
  const defaultValues = {
    ...staffMember,
    birthDate: staffMember.birthDate
      ? new Date(staffMember.birthDate).toISOString().split("T")[0]
      : undefined,
    hireDate: new Date(staffMember.hireDate).toISOString().split("T")[0],
    terminationDate: staffMember.terminationDate
      ? new Date(staffMember.terminationDate).toISOString().split("T")[0]
      : undefined,
    hourlyRate: staffMember.hourlyRate ?? undefined,
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Personal", url: "/personal" },
          { title: "Gestión de Personal", url: "/personal" },
          { title: `Editar Legajo (${fullName})` },
        ]}
      />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Editar Colaborador</h1>
      </div>

      <div className="bg-card border rounded-lg p-6">
        <StaffForm staffId={staffMember.id} defaultValues={defaultValues} />
      </div>
    </div>
  );
}
