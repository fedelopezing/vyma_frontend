'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api, getAuthHeaders } from '@/lib';
import { ClientContractSchema } from '../_types';
import type { ClientContractFormData } from '../_types';

export async function updateContract(
  clientId: string,
  establishmentId: string,
  id: string,
  data: ClientContractFormData,
) {
  const headers = await getAuthHeaders();

  const validated = ClientContractSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(
      `/clients/${clientId}/establishments/${establishmentId}/contracts/${id}`,
      validated.data,
      { headers },
    );
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'Error al actualizar el contrato' };
  }
}
