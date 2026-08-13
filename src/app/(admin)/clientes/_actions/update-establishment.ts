'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api, getAuthHeaders } from '@/lib';
import { EstablishmentSchema } from '../_types';
import type { EstablishmentFormData } from '../_types';

export async function updateEstablishment(
  clientId: string,
  id: string,
  data: EstablishmentFormData,
) {
  const headers = await getAuthHeaders();

  const validated = EstablishmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/clients/${clientId}/establishments/${id}`, validated.data, { headers });
    revalidatePath(`/clientes/${clientId}`);
    revalidatePath(`/clientes/${clientId}/establecimientos/${id}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'Error al actualizar el establecimiento' };
  }
}
