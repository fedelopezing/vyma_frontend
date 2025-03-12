import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Service} from "@/@core";

const ServiceTable = ({services}: { services: Service[]}) => {
  console.log(services)

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {/*<TableHead className="w-[100px]">Invoice</TableHead>*/}
          <TableHead>Nombre</TableHead>
          <TableHead>Descripcion</TableHead>
          <TableHead>Duracion</TableHead>
          <TableHead>Precio</TableHead>
          <TableHead>Estado</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {services.map((service) => (
          <TableRow key={service.id}>
            <TableCell className="font-medium">{service.name}</TableCell>
            <TableCell>{service.description}</TableCell>
            <TableCell>{service.durationMinutes}</TableCell>
            <TableCell>{service.price}</TableCell>
            <TableCell>{service.isActive ? "Activo" : "Inactivo"}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export {ServiceTable};