import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import { BANKS_CATALOG, type BankCatalogItem } from "@/@core";

export function useBanks() {
  return useQuery<BankCatalogItem[]>({
    queryKey: ["common", "banks"],
    queryFn: async () => {
      const { data } = await api.get<BankCatalogItem[]>("/common/banks");
      return data;
    },
    initialData: [...BANKS_CATALOG],
    staleTime: 10 * 60 * 1000, // 10 minutos (catálogo altamente estático)
  });
}
