import {TableCell, TableRow} from "@/components/ui/table";
import Image from "next/image";

const TableNotFound = ({colspan, register = "registros"} : { colspan: number, register?: string }) => {
  return (
      <TableRow>
        <TableCell colSpan={colspan}>
          <div className="flex items-center flex-col pb-8">
            <Image
                src="/images/svgs/data-found.svg"
                alt="data found"
                width={350}
                height={300}
                priority
            />
            <h2 className="text-xl font-bold text-primary">
              No se encontraron registros
            </h2>
            <p>
              No se encontraron {register} en la base de datos.
            </p>
          </div>
        </TableCell>
      </TableRow>
  )
};

export default TableNotFound;