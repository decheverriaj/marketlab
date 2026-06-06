/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeProvider } from "@/components/marketlab/theme-provider";
import { ThemeToggle } from "@/components/marketlab/theme-toggle";

describe("ThemeToggle", () => {
  it("renders theme toggle button", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme-toggle")).toBeTruthy();
  });
});
