'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api, getAuthHeaders } from '@/lib';
import { RepresentativeSchema } from '../_types';
import type { RepresentativeFormData } from '../_types';

export async function updateRepresentative(
  clientId: string,
  id: string,
  data: RepresentativeFormData,
) {
  const headers = await getAuthHeaders();

  const validated = RepresentativeSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/clients/${clientId}/representatives/${id}`, validated.data, { headers });
    revalidatePath(`/clientes/${clientId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'Error al actualizar el representante' };
  }
}
