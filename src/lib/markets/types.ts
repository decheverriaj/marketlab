import type { Database } from "@/lib/supabase/database.types";

export type Market = Database["public"]["Tables"]["markets"]["Row"];

export type MarketStatus = "open" | "closed" | "resolved";

export type LedgerTradeEntry = {
  created_at: string;
  entry_type: "trade_yes" | "trade_no";
  amount_cents: number;
};

export type ChartPoint = {
  at: string;
  yesChance: number;
};

export type MarketChartData = {
  yesChance: number;
  yesChancePercent: number;
  noChancePercent: number;
  source: "positions" | "neutral-baseline";
  mode: "history" | "current-balance";
  points: ChartPoint[];
};

export type PositionTotals = {
  yesTotal: number;
  noTotal: number;
};
