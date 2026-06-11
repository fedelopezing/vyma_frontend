import { api } from "@/lib";
import type { Service } from "@/@core";

export async function getServices(searchTerm = ""): Promise<Service[]> {
  const { data } = await api.get<Service[]>(`/services?name=${searchTerm}`);
  return data;
}
