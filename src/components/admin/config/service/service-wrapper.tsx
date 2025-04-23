import {Skeleton} from "@/components/ui/skeleton";
import SkeletonTable from "@/components/ui/skeleton-table";
import BtnAdd from "@/components/ui/btn-add";
import Image from "next/image";
import {Button} from "@/components/ui/button";

const StateWrapper = ({ isLoading, isError, children }: {
  isLoading: boolean;
  isError: boolean;
  error?:  Error | null;
  children: React.ReactNode;
}) => {

  if (isLoading) {
    return (
        <div className="p-4 lg:px-8">
          <div className="flex justify-between mb-6">
            <h2 className="title">Gestión de Servicios</h2>
            <Skeleton className="h-10 w-48" />
          </div>
          <div className="rounded-xl bg-muted/50 p-8">
            <SkeletonTable/>
          </div>
        </div>
    );
  }

  if (isError) {
    return (
        <div className="p-4 lg:px-8">
          <div className="flex justify-between mb-6">
            <h2 className="title">Gestión de Servicios</h2>
            <BtnAdd text="Servicio" />
          </div>
          <div className="rounded-xl bg-muted/50 p-8">
            <div className="flex items-center flex-col pb-8">
              <Image
                  src="/images/svgs/error.svg"
                  alt="data found"
                  width={350}
                  height={300}
                  priority
              />
              <h2 className="text-xl font-bold text-red-600">Error</h2>
              <p className="mb-2">Ocurrió un problema al cargar los servicios. Por favor, inténtalo de nuevo</p>
              <Button variant="destructive" onClick={() => window.location.reload()}>
                Volver a cargar
              </Button>
            </div>
          </div>
        </div>
    );
  }

  return <>{children}</>;
};

export default StateWrapper;