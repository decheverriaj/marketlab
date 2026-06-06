/** @vitest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProbabilityChart } from "@/components/markets/probability-chart";
import type { MarketChartData } from "@/lib/markets/types";

const flatData: MarketChartData = {
  yesChance: 0.5,
  yesChancePercent: 50,
  noChancePercent: 50,
  source: "neutral-baseline",
  mode: "current-balance",
  points: [
    { at: "2026-06-01T00:00:00.000Z", yesChance: 0.5 },
    { at: "2026-06-03T00:00:00.000Z", yesChance: 0.5 },
  ],
};

const historyData: MarketChartData = {
  yesChance: 0.7,
  yesChancePercent: 70,
  noChancePercent: 30,
  source: "positions",
  mode: "history",
  points: [
    { at: "2026-06-01T00:00:00.000Z", yesChance: 0.5 },
    { at: "2026-06-02T00:00:00.000Z", yesChance: 0.7 },
  ],
};

describe("ProbabilityChart", () => {
  it("renders flat current-state chart with neutral baseline copy", () => {
    render(<ProbabilityChart data={flatData} />);

    expect(screen.getByTestId("probability-chart")).toBeTruthy();
    expect(screen.getByTestId("probability-chart-svg")).toBeTruthy();
    expect(screen.getByTestId("probability-current-value")).toHaveTextContent(
      "Yes 50%",
    );
    expect(screen.getByTestId("probability-chart-label")).toHaveTextContent(
      /Current market balance/i,
    );
    expect(screen.getByTestId("probability-chart-source")).toHaveTextContent(
      /Neutral 50% baseline/i,
    );
  });

  it("renders history mode label when ledger points exist", () => {
    render(<ProbabilityChart data={historyData} />);

    expect(screen.getByTestId("probability-chart-label")).toHaveTextContent(
      "Yes probability over time",
    );
    expect(screen.getByTestId("probability-current-value")).toHaveTextContent(
      "Yes 70%",
    );
  });

  it("renders range toggles", () => {
    render(<ProbabilityChart data={historyData} />);

    const toggles = screen.getAllByTestId("probability-range-toggles");
    expect(toggles).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "All" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "30d" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "7d" })).toHaveLength(1);
  });
});
