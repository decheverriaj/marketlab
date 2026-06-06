import { MarketStatusBadge } from "@/components/markets/market-status-badge";
import { formatCloseDate } from "@/lib/markets/format";
import type { Market } from "@/lib/markets/types";

export function MarketDetailInfo({ market }: { market: Market }) {
  return (
    <section
      data-testid="market-detail-info"
      className="rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-card-foreground sm:text-3xl">
          {market.title}
        </h1>
        <MarketStatusBadge status={market.status} />
      </div>

      <p className="mt-4 text-base leading-7 text-muted-foreground">
        {market.description || "No description provided."}
      </p>

      <p
        className="mt-4 text-sm text-muted-foreground"
        data-testid="market-detail-close-date"
      >
        Closes {formatCloseDate(market.close_date)}
      </p>
    </section>
  );
}
