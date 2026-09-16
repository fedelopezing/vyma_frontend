"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Custom Vyma Brand Pin Marker (Pure CSS/SVG - avoids leaflet png bundling issues)
const createVymaPin = () =>
  L.divIcon({
    className: "vyma-osm-pin-wrapper",
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.35)); cursor: grab;">
        <div style="width: 32px; height: 32px; background-color: #0d9488; border: 2.5px solid #ffffff; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 1px rgba(0,0,0,0.1);">
          <div style="width: 10px; height: 10px; background-color: #ffffff; border-radius: 50%; transform: rotate(45deg);"></div>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 34],
    popupAnchor: [0, -32],
  });

interface OsmMapProps {
  latitude?: number | string | null;
  longitude?: number | string | null;
  radiusMeters?: number | null;
  onLocationChange?: (lat: number, lon: number) => void;
  readOnly?: boolean;
  className?: string;
  zoom?: number;
}

// Controller to auto-pan / flyTo when props change
function MapCenterController({ center, zoom = 15 }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  const prevCenterRef = useRef<[number, number] | null>(null);

  useEffect(() => {
    // Invalidate size to ensure tiles render properly after container mount/animations
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (
      !prevCenterRef.current ||
      prevCenterRef.current[0] !== center[0] ||
      prevCenterRef.current[1] !== center[1]
    ) {
      prevCenterRef.current = center;
      map.flyTo(center, Math.max(map.getZoom(), zoom), {
        duration: 1.2,
      });
    }
  }, [center, zoom, map]);

  return null;
}

// Click listener on map to relocate pin
function MapClickHandler({
  onLocationChange,
  readOnly,
}: {
  onLocationChange?: (lat: number, lon: number) => void;
  readOnly?: boolean;
}) {
  useMapEvents({
    click(e) {
      if (readOnly || !onLocationChange) return;
      onLocationChange(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

const DEFAULT_LAT = -25.2867;
const DEFAULT_LON = -57.647;

export function OsmMap({
  latitude,
  longitude,
  radiusMeters = 50,
  onLocationChange,
  readOnly = false,
  className,
  zoom = 15,
}: OsmMapProps) {
  const numLat =
    latitude !== null && latitude !== undefined && latitude !== "" && !isNaN(Number(latitude))
      ? Number(latitude)
      : null;
  const numLon =
    longitude !== null && longitude !== undefined && longitude !== "" && !isNaN(Number(longitude))
      ? Number(longitude)
      : null;

  const hasCoordinates =
    numLat !== null &&
    numLon !== null &&
    !isNaN(numLat) &&
    !isNaN(numLon) &&
    numLat >= -90 &&
    numLat <= 90 &&
    numLon >= -180 &&
    numLon <= 180;

  const activeLat = hasCoordinates ? (numLat as number) : DEFAULT_LAT;
  const activeLon = hasCoordinates ? (numLon as number) : DEFAULT_LON;
  const position: [number, number] = [activeLat, activeLon];

  const pinIcon = useMemo(() => createVymaPin(), []);

  const markerRef = useRef<L.Marker | null>(null);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null && onLocationChange) {
          const latLng = marker.getLatLng();
          onLocationChange(Number(latLng.lat.toFixed(6)), Number(latLng.lng.toFixed(6)));
        }
      },
    }),
    [onLocationChange],
  );

  const handleCurrentLocation = () => {
    if ("geolocation" in navigator && onLocationChange) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onLocationChange(
            Number(pos.coords.latitude.toFixed(6)),
            Number(pos.coords.longitude.toFixed(6)),
          );
        },
        () => {},
        { enableHighAccuracy: true },
      );
    }
  };

  return (
    <div
      className={cn(
        "relative w-full h-[320px] rounded-xl overflow-hidden border border-border shadow-xs bg-muted/20",
        className,
      )}
    >
      <MapContainer
        center={position}
        zoom={hasCoordinates ? zoom : 12}
        scrollWheelZoom={false}
        className="w-full h-full z-0"
        attributionControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />

        {hasCoordinates && (
          <>
            <MapCenterController center={position} zoom={zoom} />
            <Marker
              position={position}
              icon={pinIcon}
              draggable={!readOnly}
              eventHandlers={eventHandlers}
              ref={markerRef}
            />
            {typeof radiusMeters === "number" && radiusMeters > 0 && (
              <Circle
                center={position}
                radius={radiusMeters}
                pathOptions={{
                  color: "#0d9488",
                  fillColor: "#0d9488",
                  fillOpacity: 0.15,
                  weight: 2,
                  dashArray: "4, 6",
                }}
              />
            )}
          </>
        )}

        <MapClickHandler onLocationChange={onLocationChange} readOnly={readOnly} />
      </MapContainer>

      {/* Map Overlay Controls */}
      <div className="absolute top-2 right-2 z-[400] flex flex-col gap-1">
        {!readOnly && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCurrentLocation}
            className="h-8 px-2.5 text-xs bg-background/90 backdrop-blur-xs border border-border shadow-sm hover:bg-background flex items-center gap-1.5 transition-all"
            title="Ubicar mi posición actual"
          >
            <Crosshair className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">Mi Ubicación</span>
          </Button>
        )}
      </div>

      {/* Coordinate & Instruction Badge */}
      <div className="absolute bottom-2 left-2 right-2 z-[400] flex items-center justify-between pointer-events-none">
        <div className="bg-background/90 backdrop-blur-xs px-2.5 py-1 rounded-md border border-border shadow-xs text-[11px] text-muted-foreground flex items-center gap-1.5 pointer-events-auto">
          <MapPin className="h-3 w-3 text-primary shrink-0" />
          {hasCoordinates ? (
            <span>
              Lat: <strong className="text-foreground">{activeLat.toFixed(5)}</strong>, Lon:{" "}
              <strong className="text-foreground">{activeLon.toFixed(5)}</strong>
              {!readOnly && " (Arrastra el marcador o haz clic en el mapa)"}
            </span>
          ) : (
            <span>Haz clic en el mapa o busca una dirección para situar el punto</span>
          )}
        </div>

        <div className="text-[10px] text-muted-foreground/80 bg-background/80 px-1.5 py-0.5 rounded border border-border/50">
          © OpenStreetMap
        </div>
      </div>
    </div>
  );
}

export default OsmMap;
