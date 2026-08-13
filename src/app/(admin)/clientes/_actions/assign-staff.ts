'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api, getAuthHeaders } from '@/lib';
import { StaffAssignmentSchema } from '../_types';
import type { StaffAssignmentFormData } from '../_types';

export async function assignStaff(
  clientId: string,
  establishmentId: string,
  data: StaffAssignmentFormData,
) {
  const headers = await getAuthHeaders();

  const validated = StaffAssignmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post(
      `/clients/${clientId}/establishments/${establishmentId}/staff`,
      validated.data,
      { headers },
    );
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'Error al asignar el colaborador' };
  }
}
