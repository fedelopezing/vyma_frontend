'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api, getAuthHeaders } from '@/lib';

export async function deleteRepresentative(clientId: string, id: string) {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${clientId}/representatives/${id}`, { headers });
    revalidatePath(`/clientes/${clientId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'Error al eliminar el representante' };
  }
}
