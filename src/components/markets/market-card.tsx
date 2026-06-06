import Link from "next/link";

import { MarketStatusBadge } from "@/components/markets/market-status-badge";
import { Button } from "@/components/ui/button";
import { formatCloseDate } from "@/lib/markets/format";
import type { Market } from "@/lib/markets/types";

export function MarketCard({ market }: { market: Market }) {
  return (
    <article
      data-testid="market-card"
      className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold leading-tight text-card-foreground">
          {market.title}
        </h2>
        <MarketStatusBadge status={market.status} />
      </div>

      <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
        {market.description || "No description provided."}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
        <p
          className="text-xs text-muted-foreground"
          data-testid="market-close-date"
        >
          Closes {formatCloseDate(market.close_date)}
        </p>
        <Button asChild size="sm">
          <Link href={`/markets/${market.id}`}>View market</Link>
        </Button>
      </div>
    </article>
  );
}
