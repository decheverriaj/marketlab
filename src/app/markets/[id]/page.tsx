import { notFound } from "next/navigation";

import {
  MarketBackLink,
  MarketDetailContent,
} from "@/components/markets/market-detail-content";
import { getMarketById } from "@/lib/markets/queries";

type MarketDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MarketDetailPage({
  params,
}: MarketDetailPageProps) {
  const { id } = await params;
  const market = await getMarketById(id);

  if (!market) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      <MarketBackLink />
      <div className="mt-6">
        <MarketDetailContent market={market} />
      </div>
    </div>
  );
}
