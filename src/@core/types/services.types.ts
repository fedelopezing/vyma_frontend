export type Service = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
  requiredPositionIds: number[] | null;
  createdAt: string;
  updatedAt: string;
};

export interface ServiceQueryParams {
  name?: string;
  isActive?: boolean;
}
