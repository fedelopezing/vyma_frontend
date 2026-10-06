import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";

interface ModuleDisabledStateProps {
  moduleName?: string;
}

export const ModuleDisabledState: React.FC<ModuleDisabledStateProps> = ({
  moduleName = "Nómina y Configuración Patronal",
}) => {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      <Card className="max-w-md w-full border border-border/80 shadow-md text-center p-6">
        <CardHeader className="flex flex-col items-center pb-2">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3">
            <Lock className="w-7 h-7" />
          </div>
          <CardTitle className="text-xl font-bold">Módulo no habilitado</CardTitle>
          <CardDescription className="text-sm text-muted-foreground mt-1.5">
            Su empresa no tiene activo el módulo de{" "}
            <strong className="text-foreground">{moduleName}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Para gestionar la ficha fiscal, registros patronales IPS/MTESS y vigencias salariales,
            solicite la activación de este módulo a su asesor comercial o al administrador del
            sistema.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-border/40">
            <Button variant="outline" asChild className="w-full sm:w-auto gap-2">
              <Link href="/dashboard">
                <ArrowLeft className="w-4 h-4" />
                <span>Ir al Dashboard</span>
              </Link>
            </Button>
            <Button asChild className="w-full sm:w-auto gap-2">
              <a href="mailto:soporte@vyma.com?subject=Solicitud%20de%20activaci%C3%B3n%20de%20m%C3%B3dulo%20N%C3%B3mina">
                <Mail className="w-4 h-4" />
                <span>Contactar Soporte</span>
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
