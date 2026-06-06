/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MarketCard } from "@/components/markets/market-card";
import type { Market } from "@/lib/markets/types";

const market: Market = {
  id: "market-1",
  title: "Will it rain tomorrow?",
  description: "A fictional weather market.",
  status: "open",
  close_date: "2099-06-01T12:00:00.000Z",
  created_at: "2026-06-01T00:00:00.000Z",
  updated_at: "2026-06-01T00:00:00.000Z",
};

describe("MarketCard", () => {
  it("renders title, status, close date, and detail link", () => {
    render(<MarketCard market={market} />);

    expect(screen.getByText("Will it rain tomorrow?")).toBeTruthy();
    expect(screen.getByTestId("market-status-badge")).toHaveTextContent("Open");
    expect(screen.getByTestId("market-close-date")).toHaveTextContent("Closes");
    expect(screen.getByRole("link", { name: "View market" })).toHaveAttribute(
      "href",
      "/markets/market-1",
    );
  });
});
