import type {
  ChartPoint,
  LedgerTradeEntry,
  Market,
  MarketChartData,
  PositionTotals,
} from "@/lib/markets/types";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export const NEUTRAL_YES_CHANCE = 0.5;

export function computeYesChance(yesTotal: number, noTotal: number): number {
  const total = yesTotal + noTotal;

  if (total <= 0) {
    return NEUTRAL_YES_CHANCE;
  }

  return yesTotal / total;
}

export function toYesChancePercent(yesChance: number): number {
  return Math.round(yesChance * 100);
}

export function buildLedgerHistoryPoints(
  entries: LedgerTradeEntry[],
  marketCreatedAt: string,
): ChartPoint[] {
  const sorted = [...entries].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  let yesTotal = 0;
  let noTotal = 0;
  const points: ChartPoint[] = [
    {
      at: marketCreatedAt,
      yesChance: NEUTRAL_YES_CHANCE,
    },
  ];

  for (const entry of sorted) {
    const amount = Math.abs(entry.amount_cents);

    if (entry.entry_type === "trade_yes") {
      yesTotal += amount;
    } else if (entry.entry_type === "trade_no") {
      noTotal += amount;
    }

    points.push({
      at: entry.created_at,
      yesChance: computeYesChance(yesTotal, noTotal),
    });
  }

  return points;
}

export function buildChartSeries({
  market,
  yesChance,
  ledgerPoints,
  now = new Date(),
}: {
  market: Pick<Market, "created_at">;
  yesChance: number;
  ledgerPoints: ChartPoint[];
  now?: Date;
}): Pick<MarketChartData, "mode" | "points"> {
  const hasHistory = ledgerPoints.length >= 2;

  if (hasHistory) {
    return {
      mode: "history",
      points: ledgerPoints,
    };
  }

  const nowIso = now.toISOString();

  return {
    mode: "current-balance",
    points: [
      { at: market.created_at, yesChance },
      { at: nowIso, yesChance },
    ],
  };
}

export async function getMarketPositionTotals(
  marketId: string,
): Promise<PositionTotals | null> {
  const admin = createAdminSupabaseClient();

  if (!admin) {
    return null;
  }

  const { data, error } = await admin
    .from("positions")
    .select("yes_shares_cents, no_shares_cents")
    .eq("market_id", marketId);

  if (error || !data) {
    return null;
  }

  let yesTotal = 0;
  let noTotal = 0;

  for (const row of data) {
    yesTotal += row.yes_shares_cents;
    noTotal += row.no_shares_cents;
  }

  return { yesTotal, noTotal };
}

export async function getMarketLedgerTrades(
  marketId: string,
): Promise<LedgerTradeEntry[] | null> {
  const admin = createAdminSupabaseClient();

  if (!admin) {
    return null;
  }

  const { data, error } = await admin
    .from("ledger_entries")
    .select("created_at, entry_type, amount_cents")
    .eq("market_id", marketId)
    .in("entry_type", ["trade_yes", "trade_no"])
    .order("created_at", { ascending: true });

  if (error || !data) {
    return null;
  }

  return data.filter(
    (entry): entry is LedgerTradeEntry =>
      entry.entry_type === "trade_yes" || entry.entry_type === "trade_no",
  );
}

export async function getMarketChartData(
  market: Market,
  now: Date = new Date(),
): Promise<MarketChartData> {
  const totals = await getMarketPositionTotals(market.id);
  const ledgerTrades = await getMarketLedgerTrades(market.id);

  const yesChance =
    totals === null
      ? NEUTRAL_YES_CHANCE
      : computeYesChance(totals.yesTotal, totals.noTotal);

  const source =
    totals === null || totals.yesTotal + totals.noTotal === 0
      ? "neutral-baseline"
      : "positions";

  const ledgerPoints =
    ledgerTrades === null
      ? []
      : buildLedgerHistoryPoints(ledgerTrades, market.created_at);

  const { mode, points } = buildChartSeries({
    market,
    yesChance,
    ledgerPoints,
    now,
  });

  const yesChancePercent = toYesChancePercent(yesChance);

  return {
    yesChance,
    yesChancePercent,
    noChancePercent: 100 - yesChancePercent,
    source,
    mode,
    points,
  };
}
