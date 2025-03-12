import {Button} from "@/components/ui/button";
import {ListFilter} from "lucide-react";
import InputSearch from "@/components/ui/input-search";
import {ServiceTable} from "@/components/admin/config/service-table";
import {Service} from "@/@core";

const ServicesView = () => {

  const services: Service[] = [
    {
      "id": "1",
      "name": "manmicura",
      "description": "manicura en acrilico",
      "durationMinutes": 45,
      "price": "45000.00",
      "isActive": true,
      "createdAt": "2025-02-25T18:50:10.553Z",
      "updatedAt": "2025-02-25T18:50:10.553Z"
    },
    {
      "id": "2",
      "name": "manicura",
      "description": "manicura en acrilico",
      "durationMinutes": 45,
      "price": "45000.00",
      "isActive": true,
      "createdAt": "2025-02-25T18:50:10.553Z",
      "updatedAt": "2025-02-25T18:50:10.553Z"
    }
  ];

  return (
      <div className="p-4 lg:px-8">
        <div className="flex justify-between mb-8">
          <h2 className="title">Gestión de Servicios</h2>
          <Button className="btn-primary">Agregar Servicio</Button>
        </div>

        <div className="rounded-xl bg-muted/50 p-8">
          <div className="flex mb-4">
            <InputSearch />
            <Button variant="secondary" className="ml-3">
              <ListFilter />  Filtro
            </Button>
          </div>

          <ServiceTable services={services} />
        </div>
      </div>
  );
};

export {ServicesView};