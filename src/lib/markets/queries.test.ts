import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMarketById, getMarkets } from "@/lib/markets/queries";

const mockFrom = vi.fn();
const mockSelect = vi.fn();
const mockOrder = vi.fn();
const mockEq = vi.fn();
const mockMaybeSingle = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    from: mockFrom,
  })),
}));

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: true,
}));

describe("market queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFrom.mockReturnValue({ select: mockSelect });
    mockSelect.mockReturnValue({ order: mockOrder, eq: mockEq });
    mockOrder.mockResolvedValue({ data: [], error: null });
    mockEq.mockReturnValue({ maybeSingle: mockMaybeSingle });
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
  });

  it("returns a list of markets", async () => {
    mockOrder.mockResolvedValue({
      data: [
        {
          id: "market-1",
          title: "Test market",
          description: "Desc",
          status: "open",
          close_date: "2099-01-01T00:00:00.000Z",
          created_at: "2026-06-01T00:00:00.000Z",
          updated_at: "2026-06-01T00:00:00.000Z",
        },
      ],
      error: null,
    });

    const markets = await getMarkets();

    expect(markets).toHaveLength(1);
    expect(markets[0]?.title).toBe("Test market");
  });

  it("returns null when market is missing", async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    const market = await getMarketById("missing-id");

    expect(market).toBeNull();
  });
});
