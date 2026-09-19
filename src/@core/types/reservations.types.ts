export type ReservationStatus =
  "DRAFT" | "CONFIRMED" | "EN_ROUTE" | "IN_PROGRESS" | "COMPLETED" | "RESCHEDULED" | "CANCELLED";

export type StaffAssignmentRole = "LEAD" | "OPERATIVE";

export type PriceOverrideMotive = "COMMERCIAL" | "URGENCY" | "LOGISTICS" | "ITEM_CONDITION";

export interface AssignedStaffDto {
  staffMemberId: number;
  firstName?: string;
  lastName?: string;
  assignmentRole: StaffAssignmentRole;
  complianceIpsOk?: boolean;
  complianceMtessOk?: boolean;
  assignedAt?: string;
}

export interface ReservationServiceSummary {
  id: number;
  name: string;
  durationMinutes: number;
}

export interface ReservationClientSummary {
  id: string;
  businessName: string;
  ruc: string;
}

export type ReservationLocationType = "IN_HOUSE" | "ESTABLISHMENT" | "CUSTOM_ADDRESS";

export interface CustomAddressDto {
  street: string;
  city: string;
  lat?: number;
  lng?: number;
}

export interface ReservationEstablishmentSummary {
  id: string;
  name: string;
  address?: Record<string, unknown>;
}

export interface Reservation {
  id: string;
  publicRef: string;
  companyId: number;
  service: ReservationServiceSummary;
  client: ReservationClientSummary;
  locationType?: ReservationLocationType;
  establishment?: ReservationEstablishmentSummary | null;
  customAddress?: CustomAddressDto | null;
  basePrice: number;
  effectivePrice: number;
  currency: string;
  status: ReservationStatus;
  scheduledAt: string;
  scheduledEndAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancellationReason: string | null;
  technicalSpecs?: Record<string, unknown> | null;
  checkinLat?: number | null;
  checkinLng?: number | null;
  staffAssignments: AssignedStaffDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ReservationPriceAudit {
  id: string;
  reservationId?: string;
  priceBefore: number;
  priceAfter: number;
  motive: PriceOverrideMotive;
  notes: string | null;
  performedByUserId: number;
  createdAt: string;
}

export interface ReservationQueryParams {
  page?: number;
  limit?: number;
  status?: ReservationStatus;
  clientId?: string;
  serviceId?: number;
  staffMemberId?: number;
  scheduledAtFrom?: string;
  scheduledAtTo?: string;
}

export interface PaginatedReservations {
  data: Reservation[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage?: boolean;
    hasPrevPage?: boolean;
  };
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface CreateReservationDto {
  serviceId: number;
  clientId: string;
  locationType: ReservationLocationType;
  establishmentId?: string;
  scheduledAt: string;
  scheduledEndAt?: string;
  technicalSpecs?: Record<string, unknown>;
  customAddress?: CustomAddressDto;
}

export interface StaffAssignmentItem {
  staffMemberId: number;
  assignmentRole: StaffAssignmentRole;
}

export interface AssignReservationStaffDto {
  staffAssignments: StaffAssignmentItem[];
}

export interface PriceOverrideDto {
  newPrice: number;
  motive: PriceOverrideMotive;
  notes?: string;
}

export interface RescheduleReservationDto {
  scheduledAt: string;
  scheduledEndAt?: string;
}

export interface TransitionStatusDto {
  newStatus: ReservationStatus;
  cancellationReason?: string;
  checkinLat?: number;
  checkinLng?: number;
}

export interface QueryAvailabilityDto {
  serviceId: number;
  startAt: string;
  endAt: string;
  excludeReservationId?: string;
}
