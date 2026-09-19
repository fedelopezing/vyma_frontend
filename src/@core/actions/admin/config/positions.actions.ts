import { api } from "@/lib";
import type { Position } from "@/@core";

export async function getPositions(searchTerm = ""): Promise<Position[]> {
  const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
  const { data } = await api.get<Position[]>(`/positions${query}`);
  return data;
}
