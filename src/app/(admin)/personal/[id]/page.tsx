import { notFound } from "next/navigation";
import { StaffDetailCard } from "../_components/StaffDetailCard";
import { getStaffMemberById } from "../_actions/get-staff-member";
import { getStaffDetailMetadata } from "../_metadata/get-staff-metadata";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getStaffDetailMetadata(id);
}

export default async function StaffMemberPage({ params }: PageProps) {
  const { id } = await params;
  const staffMember = await getStaffMemberById(id);

  if (!staffMember) {
    notFound();
  }

  const fullName = `${staffMember.firstName} ${staffMember.lastName}`;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Personal", url: "/personal" },
          { title: "Gestión de Personal", url: "/personal" },
          { title: fullName },
        ]}
      />

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Legajo del Colaborador
        </h1>
        <p className="text-xs text-muted-foreground">
          Expediente digital, parámetros laborales y documentos de {fullName}
        </p>
      </div>

      <StaffDetailCard staffMember={staffMember} />
    </div>
  );
}
