import type { MarketStatus } from "@/lib/markets/types";

const statusLabels: Record<MarketStatus, string> = {
  open: "Open",
  closed: "Closed",
  resolved: "Resolved",
};

const closeDateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatMarketStatus(status: string): string {
  if (status in statusLabels) {
    return statusLabels[status as MarketStatus];
  }

  return status;
}

export function formatCloseDate(closeDate: string): string {
  return closeDateFormatter.format(new Date(closeDate));
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
