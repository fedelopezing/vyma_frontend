export interface AddressDto {
  displayName?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  street?: string | null;
  housenumber?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  postcode?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  resultType?: string | null;
}

export interface PlaceResponseDto {
  lat: number;
  lon: number;
  displayName: string;
  addressLine1?: string;
  addressLine2?: string;
  street?: string;
  housenumber?: string;
  district?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  resultType?: string;
  type?: string; // alias retrocompatible si algún componente lo llama
}
