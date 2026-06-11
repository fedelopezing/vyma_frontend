"use client";

import * as React from "react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const toggle = () => setTheme(isDark ? "light" : "dark");

  return (
    <Button variant="ghost" onClick={toggle}>
      {isDark ? (
        <Icon icon="solar:sun-2-bold-duotone" width={24} />
      ) : (
        <Icon icon="solar:moon-bold-duotone" width={24} />
      )}
    </Button>
  );
}
