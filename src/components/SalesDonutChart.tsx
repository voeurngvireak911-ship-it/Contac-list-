import React, { useMemo, useState } from 'react';
import { Layers, MapPin, Package, PieChart, Users } from 'lucide-react';
import { Translations } from '../lib/i18n';
import { SaleRecord } from '../lib/validation';

export type DonutDimension = 'category' | 'location' | 'customer' | 'products';

interface SalesDonutChartProps {
  sales: SaleRecord[];
  t: Translations;
  exchangeRate?: number;
  displayCurrency?: 'KHR' | 'USD';
}

const SLICE_COLORS = [
  '#8B5CF6', // Violet
  '#1D56A3', // Deep Blue
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#10B981', // Emerald
  '#06B6D4', // Cyan
  '#EF4444', // Red
  '#6366F1', // Indigo
] as const;

const DEFAULT_KHR_PER_USD = 4100;

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatKhr(usd: number, rate: number): string {
  const khr = Math.round(usd * rate);
  return `${khr.toLocaleString('en-US')} ៛`;
}

export function SalesDonutChart({
  sales,
  t,
  exchangeRate = DEFAULT_KHR_PER_USD,
  displayCurrency = 'KHR',
}: SalesDonutChartProps) {
  const formatPrimary = (usd: number) =>
    displayCurrency === 'KHR' ? formatKhr(usd, exchangeRate) : formatUsd(usd);
  const formatSecondary = (usd: number) =>
    displayCurrency === 'KHR' ? formatUsd(usd) : formatKhr(usd, exchangeRate);
  const [dimension, setDimension] = useState<DonutDimension>('category');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; revenue: number; units: number; orders: number }>();

    for (const sale of sales) {
      let key = '';
      if (dimension === 'category') {
        key = sale.category.trim();
      } else if (dimension === 'location') {
        key = sale.location.trim();
      } else if (dimension === 'customer') {
        key = sale.customerName.trim() || t.sales.walkInCustomer;
      } else {
        key = sale.productName.trim();
      }
      if (!key) continue;

      const existing = map.get(key) ?? {
        label: key,
        revenue: 0,
        units: 0,
        orders: 0,
      };
      existing.revenue += sale.totalAmount;
      existing.units += sale.quantity;
      existing.orders += 1;
      map.set(key, existing);
    }

    const sorted = Array.from(map.values()).sort(
      (a, b) => b.revenue - a.revenue || b.units - a.units
    );

    const totalRevenue = sorted.reduce((sum, item) => sum + item.revenue, 0);
    const totalUnits = sorted.reduce((sum, item) => sum + item.units, 0);
    const useRevenue = totalRevenue > 0;
    const denominator = useRevenue ? totalRevenue : Math.max(totalUnits, 1);

    const slices = sorted.map((item, idx) => {
      const weight = useRevenue ? item.revenue : item.units;
      const pct = (weight / denominator) * 100;
      return {
        ...item,
        pct,
        color: SLICE_COLORS[idx % SLICE_COLORS.length],
      };
    });

    return {
      slices,
      totalRevenue,
      totalUnits,
    };
  }, [sales, dimension, t.sales.walkInCustomer]);

  const tabs: Array<{
    key: DonutDimension;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'category', label: t.sales.tabCategory, Icon: Layers },
    { key: 'location', label: t.sales.tabLocation, Icon: MapPin },
    { key: 'customer', label: t.sales.tabCustomer, Icon: Users },
    { key: 'products', label: t.sales.tabProducts, Icon: Package },
  ];

  // SVG Donut Geometry
  const size = 244;
  const center = size / 2;
  const radius = 88;
  const strokeWidth = 36;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    let offset = 0;
    return grouped.slices.map((slice, idx) => {
      const fraction = Math.max(0, slice.pct / 100);
      const length = fraction * circumference;
      const seg = {
        ...slice,
        index: idx,
        length,
        offset,
      };
      offset += length;
      return seg;
    });
  }, [grouped.slices, circumference]);

  const activeSlice =
    activeIndex !== null && segments[activeIndex] ? segments[activeIndex] : null;

  return (
    <section
      aria-label={t.sales.donutTitle}
      className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-2xl overflow-hidden"
    >
      {/* Card Header */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-700 dark:bg-blue-600 text-white flex items-center justify-center shrink-0">
            <PieChart className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                {t.sales.donutTitle}
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-700 bg-blue-50 border border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800 rounded-full whitespace-nowrap shrink-0">
                {t.sales.donutBadge}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.sales.donutSubtitle}</p>
          </div>
        </div>

        {/* Dimension Switcher Tabs */}
        <div
          role="tablist"
          aria-label={t.sales.donutTitle}
          className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1 p-1 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-xl w-full lg:w-auto"
        >
          {tabs.map(({ key, label, Icon }) => {
            const isSelected = dimension === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setDimension(key);
                  setActiveIndex(null);
                }}
                className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 text-xs font-medium rounded-lg transition-colors truncate sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-white text-blue-700 border border-slate-200/80 shadow-xs dark:bg-slate-700 dark:text-blue-300 dark:border-slate-600'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Donut Chart + Breakdown List */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: SVG Donut Chart */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-[244px] h-[244px] flex items-center justify-center">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="transform -rotate-90 overflow-visible"
              role="img"
              aria-label={t.sales.donutTitle}
            >
              {/* Background Track */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                className="stroke-slate-100 dark:stroke-slate-800"
                strokeWidth={strokeWidth}
              />

              {segments.map((seg) => {
                const isActive = activeIndex === seg.index;
                const isDimmed = activeIndex !== null && !isActive;
                const dashArray =
                  segments.length === 1
                    ? `${circumference} 0`
                    : `${seg.length} ${Math.max(0, circumference - seg.length)}`;

                return (
                  <circle
                    key={seg.label}
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? strokeWidth + 5 : strokeWidth}
                    strokeDasharray={dashArray}
                    strokeDashoffset={-seg.offset}
                    opacity={isDimmed ? 0.38 : 1}
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setActiveIndex(seg.index)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onClick={() =>
                      setActiveIndex((prev) => (prev === seg.index ? null : seg.index))
                    }
                  />
                );
              })}
            </svg>

            {/* Center Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-8">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 max-w-[140px] truncate">
                {activeSlice
                  ? `${t.sales.itemPrefix[dimension]} ${activeSlice.label}`
                  : t.sales.donutTotalLabel}
              </span>
              <span className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5 leading-tight">
                {formatPrimary(activeSlice ? activeSlice.revenue : grouped.totalRevenue)}
              </span>
              <span className="text-xs font-medium font-mono tabular-nums text-blue-600 dark:text-blue-400 mt-0.5">
                ≈ {formatSecondary(activeSlice ? activeSlice.revenue : grouped.totalRevenue)}
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono tabular-nums">
                {activeSlice
                  ? `${activeSlice.pct.toFixed(1)}% · ${activeSlice.units} ${t.sales.unitsWord}`
                  : t.sales.distinctCount(grouped.slices.length, t.sales.dimLabels[dimension])}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 mt-4 text-center">{t.sales.donutHoverHint}</p>
        </div>

        {/* Right: Ranked Percentage Breakdown Cards */}
        <div className="lg:col-span-7 space-y-3 lg:max-h-[380px] lg:overflow-y-auto lg:pr-1">
          {segments.map((seg) => {
            const isActive = activeIndex === seg.index;
            return (
              <div
                key={seg.label}
                onMouseEnter={() => setActiveIndex(seg.index)}
                onMouseLeave={() => setActiveIndex(null)}
                onClick={() =>
                  setActiveIndex((prev) => (prev === seg.index ? null : seg.index))
                }
                className={`rounded-xl border px-3.5 sm:px-4 py-3 sm:py-3.5 transition-all cursor-pointer ${
                  isActive
                    ? 'border-blue-300 bg-blue-50/30 dark:border-blue-700 dark:bg-blue-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      <span className="font-medium text-slate-500 dark:text-slate-400 mr-1.5">
                        {t.sales.itemPrefix[dimension]}
                      </span>
                      {seg.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {formatPrimary(seg.revenue)}
                    </span>
                    <span
                      className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-bold font-mono tabular-nums text-white rounded-full min-w-[54px]"
                      style={{ backgroundColor: seg.color }}
                    >
                      {seg.pct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-2.5 h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(2, Math.min(100, seg.pct))}%`,
                      backgroundColor: seg.color,
                    }}
                  />
                </div>

                {/* Bottom Metadata Row */}
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    {t.sales.qtyLabel}:{' '}
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">{seg.units}</strong>{' '}
                    {t.sales.unitsWord} · {seg.orders} {t.sales.ordersWord}
                  </span>
                  <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    ≈ {formatSecondary(seg.revenue)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
