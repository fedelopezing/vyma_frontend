"use client";

import { ModuleBreadcrumb } from "@/components/ui/module-breadcrumb";

/**
 * Re-exporta ModuleBreadcrumb para retrocompatibilidad en el módulo de personal.
 */
export function PersonalBreadcrumb() {
  return <ModuleBreadcrumb />;
}
