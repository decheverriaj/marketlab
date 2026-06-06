"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { type Theme, useTheme } from "@/components/marketlab/theme-provider";
import { Button } from "@/components/ui/button";

const cycle: Theme[] = ["system", "light", "dark"];

function nextTheme(current: Theme): Theme {
  const index = cycle.indexOf(current);
  return cycle[(index + 1) % cycle.length];
}

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "light") {
    return <Sun aria-hidden="true" />;
  }

  if (theme === "dark") {
    return <Moon aria-hidden="true" />;
  }

  return <Monitor aria-hidden="true" />;
}

function themeLabel(theme: Theme): string {
  if (theme === "light") {
    return "Light theme";
  }

  if (theme === "dark") {
    return "Dark theme";
  }

  return "System theme";
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={themeLabel(theme)}
      data-testid="theme-toggle"
      onClick={() => setTheme(nextTheme(theme))}
    >
      <ThemeIcon theme={theme} />
    </Button>
  );
}
