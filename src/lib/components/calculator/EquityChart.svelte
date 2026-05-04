<script lang="ts">
  import { Tween } from "svelte/motion";
  import { cubicOut } from "svelte/easing";
  import type { TradeResult } from "$lib/simulator";
  import { formatUSD } from "$lib/simulator";

  interface Props {
    trades: TradeResult[];
    initialCapital: number;
  }

  let { trades, initialCapital }: Props = $props();

  // ── Chart dimensions ───────────────────────────────
  let containerEl: HTMLDivElement;
  let width = $state(800);
  let height = $state(350);

  const padding = { top: 20, right: 16, bottom: 32, left: 60 };

  // ── Derived data ───────────────────────────────────
  let equityPoints = $derived([initialCapital, ...trades.map((t) => t.equityAfter)]);
  let minEq = $derived(Math.min(...equityPoints) * 0.95);
  let maxEq = $derived(Math.max(...equityPoints) * 1.05);
  let rangeEq = $derived(maxEq - minEq || 1);

  let chartW = $derived(width - padding.left - padding.right);
  let chartH = $derived(height - padding.top - padding.bottom);

  // ── Coordinate helpers ─────────────────────────────
  function toX(i: number) {
    return padding.left + (i / Math.max(equityPoints.length - 1, 1)) * chartW;
  }
  function toY(val: number) {
    return padding.top + chartH - ((val - minEq) / rangeEq) * chartH;
  }

  // ── SVG Path ───────────────────────────────────────
  let linePath = $derived.by(() => {
    if (equityPoints.length < 2) return "";
    return equityPoints
      .map((val, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(2)} ${toY(val).toFixed(2)}`)
      .join(" ");
  });

  let areaPath = $derived.by(() => {
    if (equityPoints.length < 2) return "";
    const bottom = padding.top + chartH;
    const points = equityPoints
      .map((val, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(2)} ${toY(val).toFixed(2)}`)
      .join(" ");
    return `${points} L ${toX(equityPoints.length - 1).toFixed(2)} ${bottom} L ${toX(0).toFixed(2)} ${bottom} Z`;
  });

  // ── Svelte Motion animation ────────────────────────
  let progress = new Tween(0, { duration: 1200, easing: cubicOut });

  // Trigger animation whenever trades change
  $effect(() => {
    if (trades.length > 0) {
      progress.set(0, { duration: 0 });
      // Use tick to ensure reset is applied before animating
      requestAnimationFrame(() => {
        progress.set(1);
      });
    }
  });

  let pathLength = $derived(
    equityPoints.length > 1
      ? equityPoints.reduce((acc, _, i) => {
          if (i === 0) return 0;
          const dx = toX(i) - toX(i - 1);
          const dy = toY(equityPoints[i]) - toY(equityPoints[i - 1]);
          return acc + Math.sqrt(dx * dx + dy * dy);
        }, 0)
      : 1000
  );

  // ── Grid lines ─────────────────────────────────────
  let gridLines = $derived.by(() => {
    const count = 5;
    const lines = [];
    for (let i = 0; i <= count; i++) {
      const val = maxEq - (rangeEq / count) * i;
      const y = toY(val);
      lines.push({ y, label: `$${val.toFixed(0)}` });
    }
    return lines;
  });

  // ── X-axis labels ──────────────────────────────────
  let xLabels = $derived.by(() => {
    const count = Math.min(6, equityPoints.length);
    const labels = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.round((i / (count - 1)) * (equityPoints.length - 1));
      labels.push({ x: toX(idx), label: `#${idx}` });
    }
    return labels;
  });

  // ── Tooltip ────────────────────────────────────────
  let hoveredTrade = $state<{ trade: TradeResult; x: number; y: number } | null>(null);

  function handleMouseMove(e: MouseEvent) {
    if (!containerEl || equityPoints.length < 2) return;
    const rect = containerEl.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const relX = mouseX - padding.left;
    const idx = Math.round((relX / chartW) * (equityPoints.length - 1));

    if (idx >= 1 && idx < equityPoints.length) {
      hoveredTrade = {
        trade: trades[idx - 1],
        x: toX(idx),
        y: toY(equityPoints[idx]),
      };
    } else {
      hoveredTrade = null;
    }
  }

  // ── Resize observer ────────────────────────────────
  $effect(() => {
    if (!containerEl) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = entry.contentRect.width;
        height = Math.max(entry.contentRect.height, 280);
      }
    });
    observer.observe(containerEl);
    return () => observer.disconnect();
  });

  let isProfitable = $derived(
    equityPoints.length > 1 && equityPoints[equityPoints.length - 1] >= initialCapital
  );
</script>

<div
  class="relative w-full h-[300px] md:h-[380px]"
  bind:this={containerEl}
  role="img"
  aria-label="Equity curve chart"
  onmousemove={handleMouseMove}
  onmouseleave={() => (hoveredTrade = null)}
>
  <svg class="w-full h-full" viewBox="0 0 {width} {height}" preserveAspectRatio="none">
    <defs>
      <!-- Gradient for area fill -->
      <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
        {#if isProfitable}
          <stop offset="0%" stop-color="oklch(0.723 0.219 149.579)" stop-opacity="0.3" />
          <stop offset="100%" stop-color="oklch(0.723 0.219 149.579)" stop-opacity="0.02" />
        {:else}
          <stop offset="0%" stop-color="oklch(0.637 0.237 25.331)" stop-opacity="0.3" />
          <stop offset="100%" stop-color="oklch(0.637 0.237 25.331)" stop-opacity="0.02" />
        {/if}
      </linearGradient>

      <!-- Glow filter for line -->
      <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- Grid lines -->
    {#each gridLines as line}
      <line
        x1={padding.left}
        y1={line.y}
        x2={width - padding.right}
        y2={line.y}
        stroke="oklch(1 0 0 / 6%)"
        stroke-dasharray="4 4"
        stroke-width="1"
      />
      <text
        x={padding.left - 8}
        y={line.y + 4}
        text-anchor="end"
        fill="oklch(0.708 0 0)"
        font-size="10"
        font-family="'Geist Variable', monospace"
      >
        {line.label}
      </text>
    {/each}

    <!-- X-axis labels -->
    {#each xLabels as label}
      <text
        x={label.x}
        y={height - 6}
        text-anchor="middle"
        fill="oklch(0.708 0 0)"
        font-size="10"
        font-family="'Geist Variable', monospace"
      >
        {label.label}
      </text>
    {/each}

    <!-- Initial capital reference line -->
    <line
      x1={padding.left}
      y1={toY(initialCapital)}
      x2={width - padding.right}
      y2={toY(initialCapital)}
      stroke="oklch(0.708 0 0 / 25%)"
      stroke-dasharray="6 4"
      stroke-width="1"
    />

    {#if equityPoints.length > 1}
      <!-- Area fill (animated via opacity) -->
      <path
        d={areaPath}
        fill="url(#equityGrad)"
        opacity={progress.current}
      />

      <!-- Equity line with stroke-dashoffset animation -->
      <path
        d={linePath}
        fill="none"
        stroke={isProfitable ? "oklch(0.723 0.219 149.579)" : "oklch(0.637 0.237 25.331)"}
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
        stroke-dasharray={pathLength}
        stroke-dashoffset={pathLength * (1 - progress.current)}
        filter="url(#lineGlow)"
      />

      <!-- Trade dots (appear after line draws) -->
      {#each trades as trade, i}
        {@const cx = toX(i + 1)}
        {@const cy = toY(equityPoints[i + 1])}
        {@const dotProgress = Math.max(0, Math.min(1, (progress.current - (i / trades.length) * 0.8) / 0.2))}
        <circle
          {cx}
          {cy}
          r={3 * dotProgress}
          fill={trade.isWin ? "oklch(0.723 0.219 149.579)" : "oklch(0.637 0.237 25.331)"}
          opacity={dotProgress}
        />
      {/each}

      <!-- Hover crosshair -->
      {#if hoveredTrade}
        <line
          x1={hoveredTrade.x}
          y1={padding.top}
          x2={hoveredTrade.x}
          y2={padding.top + chartH}
          stroke="oklch(1 0 0 / 15%)"
          stroke-width="1"
          stroke-dasharray="3 3"
        />
        <line
          x1={padding.left}
          y1={hoveredTrade.y}
          x2={width - padding.right}
          y2={hoveredTrade.y}
          stroke="oklch(1 0 0 / 15%)"
          stroke-width="1"
          stroke-dasharray="3 3"
        />
        <circle
          cx={hoveredTrade.x}
          cy={hoveredTrade.y}
          r="6"
          fill={hoveredTrade.trade.isWin ? "oklch(0.723 0.219 149.579)" : "oklch(0.637 0.237 25.331)"}
          stroke="oklch(0.205 0 0)"
          stroke-width="2"
        />
      {/if}
    {/if}
  </svg>

  <!-- Tooltip -->
  {#if hoveredTrade}
    <div
      class="absolute z-20 pointer-events-none bg-surface-elevated/95 border border-border rounded-lg px-3 py-2.5 text-xs shadow-xl backdrop-blur-md"
      style="left: {Math.min(hoveredTrade.x + 12, width - 180)}px; top: {Math.max(hoveredTrade.y - 60, 8)}px;"
    >
      <div class="font-semibold text-foreground mb-1">
        Trade #{hoveredTrade.trade.tradeNumber}
      </div>
      <div class="flex items-center gap-1.5">
        <span class="size-2 rounded-full {hoveredTrade.trade.isWin ? 'bg-profit' : 'bg-loss'}"></span>
        <span class="{hoveredTrade.trade.isWin ? 'text-profit' : 'text-loss'} font-mono font-semibold">
          {hoveredTrade.trade.isWin ? "WIN" : "LOSS"}
          {hoveredTrade.trade.pnl >= 0 ? "+" : ""}{hoveredTrade.trade.pnl.toFixed(2)}
        </span>
      </div>
      <div class="text-muted-foreground mt-1">
        Equity: <span class="text-foreground font-mono">{formatUSD(hoveredTrade.trade.equityAfter)}</span>
      </div>
      <div class="text-muted-foreground">
        DD: <span class="text-loss font-mono">-{hoveredTrade.trade.drawdownPct.toFixed(2)}%</span>
      </div>
    </div>
  {/if}
</div>
