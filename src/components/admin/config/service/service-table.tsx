import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Service} from "@/@core";
import TableNotFound from "@/components/table/table-not-found";
import {formatCurrency} from "@/lib";
import {Badge} from "@/components/ui/badge";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Pencil, Trash2} from "lucide-react";
import {Button} from "@/components/ui/button";

const ServiceTable = ({services}: { services: Service[] }) => {
  return (
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary">
            <TableHead>Nombre</TableHead>
            <TableHead>Descripcion</TableHead>
            <TableHead>Duracion (minutos)</TableHead>
            <TableHead>Precio</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-center">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length === 0 ? (
            <TableNotFound colspan={6} register="servicios" />
          ) : (
            services.map((service: Service) => (
              <TableRow key={service.id}>
                <TableCell className="font-medium capitalize flex gap-3 items-center">
                  <Avatar>
                    <AvatarImage src={service.name} alt="@shadcn" />
                    <AvatarFallback>{service.name.split("")[0]}</AvatarFallback>
                  </Avatar>
                  {service.name}
                </TableCell>
                <TableCell className="capitalize-first-letter">{service.description}</TableCell>
                <TableCell>{service.durationMinutes} min.</TableCell>
                <TableCell>{formatCurrency(parseInt(service.price))}</TableCell>
                <TableCell>
                  <Badge className={service.isActive ? "badge-success" : "badge-danger"}>
                    {service.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Button variant="ghost"><Pencil /> Editar</Button>
                  <Button variant="ghost" className="text-red-500 px-0">
                    <Trash2 /> Eliminar
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
  );
};

export {ServiceTable};