import { useQuery } from "@tanstack/react-query";
import { getServices, Service } from "@/@core";

const useServices = (searchTerm: string) => {
  return useQuery<Service[]>({
    queryKey: ["services", searchTerm],
    queryFn: () => getServices(searchTerm),
    retry: 1,
    staleTime: 5000,
  });
};

export { useServices };
