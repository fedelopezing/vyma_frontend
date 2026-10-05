//types
export {
  LoginSchema,
  type LoginFormData,
  type User,
  type Auth,
  type AuthTokens,
  type RefreshResponse,
  type ActivateFormData,
  ActivateAccountSchema,
} from "@/@core/types/auth.types";
export { type MenuItemType } from "@/@core/types/menu-item.type";
export { type Service, type ServiceQueryParams } from "@/@core/types/services.types";
export { type Professional } from "@/@core/types/professionals.types";
export * from "@/@core/types/staff.types";
export * from "@/@core/types/clients.types";
export * from "@/@core/types/api-response.types";
export * from "@/@core/types/taxpayer.types";
export * from "@/@core/types/places.types";
export * from "@/@core/types/banks.types";
export * from "@/@core/types/positions.types"; // Position, CreatePositionDto, UpdatePositionDto, PositionQueryParams
export * from "@/@core/types/reservations.types";
export * from "@/@core/types/tenant-config.types"; // LegalProfile, LegalRepresentative, EmployerRegistration, PayrollParameter, LegalDocument + DTOs

// actions
export { authenticate, logout } from "./actions/auth/auth.actions";
export { getServices } from "./actions/admin/config/services.actions";
export { getProfessionals } from "./actions/admin/config/professionals.actions";
export { getPositions } from "./actions/admin/config/positions.actions";

// config
// export {authConfig} from './config/auth.config';
export * from "./config/modules-registry";
