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
    <div className="p-6 space-y-6 max-w-7xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Personal", url: "/personal" },
          { title: fullName },
        ]}
      />

      <StaffDetailCard staffMember={staffMember} />
    </div>
  );
}
