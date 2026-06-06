/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BuyPlaceholder } from "@/components/markets/buy-placeholder";
import { MarketDetailInfo } from "@/components/markets/market-detail-info";
import type { Market } from "@/lib/markets/types";

const openMarket: Market = {
  id: "market-1",
  title: "Will it rain tomorrow?",
  description: "A fictional weather market.",
  status: "open",
  close_date: "2099-06-01T12:00:00.000Z",
  created_at: "2026-06-01T00:00:00.000Z",
  updated_at: "2026-06-01T00:00:00.000Z",
};

const closedMarket: Market = {
  ...openMarket,
  status: "closed",
  close_date: "2020-06-01T12:00:00.000Z",
};

describe("MarketDetailInfo", () => {
  it("renders market details", () => {
    render(<MarketDetailInfo market={openMarket} />);

    expect(screen.getByTestId("market-detail-info")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Will it rain tomorrow?",
    );
    expect(screen.getByTestId("market-detail-close-date")).toHaveTextContent(
      "Closes",
    );
  });
});

describe("BuyPlaceholder", () => {
  it("shows buying unavailable for closed markets", () => {
    render(<BuyPlaceholder market={closedMarket} />);

    expect(
      screen.getByText(/Buying unavailable for closed or resolved markets/i),
    ).toBeTruthy();
    expect(screen.getByTestId("buy-yes-button")).toBeDisabled();
    expect(screen.getByTestId("buy-no-button")).toBeDisabled();
  });
});
