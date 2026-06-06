import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMarketChartData } from "@/lib/markets/sentiment";
import type { Market } from "@/lib/markets/types";

const market: Market = {
  id: "market-1",
  title: "Test",
  description: "Desc",
  status: "open",
  close_date: "2099-01-01T00:00:00.000Z",
  created_at: "2026-06-01T00:00:00.000Z",
  updated_at: "2026-06-01T00:00:00.000Z",
};

const mockAdminFrom = vi.fn();
const mockPositionsSelect = vi.fn();
const mockPositionsEq = vi.fn();
const mockLedgerSelect = vi.fn();
const mockLedgerEq = vi.fn();
const mockLedgerIn = vi.fn();
const mockLedgerOrder = vi.fn();

vi.mock("@/lib/supabase/admin", () => ({
  createAdminSupabaseClient: vi.fn(() => ({
    from: mockAdminFrom,
  })),
}));

describe("getMarketChartData", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockAdminFrom.mockImplementation((table: string) => {
      if (table === "positions") {
        return {
          select: mockPositionsSelect.mockReturnValue({
            eq: mockPositionsEq.mockResolvedValue({
              data: [{ yes_shares_cents: 7000, no_shares_cents: 3000 }],
              error: null,
            }),
          }),
        };
      }

      return {
        select: mockLedgerSelect.mockReturnValue({
          eq: mockLedgerEq.mockReturnValue({
            in: mockLedgerIn.mockReturnValue({
              order: mockLedgerOrder.mockResolvedValue({
                data: [],
                error: null,
              }),
            }),
          }),
        }),
      };
    });
  });

  it("calculates yes chance from aggregate positions when available", async () => {
    const chart = await getMarketChartData(
      market,
      new Date("2026-06-03T00:00:00.000Z"),
    );

    expect(chart.yesChancePercent).toBe(70);
    expect(chart.source).toBe("positions");
    expect(chart.mode).toBe("current-balance");
  });
});
