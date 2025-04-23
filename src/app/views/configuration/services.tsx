import {Button} from "@/components/ui/button";
import {ListFilter} from "lucide-react";
import {ServiceTable} from "@/components/admin/config/service/service-table";
import {useServices} from "@/hooks/service";
import InputSearch from "@/components/ui/input-search";
import StateWrapper from "@/components/admin/config/service/service-wrapper";
import BtnAdd from "@/components/ui/btn-add";
import {useState} from "react";


const ServicesView = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading, isError } = useServices(searchTerm);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  return (
      <StateWrapper isLoading={isLoading} isError={isError}>
        <div className="p-4 lg:px-8">
          <div className="flex justify-between mb-6">
            <h2 className="title">Gestión de Servicios</h2>
            <BtnAdd text="Servicio" />
          </div>
          <div className="rounded-xl bg-muted/50 p-8">
            <div className="flex mb-4">
              <InputSearch onSearch={handleSearch} value={searchTerm} />
              <Button variant="secondary" className="ml-3">
                <ListFilter/> Filtro
              </Button>
            </div>
            <ServiceTable services={data ?? []} />
          </div>
        </div>
      </StateWrapper>
  );
};

export {ServicesView};