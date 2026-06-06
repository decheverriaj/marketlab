import { describe, expect, it } from "vitest";

import {
  buildChartSeries,
  buildLedgerHistoryPoints,
  computeYesChance,
  NEUTRAL_YES_CHANCE,
  toYesChancePercent,
} from "@/lib/markets/sentiment";

describe("computeYesChance", () => {
  it("returns ratio when totals exist", () => {
    expect(computeYesChance(7000, 3000)).toBe(0.7);
  });

  it("returns neutral baseline when totals are zero", () => {
    expect(computeYesChance(0, 0)).toBe(NEUTRAL_YES_CHANCE);
  });
});

describe("buildLedgerHistoryPoints", () => {
  it("reconstructs yes chance over trade history", () => {
    const points = buildLedgerHistoryPoints(
      [
        {
          created_at: "2026-06-01T12:00:00.000Z",
          entry_type: "trade_yes",
          amount_cents: -1000,
        },
        {
          created_at: "2026-06-02T12:00:00.000Z",
          entry_type: "trade_no",
          amount_cents: -1000,
        },
      ],
      "2026-06-01T00:00:00.000Z",
    );

    expect(points).toHaveLength(3);
    expect(points[0].yesChance).toBe(0.5);
    expect(points[1].yesChance).toBe(1);
    expect(points[2].yesChance).toBe(0.5);
  });
});

describe("buildChartSeries", () => {
  it("uses history mode when ledger points exist", () => {
    const result = buildChartSeries({
      market: { created_at: "2026-06-01T00:00:00.000Z" },
      yesChance: 0.6,
      ledgerPoints: [
        { at: "2026-06-01T00:00:00.000Z", yesChance: 0.5 },
        { at: "2026-06-02T00:00:00.000Z", yesChance: 0.6 },
      ],
      now: new Date("2026-06-03T00:00:00.000Z"),
    });

    expect(result.mode).toBe("history");
    expect(result.points).toHaveLength(2);
  });

  it("uses flat current-state line when ledger history is unavailable", () => {
    const result = buildChartSeries({
      market: { created_at: "2026-06-01T00:00:00.000Z" },
      yesChance: 0.5,
      ledgerPoints: [],
      now: new Date("2026-06-03T00:00:00.000Z"),
    });

    expect(result.mode).toBe("current-balance");
    expect(result.points).toHaveLength(2);
    expect(result.points[0].yesChance).toBe(0.5);
    expect(result.points[1].yesChance).toBe(0.5);
  });
});

describe("toYesChancePercent", () => {
  it("rounds to whole percent", () => {
    expect(toYesChancePercent(0.666)).toBe(67);
  });
});
