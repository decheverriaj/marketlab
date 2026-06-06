import { MarketCard } from "@/components/markets/market-card";
import { MarketEmptyState } from "@/components/markets/market-empty-state";
import { getMarkets } from "@/lib/markets/queries";

export default async function MarketsPage() {
  const markets = await getMarkets();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Markets
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Browse fictional Yes/No markets using fake money.
        </p>
      </div>

      {markets.length === 0 ? (
        <div className="mt-8">
          <MarketEmptyState />
        </div>
      ) : (
        <ul
          data-testid="market-list"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {markets.map((market) => (
            <li key={market.id}>
              <MarketCard market={market} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
