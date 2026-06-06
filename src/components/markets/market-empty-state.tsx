export function MarketEmptyState() {
  return (
    <div
      data-testid="market-empty-state"
      className="rounded-xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center"
    >
      <h2 className="text-lg font-semibold text-foreground">No markets yet</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        Markets will appear here once they are added to Supabase. Browse
        fictional Yes/No markets using fake money when they are available.
      </p>
    </div>
  );
}
