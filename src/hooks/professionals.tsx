import { useQuery } from "@tanstack/react-query";
import { getProfessionals, Professional } from "@/@core";

const useProfessionals = (searchTerm: string) => {
  return useQuery<Professional[]>({
    queryKey: ["professionals", searchTerm],
    queryFn: () => getProfessionals(searchTerm),
    retry: 1,
    staleTime: 5000,
  });
};

export { useProfessionals };
