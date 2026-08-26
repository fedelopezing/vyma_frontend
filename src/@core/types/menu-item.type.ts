import type { LucideIcon } from "lucide-react";

export type MenuItemType = {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  module?: string;
  implemented?: boolean;
  items?: {
    title: string;
    url: string;
  }[];
};
