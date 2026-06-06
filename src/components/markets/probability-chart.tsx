"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import type { MarketChartData } from "@/lib/markets/types";
import { cn } from "@/lib/utils";

type RangeKey = "all" | "30d" | "7d";

const rangeOptions: { key: RangeKey; label: string; days: number | null }[] = [
  { key: "all", label: "All", days: null },
  { key: "30d", label: "30d", days: 30 },
  { key: "7d", label: "7d", days: 7 },
];

const CHART_WIDTH = 640;
const CHART_HEIGHT = 220;
const PADDING = { top: 16, right: 16, bottom: 32, left: 40 };

function filterPointsByRange(
  points: MarketChartData["points"],
  days: number | null,
): MarketChartData["points"] {
  if (days === null || points.length === 0) {
    return points;
  }

  const latest = new Date(points[points.length - 1].at).getTime();
  const cutoff = latest - days * 24 * 60 * 60 * 1000;

  const filtered = points.filter(
    (point) => new Date(point.at).getTime() >= cutoff,
  );

  return filtered.length >= 2 ? filtered : points.slice(-2);
}

function buildPath(points: MarketChartData["points"]): string {
  if (points.length === 0) {
    return "";
  }

  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const innerHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const start = new Date(points[0].at).getTime();
  const end = new Date(points[points.length - 1].at).getTime();
  const span = Math.max(end - start, 1);

  return points
    .map((point, index) => {
      const x =
        PADDING.left +
        ((new Date(point.at).getTime() - start) / span) * innerWidth;
      const y = PADDING.top + (1 - point.yesChance) * innerHeight;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function formatAxisDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export function ProbabilityChart({ data }: { data: MarketChartData }) {
  const [range, setRange] = useState<RangeKey>("all");

  const selectedDays =
    rangeOptions.find((option) => option.key === range)?.days ?? null;

  const visiblePoints = useMemo(
    () => filterPointsByRange(data.points, selectedDays),
    [data.points, selectedDays],
  );

  const path = buildPath(visiblePoints);
  const title =
    data.mode === "history"
      ? "Yes probability over time"
      : "Current market balance (no historical trades yet)";

  const startLabel = visiblePoints[0]?.at ?? data.points[0]?.at;
  const endLabel =
    visiblePoints[visiblePoints.length - 1]?.at ??
    data.points[data.points.length - 1]?.at;

  return (
    <section
      data-testid="probability-chart"
      className="rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Probability
          </h2>
          <p
            className="mt-1 text-sm text-muted-foreground"
            data-testid="probability-chart-label"
          >
            {title}
          </p>
          <p
            className="mt-2 text-2xl font-semibold text-foreground"
            data-testid="probability-current-value"
          >
            Yes {data.yesChancePercent}%
          </p>
        </div>

        <div className="flex gap-2" data-testid="probability-range-toggles">
          {rangeOptions.map((option) => (
            <Button
              key={option.key}
              type="button"
              size="sm"
              variant={range === option.key ? "default" : "outline"}
              onClick={() => setRange(option.key)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <svg
          data-testid="probability-chart-svg"
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          width="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${title}. Current Yes chance ${data.yesChancePercent} percent.`}
          className="min-w-[320px] text-chart-1"
        >
          <title>{title}</title>

          {[0, 25, 50, 75, 100].map((tick) => {
            const y =
              PADDING.top +
              (1 - tick / 100) * (CHART_HEIGHT - PADDING.top - PADDING.bottom);

            return (
              <g key={tick}>
                <line
                  x1={PADDING.left}
                  x2={CHART_WIDTH - PADDING.right}
                  y1={y}
                  y2={y}
                  className="stroke-border"
                  strokeWidth="1"
                />
                <text
                  x={PADDING.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-[10px]"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-chart-1"
          />

          {startLabel ? (
            <text
              x={PADDING.left}
              y={CHART_HEIGHT - 8}
              className="fill-muted-foreground text-[10px]"
            >
              {formatAxisDate(startLabel)}
            </text>
          ) : null}

          {endLabel ? (
            <text
              x={CHART_WIDTH - PADDING.right}
              y={CHART_HEIGHT - 8}
              textAnchor="end"
              className="fill-muted-foreground text-[10px]"
            >
              {formatAxisDate(endLabel)}
            </text>
          ) : null}
        </svg>
      </div>

      <p
        className={cn(
          "mt-3 text-xs text-muted-foreground",
          data.source === "neutral-baseline" && "italic",
        )}
        data-testid="probability-chart-source"
      >
        {data.source === "positions"
          ? "Current Yes chance computed from aggregate market positions."
          : "Neutral 50% baseline — no Yes/No position activity available yet."}
      </p>
    </section>
  );
}
