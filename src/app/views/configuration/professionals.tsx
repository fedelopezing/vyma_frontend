import {Button} from "@/components/ui/button";
import {DataTable} from "@/components/ui/datatable";
import {columns, Payment} from "@/@core/config/payments/columns";


const ProfessionalsView = () => {
  const data: Payment[] = [
    {
      id: 1,
      amount: 100,
      status: "pending",
      email: "m@example.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    },
    {
      id: 2,
      amount: 200,
      status: "success",
      email: "f@test.com",
    }
  ];

  return (
      <div className="p-4 lg:px-8">
        <div className="flex justify-between mb-8">
          <h2 className="title">Gestión de Profesionales</h2>
          <Button className="btn-primary">Agregar Profesional</Button>
        </div>

        <div className="rounded-xl bg-muted/50 p-8">
          <DataTable columns={columns} data={data} />
        </div>
      </div>
  );
};

export {ProfessionalsView};