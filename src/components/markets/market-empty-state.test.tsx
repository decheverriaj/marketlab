/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MarketEmptyState } from "@/components/markets/market-empty-state";

describe("MarketEmptyState", () => {
  it("renders empty state copy", () => {
    render(<MarketEmptyState />);

    expect(screen.getByTestId("market-empty-state")).toBeTruthy();
    expect(screen.getByText("No markets yet")).toBeTruthy();
    expect(
      screen.getByText(/Browse fictional Yes\/No markets using fake money/i),
    ).toBeTruthy();
  });
});
