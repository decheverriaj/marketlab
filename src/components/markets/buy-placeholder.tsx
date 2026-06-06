import { Button } from "@/components/ui/button";
import { isMarketBuyable } from "@/lib/markets/is-market-buyable";
import type { Market } from "@/lib/markets/types";

export function BuyPlaceholder({ market }: { market: Market }) {
  const buyable = isMarketBuyable(market);

  return (
    <section
      data-testid="buy-placeholder"
      className="rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-card-foreground">Trade</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {buyable
          ? "Trading coming soon. Buying and selling will be enabled in a later step."
          : "Buying unavailable for closed or resolved markets."}
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button disabled={!buyable} data-testid="buy-yes-button">
          Buy Yes
        </Button>
        <Button
          disabled={!buyable}
          variant="outline"
          data-testid="buy-no-button"
        >
          Buy No
        </Button>
      </div>
    </section>
  );
}
