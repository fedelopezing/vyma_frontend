export interface PlaceResponseDto {
  lat: number;
  lon: number;
  displayName: string;
  city?: string;
  state?: string;
  country?: string;
  type?: string;
}
