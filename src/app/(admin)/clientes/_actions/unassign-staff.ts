'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api, getAuthHeaders } from '@/lib';

export async function unassignStaff(
  clientId: string,
  establishmentId: string,
  staffId: string,
) {
  const headers = await getAuthHeaders();
  try {
    await api.delete(
      `/clients/${clientId}/establishments/${establishmentId}/staff/${staffId}`,
      { headers },
    );
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'Error al remover el colaborador' };
  }
}
