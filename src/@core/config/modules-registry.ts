import {
  LayoutDashboard,
  Newspaper,
  CalendarDays,
  UserCheck,
  Megaphone,
  TrendingUp,
  Clock,
  Coffee,
  Settings2,
  Users,
  Building2,
  CalendarCheck2,
} from "lucide-react";
import type { MenuItemType } from "@/@core/types/menu-item.type";

export enum CompanyModule {
  NEWS = "NEWS",
  EXCHANGE_RATES = "EXCHANGE_RATES",
  MEMBERS = "MEMBERS",
  EVENTS = "EVENTS",
  ADS = "ADS",
  SCHEDULES = "SCHEDULES",
  SCHEDULE_BREAKS = "SCHEDULE_BREAKS",
  SERVICES = "SERVICES",
  STAFF = "STAFF",
  CLIENTS = "CLIENTS",
  PAYROLL = "PAYROLL",
}

/**
 * Ítems base que siempre se muestran en el sidebar, independientemente de los módulos activos.
 */
export const BASE_NAV_ITEMS: MenuItemType[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Reservas",
    url: "/reservas",
    icon: CalendarCheck2,
    items: [
      { title: "Gestión de Reservas", url: "/reservas" },
      { title: "Nueva Reserva", url: "/reservas/nueva" },
    ],
  },
];

/**
 * Registro maestro de módulos disponibles y su configuración de navegación correspondiente.
 */
export const MODULE_NAV_REGISTRY: Record<string, MenuItemType> = {
  [CompanyModule.NEWS]: {
    title: "Noticias",
    url: "/news",
    icon: Newspaper,
    module: CompanyModule.NEWS,
    implemented: true,
    items: [{ title: "Gestión de Noticias", url: "/news" }],
  },
  [CompanyModule.EVENTS]: {
    title: "Eventos",
    url: "/eventos",
    icon: CalendarDays,
    module: CompanyModule.EVENTS,
    implemented: false, // 🔧 en desarrollo
    items: [{ title: "Gestión de Eventos", url: "/eventos" }],
  },
  [CompanyModule.MEMBERS]: {
    title: "Socios",
    url: "/socios",
    icon: UserCheck,
    module: CompanyModule.MEMBERS,
    implemented: false, // 🔧 en desarrollo
    items: [{ title: "Gestión de Socios", url: "/socios" }],
  },
  [CompanyModule.ADS]: {
    title: "Publicidad",
    url: "/publicidad",
    icon: Megaphone,
    module: CompanyModule.ADS,
    implemented: false, // 🔧 en desarrollo
    items: [{ title: "Gestión de Avisos", url: "/publicidad" }],
  },
  [CompanyModule.EXCHANGE_RATES]: {
    title: "Tipos de Cambio",
    url: "/tipos-de-cambio",
    icon: TrendingUp,
    module: CompanyModule.EXCHANGE_RATES,
    implemented: false, // 🔧 en desarrollo
    items: [{ title: "Cotizaciones", url: "/tipos-de-cambio" }],
  },
  [CompanyModule.SCHEDULES]: {
    title: "Horarios",
    url: "/horarios",
    icon: Clock,
    module: CompanyModule.SCHEDULES,
    implemented: false, // 🔧 en desarrollo
    items: [{ title: "Gestión de Horarios", url: "/horarios" }],
  },
  [CompanyModule.SCHEDULE_BREAKS]: {
    title: "Descansos",
    url: "/descansos",
    icon: Coffee,
    module: CompanyModule.SCHEDULE_BREAKS,
    implemented: false, // 🔧 en desarrollo
    items: [{ title: "Gestión de Descansos", url: "/descansos" }],
  },
  [CompanyModule.SERVICES]: {
    title: "Configuraciones",
    url: "/configuraciones/servicios",
    icon: Settings2,
    module: CompanyModule.SERVICES,
    implemented: true,
    items: [
      { title: "Servicios", url: "/configuraciones/servicios" },
      { title: "Puestos / Cargos", url: "/configuraciones/puestos" },
      { title: "Datos de la Empresa", url: "/configuraciones/empresa" },
    ],
  },
  [CompanyModule.STAFF]: {
    title: "Personal",
    url: "/personal",
    icon: Users,
    module: CompanyModule.STAFF,
    implemented: true,
    items: [{ title: "Gestión de Personal", url: "/personal" }],
  },
  [CompanyModule.CLIENTS]: {
    title: "Clientes",
    url: "/clientes",
    icon: Building2,
    module: CompanyModule.CLIENTS,
    implemented: true,
    items: [
      { title: "Gestión de Clientes", url: "/clientes" },
      { title: "Establecimientos", url: "/clientes/establecimientos" },
    ],
  },
};

/**
 * Construye dinámicamente la lista de items del menú filtrando según los módulos activos de la empresa.
 * @param activeModules Lista de códigos de módulo activos (ej: ['NEWS', 'EVENTS', ...])
 * @param isSuperAdmin Si es superadmin ve todos los módulos disponibles
 * @returns Lista de MenuItemType ordenada para el Sidebar
 */
export function buildNavItems(
  activeModules?: string[],
  isSuperAdmin: boolean = false,
): MenuItemType[] {
  if (isSuperAdmin) {
    // SuperAdmin ve todo lo que esté implementado
    return [
      ...BASE_NAV_ITEMS,
      ...Object.values(MODULE_NAV_REGISTRY).filter((item) => item.implemented !== false),
    ];
  }

  if (!activeModules || activeModules.length === 0) {
    return BASE_NAV_ITEMS;
  }

  const moduleNavItems = activeModules
    .map((moduleCode) => MODULE_NAV_REGISTRY[moduleCode.toUpperCase()])
    .filter((item): item is MenuItemType => Boolean(item) && item.implemented !== false);

  return [...BASE_NAV_ITEMS, ...moduleNavItems];
}
