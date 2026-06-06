import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { BuyPlaceholder } from "@/components/markets/buy-placeholder";
import { MarketDetailInfo } from "@/components/markets/market-detail-info";
import { ProbabilityChart } from "@/components/markets/probability-chart";
import { formatPercent } from "@/lib/markets/format";
import { getMarketChartData } from "@/lib/markets/sentiment";
import type { Market } from "@/lib/markets/types";

export function MarketOutcomes({
  yesChancePercent,
  noChancePercent,
}: {
  yesChancePercent: number;
  noChancePercent: number;
}) {
  return (
    <section
      data-testid="market-outcomes"
      className="rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-card-foreground">Outcomes</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            Yes
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {formatPercent(yesChancePercent)}
          </p>
        </div>
        <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-4">
          <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
            No
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {formatPercent(noChancePercent)}
          </p>
        </div>
      </div>
    </section>
  );
}

export async function MarketDetailContent({ market }: { market: Market }) {
  const chartData = await getMarketChartData(market);

  return (
    <div className="space-y-6">
      <MarketDetailInfo market={market} />
      <MarketOutcomes
        yesChancePercent={chartData.yesChancePercent}
        noChancePercent={chartData.noChancePercent}
      />
      <ProbabilityChart data={chartData} />
      <BuyPlaceholder market={market} />
    </div>
  );
}

export function MarketBackLink() {
  return (
    <Link
      href="/markets"
      className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      data-testid="market-back-link"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to markets
    </Link>
  );
}
