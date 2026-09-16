"use client";

import dynamic from "next/dynamic";
import { Loader2, MapPin, Navigation } from "lucide-react";
import type { AddressDto } from "@/@core";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const OsmMap = dynamic(() => import("@/components/ui/osm-map/OsmMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[260px] rounded-xl border border-border/60 bg-muted/20 flex flex-col items-center justify-center gap-2 text-muted-foreground animate-pulse">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <span className="text-xs font-medium">Cargando mapa interactivo...</span>
    </div>
  ),
});

interface EstablishmentMapPreviewProps {
  address?: AddressDto | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  geofenceRadiusMeters?: number | null;
  className?: string;
  heightClass?: string;
}

export function EstablishmentMapPreview({
  address,
  latitude,
  longitude,
  geofenceRadiusMeters,
  className,
  heightClass = "h-[300px]",
}: EstablishmentMapPreviewProps) {
  const rawLat = address?.latitude ?? latitude;
  const rawLon = address?.longitude ?? longitude;

  const numLat =
    rawLat !== null && rawLat !== undefined && rawLat !== "" && !isNaN(Number(rawLat))
      ? Number(rawLat)
      : null;
  const numLon =
    rawLon !== null && rawLon !== undefined && rawLon !== "" && !isNaN(Number(rawLon))
      ? Number(rawLon)
      : null;

  const hasValidCoords =
    numLat !== null &&
    numLon !== null &&
    numLat >= -90 &&
    numLat <= 90 &&
    numLon >= -180 &&
    numLon <= 180;

  const radius = geofenceRadiusMeters ?? 50;

  if (!hasValidCoords || numLat === null || numLon === null) {
    return (
      <div
        className={cn(
          "w-full rounded-xl border border-dashed border-border/70 bg-card flex flex-col items-center justify-center text-center p-6 text-muted-foreground",
          heightClass,
          className,
        )}
      >
        <div className="h-12 w-12 rounded-2xl bg-muted/60 flex items-center justify-center mb-3 text-muted-foreground/60">
          <MapPin className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-foreground">Sin coordenadas geográficas</p>
        <p className="text-xs text-muted-foreground max-w-xs mt-1">
          Esta sede aún no tiene fijada una posición exacta en el mapa. Edita el establecimiento
          para ubicarlo.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="flex items-center justify-between text-xs px-0.5">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Navigation className="h-3.5 w-3.5 text-primary" />
          <span className="font-semibold text-xs text-foreground uppercase tracking-wider">
            Ubicación Geográfica y Geocerca
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs bg-primary/10 text-primary border-primary/20 font-semibold px-2.5 py-0.5"
          >
            Radio: {radius} m
          </Badge>
          <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline-block">
            {numLat.toFixed(5)}, {numLon.toFixed(5)}
          </span>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-border/60 shadow-xs">
        <OsmMap
          latitude={numLat}
          longitude={numLon}
          radiusMeters={radius}
          readOnly={true}
          className={cn("w-full", heightClass)}
        />
      </div>
    </div>
  );
}
