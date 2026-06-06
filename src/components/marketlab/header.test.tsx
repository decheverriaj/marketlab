/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Header } from "@/components/marketlab/header";
import { ThemeProvider } from "@/components/marketlab/theme-provider";

describe("Header", () => {
  it("does not render workshop hero images", () => {
    render(
      <ThemeProvider>
        <Header />
      </ThemeProvider>,
    );

    expect(screen.queryByAltText(/Cursor Quito event mark/i)).toBeNull();
    expect(document.querySelector('img[src="/quito.png"]')).toBeNull();
    expect(document.querySelector('[style*="hero2-bg.webp"]')).toBeNull();
  });
});
