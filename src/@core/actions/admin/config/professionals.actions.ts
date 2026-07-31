import { api } from "@/lib";
import type { Professional } from "@/@core";

export async function getProfessionals(searchTerm = ""): Promise<Professional[]> {
  const { data } = await api.get<Professional[]>(`/professionals?name=${searchTerm}`);
  return data;
}
