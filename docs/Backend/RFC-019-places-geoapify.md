# RFC-019 — Integración de Geoapify para Autocompletado de Lugares y Direcciones (`PlacesModule`)

- **Estado:** Propuesto
- **Autor:** Principal Software Architect
- **Fecha:** 2026-09-08
- **Módulo:** `PlacesModule`
- **Reemplaza/Actualiza:** [RFC-015 — Places OSM Nominatim](file:///c:/Users/fedel/NestJs/vyma_backend/docs/RFCs/RFC-015-places-osm.md)

---

## 1. Resumen Ejecutivo

### 1.1 Contexto y Motivación

Actualmente, el backend cuenta con una integración básica con OpenStreetMap (Nominatim) a través de `OsmNominatimProvider`. Si bien cumplió su propósito inicial como MVP sin costo, presenta limitaciones severas para formularios operativos de alta precisión:

1. **Desglose Estructural Pobre:** Nominatim no siempre entrega un desglose limpio y consistente de ciudad (`city`), departamento (`state`), barrio (`district`) y calle (`street`), mezclando partes en el `display_name`.
2. **Políticas Estrictas de Rate-Limit:** Límite de 1 petición por segundo en su API pública, generando caídas `503 Service Unavailable` ante tipeo interactivo en el frontend.
3. **Falta de Filtrado por Tipo:** No permite restringir búsquedas exclusivamente a nivel ciudad (`city`) o nivel calle (`street`).

### 1.2 Objetivos del Cambio

Migrar el proveedor de geocodificación a **Geoapify Geocoding & Autocomplete API**:

- **Autocompletado de Alta Fidelidad:** Desglose exacto de ciudad, departamento/estado, barrio/distrito, calle, número y código postal.
- **Filtro por Tipo:** Capacidad de solicitar solo ciudades (para selectores de localidad) o direcciones completas (para sedes de clientes o domicilios de personal).
- **Restricción a Paraguay:** Delimitación fija por país (`countrycode:py`) optimizando la relevancia de los resultados locales.
- **Respeto a la Arquitectura:** Reemplazo limpio de la implementación de `IPlacesProvider`, manteniendo la inyección por interfaz/token (`PLACES_PROVIDER`) sin romper contratos existentes del controlador.

---

## 2. Arquitectura y Estructura de Archivos

El módulo `PlacesModule` conservará su diseño como servicio proxy sin persistencia en base de datos local:

```text
src/places/
├── places.module.ts                         # Proveedor GeoapifyProvider vinculado a PLACES_PROVIDER
├── places.controller.ts                     # Controlador protegido con JwtAuthGuard
├── places.controller.spec.ts                # Tests unitarios del controlador
├── places.service.ts                        # Orquestador del servicio
├── places.service.spec.ts                   # Tests unitarios del servicio
├── constants/
│   └── places-enums.ts                      # PlaceType enum (city, street, amenity, etc.)
├── decorators/
│   └── places-swagger.decorators.ts         # Decoradores OpenAPI/Swagger
├── dto/
│   ├── search-place.dto.ts                  # DTO de búsqueda (con q, limit y type opcional)
│   ├── place-response.dto.ts                # DTO enriquecido (city, state, district, street, etc.)
│   └── index.ts                             # Barrel export
├── interfaces/
│   └── i-places-provider.interface.ts       # Contrato desacoplado IPlacesProvider
└── providers/
    ├── geoapify.provider.ts                 # Nueva implementación consumiendo Geoapify API
    └── geoapify.provider.spec.ts            # Tests unitarios mockeando HttpService
```

> **Nota de Limpieza:** `OsmNominatimProvider` y su spec serán removidos o reemplazados por `GeoapifyProvider`.

---

## 3. Configuración y Variables de Entorno

### 3.1 Nueva Variable de Entorno

Se incorpora la clave obligatoria provista por Geoapify:

| Variable           |   Tipo   | Obligatorio | Descripción                      | Ejemplo           |
| :----------------- | :------: | :---------: | :------------------------------- | :---------------- |
| `GEOAPIFY_API_KEY` | `string` |   **Sí**    | API Key del proyecto en Geoapify | `a1b2c3d4e5f6...` |

### 3.2 Validación con Joi (`src/config/env.validation.ts`)

```typescript
GEOAPIFY_API_KEY: Joi.string().required().description('Geoapify API Key para servicio de geocodificación'),
```

### 3.3 Archivo `.env.example`

```bash
# Geoapify Geocoding API
GEOAPIFY_API_KEY=your_geoapify_api_key_here
```

---

## 4. Contratos de API (Endpoints & DTOs)

### 4.1 Endpoint REST

| Método | Ruta                    | Auth |         Roles          | Decorador Swagger      | DTO Request              | DTO Response         |
| :----- | :---------------------- | :--: | :--------------------: | :--------------------- | :----------------------- | :------------------- |
| `GET`  | `/api/v1/places/search` | JWT  | `USER, MANAGER, ADMIN` | `ApiGetPlacesSearch()` | `SearchPlaceDto` (Query) | `PlaceResponseDto[]` |

---

### 4.2 Enums (`src/places/constants/places-enums.ts`)

```typescript
export enum PlaceTypeFilter {
  ANY = "any",
  CITY = "city",
  STREET = "street",
  AMENITY = "amenity",
  POSTCODE = "postcode",
}
```

---

### 4.3 DTO de Búsqueda (`SearchPlaceDto`)

```typescript
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator";
import { PlaceTypeFilter } from "../constants/places-enums";

export class SearchPlaceDto {
  @ApiProperty({
    description: "Texto o término a buscar para autocompletar",
    example: "Villa Morra, Asunción",
  })
  @IsString()
  @IsNotEmpty()
  q: string;

  @ApiPropertyOptional({
    description: "Cantidad máxima de sugerencias a retornar",
    default: 5,
    minimum: 1,
    maximum: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  limit?: number = 5;

  @ApiPropertyOptional({
    description: "Filtro opcional por tipo de lugar",
    enum: PlaceTypeFilter,
    default: PlaceTypeFilter.ANY,
  })
  @IsOptional()
  @IsEnum(PlaceTypeFilter)
  type?: PlaceTypeFilter = PlaceTypeFilter.ANY;
}
```

---

### 4.4 DTO de Respuesta Enriquecido (`PlaceResponseDto`)

```typescript
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PlaceResponseDto {
  @ApiProperty({
    description: "Latitud geográfica WGS84",
    example: -25.297424,
  })
  lat: number;

  @ApiProperty({
    description: "Longitud geográfica WGS84",
    example: -57.579482,
  })
  lon: number;

  @ApiProperty({
    description: "Nombre completo o dirección formateada lista para visualización",
    example: "Avenida Mariscal Francisco Solano López, Recoleta, Asunción, Paraguay",
  })
  displayName: string;

  @ApiPropertyOptional({
    description: "Primera línea de dirección (calle y numeración)",
    example: "Avenida Mariscal Francisco Solano López 1234",
  })
  addressLine1?: string;

  @ApiPropertyOptional({
    description: "Segunda línea de dirección (barrio, ciudad, departamento)",
    example: "Recoleta, Asunción, Central",
  })
  addressLine2?: string;

  @ApiPropertyOptional({
    description: "Nombre de la calle o arteria principal",
    example: "Avenida Mariscal Francisco Solano López",
  })
  street?: string;

  @ApiPropertyOptional({
    description: "Número de puerta o casa",
    example: "1234",
  })
  housenumber?: string;

  @ApiPropertyOptional({
    description: "Barrio, distrito o suburbio",
    example: "Recoleta",
  })
  district?: string;

  @ApiPropertyOptional({
    description: "Ciudad o municipio",
    example: "Asunción",
  })
  city?: string;

  @ApiPropertyOptional({
    description: "Departamento o estado federado",
    example: "Asunción / Central",
  })
  state?: string;

  @ApiPropertyOptional({
    description: "Código postal de la zona",
    example: "111507",
  })
  postcode?: string;

  @ApiPropertyOptional({
    description: "País de origen",
    example: "Paraguay",
  })
  country?: string;

  @ApiPropertyOptional({
    description: "Categoría o tipo de elemento detectado por Geoapify",
    example: "street",
  })
  resultType?: string;
}
```

---

## 5. Integración con Geoapify API

### 5.1 Endpoint Externo y Parámetros

- **URL Base:** `https://api.geoapify.com/v1/geocode/autocomplete`
- **Método:** `GET`
- **Parámetros Query:**
  - `text`: Texto ingresado por el usuario (`dto.q`).
  - `apiKey`: Obtenido de `this.configService.get<string>('GEOAPIFY_API_KEY')`.
  - `filter`: `countrycode:py` (Restricción estricta a Paraguay).
  - `lang`: `es` (Español).
  - `limit`: `dto.limit` (Por defecto 5).
  - `type`: Si `dto.type` !== `any`, se añade `type=${dto.type}`.

### 5.2 Mapeo de Respuesta GeoJSON FeatureCollection

Geoapify retorna la especificación estándar GeoJSON:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "country": "Paraguay",
        "state": "Central",
        "city": "Villa Elisa",
        "postcode": "111507",
        "district": "Picada",
        "street": "Río Negro",
        "housenumber": "123",
        "lat": -25.381234,
        "lon": -57.581234,
        "formatted": "Río Negro 123, Picada, Villa Elisa, Central, Paraguay",
        "address_line1": "Río Negro 123",
        "address_line2": "Picada, Villa Elisa, Central, Paraguay",
        "result_type": "street"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [-57.581234, -25.381234]
      }
    }
  ]
}
```

### 5.3 Implementación de `GeoapifyProvider`

```typescript
@Injectable()
export class GeoapifyProvider implements IPlacesProvider {
  private readonly logger = new Logger(GeoapifyProvider.name);
  private readonly baseUrl = "https://api.geoapify.com/v1/geocode/autocomplete";
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiKey = this.configService.get<string>("GEOAPIFY_API_KEY") || "";
  }

  async search(
    query: string,
    limit: number = 5,
    type?: PlaceTypeFilter,
  ): Promise<PlaceResponseDto[]> {
    try {
      const params: Record<string, string | number> = {
        text: query,
        apiKey: this.apiKey,
        filter: "countrycode:py",
        lang: "es",
        limit,
      };

      if (type && type !== PlaceTypeFilter.ANY) {
        params.type = type;
      }

      const response = await firstValueFrom(
        this.httpService.get<GeoapifyFeatureCollection>(this.baseUrl, {
          params,
          timeout: 4000,
        }),
      );

      const features = response.data?.features ?? [];
      return features.map((f) => {
        const p = f.properties;
        return {
          lat: p.lat,
          lon: p.lon,
          displayName: p.formatted,
          addressLine1: p.address_line1,
          addressLine2: p.address_line2,
          street: p.street,
          housenumber: p.housenumber,
          district: p.district || p.suburb,
          city: p.city || p.town || p.village,
          state: p.state,
          postcode: p.postcode,
          country: p.country,
          resultType: p.result_type,
        };
      });
    } catch (error) {
      this.logger.error(`Error al consultar Geoapify API: ${error.message}`, error.stack);
      throw new ServiceUnavailableException(
        "El servicio de geolocalización no está disponible temporalmente.",
      );
    }
  }
}
```

---

## 6. Manejo de Errores y Resiliencia

1. **Timeout y Fallas de Red:** Timeout establecido en `4000ms`. Si la llamada excede o falla, se lanza `ServiceUnavailableException` (HTTP 503) para que el frontend maneje un aviso no bloqueante.
2. **Resultados Vacíos:** Si no hay coincidencias en Paraguay, se retorna un array vacío `[]` con status `200 OK`.
3. **Throttling:** Se mantiene `@SearchThrottle()` en el endpoint para evitar ráfagas descontroladas desde el navegador y salvaguardar la cuota de la API key de Geoapify.

---

## 7. Plan de Implementación Atómico

### Tarea 1: Configuración y Validación de Entorno

- [ ] Actualizar `src/config/env.validation.ts` con `GEOAPIFY_API_KEY`.
- [ ] Agregar placeholder en `.env.example`.

### Tarea 2: Enums, Interfaces y DTOs

- [ ] Crear `src/places/constants/places-enums.ts` (`PlaceTypeFilter`).
- [ ] Actualizar `src/places/interfaces/i-places-provider.interface.ts` (añadir argumento opcional `type?: PlaceTypeFilter`).
- [ ] Actualizar `src/places/dto/search-place.dto.ts` (añadir `@IsOptional() @IsEnum(PlaceTypeFilter) type?: PlaceTypeFilter`).
- [ ] Actualizar `src/places/dto/place-response.dto.ts` con los nuevos campos desglosados (`addressLine1`, `addressLine2`, `street`, `housenumber`, `district`, `city`, `state`, `postcode`, `resultType`).
- [ ] Exportar nuevos artefactos en `src/places/dto/index.ts`.

### Tarea 3: Proveedor Geoapify

- [ ] Crear `src/places/providers/geoapify.provider.ts` inyectando `HttpService` y `ConfigService`.
- [ ] Eliminar o sustituir `src/places/providers/osm-nominatim.provider.ts`.
- [ ] Actualizar `src/places/places.module.ts` vinculando `PLACES_PROVIDER` con `GeoapifyProvider`.

### Tarea 4: Servicio y Controlador

- [ ] Actualizar `src/places/places.service.ts` para propagar el parámetro `type` al proveedor.
- [ ] Actualizar `src/places/decorators/places-swagger.decorators.ts` para documentar los nuevos campos y query params.
- [ ] Actualizar `src/places/places.controller.ts`.

### Tarea 5: Tests Unitarios y Cobertura

- [ ] Crear `src/places/providers/geoapify.provider.spec.ts` probando:
  - Búsqueda exitosa con mapeo de campos.
  - Búsqueda filtrada por `type = 'city'`.
  - Manejo de array de features vacío.
  - Manejo de error de red / timeout lanzando `ServiceUnavailableException`.
- [ ] Actualizar `src/places/places.service.spec.ts`.
- [ ] Actualizar `src/places/places.controller.spec.ts`.
- [ ] Ejecutar `npm run test -- --testPathPattern=src/places/` asegurando cobertura 100%.

### Tarea 6: Validación de Pipeline (`code-quality.yml`)

- [ ] `npx prettier --check "src/**/*.ts" "test/**/*.ts"`
- [ ] `npm run lint`
- [ ] `npm run test:cov`
- [ ] `npm run build`
