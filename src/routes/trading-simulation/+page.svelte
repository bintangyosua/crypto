<script lang="ts">
  import * as Card from "$lib/components/ui/card";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Button } from "$lib/components/ui/button";
  import { Separator } from "$lib/components/ui/separator";
  import { EquityChart, ResultRow } from "$lib/components/calculator";
  import {
    type SimulationParams,
    type SimulationResult,
    runSimulation,
    formatUSD,
    formatPct,
    formatNum,
  } from "$lib/simulator";
  import {
    Play,
    RotateCcw,
    Trophy,
    BarChart3,
    Target,
    ShieldAlert,
    Zap,
    TrendingUp,
    TrendingDown,
    CheckCircle,
    XCircle,
  } from "@lucide/svelte";

  // ── Input State ────────────────────────────────────
  let initialCapitalStr = $state("1000");
  let winrateStr = $state("55");
  let totalTradesStr = $state("100");
  let riskPerTradeStr = $state("1");
  let rewardRatioStr = $state("2");

  // ── Parsed values ──────────────────────────────────
  let initialCapital = $derived(parseFloat(initialCapitalStr));
  let winrate = $derived(parseFloat(winrateStr));
  let totalTrades = $derived(parseInt(totalTradesStr));
  let riskPerTrade = $derived(parseFloat(riskPerTradeStr));
  let rewardRatio = $derived(parseFloat(rewardRatioStr));

  // ── Simulation State ───────────────────────────────
  let result = $state<SimulationResult | null>(null);
  let isRunning = $state(false);
  let runCount = $state(0);

  // ── Validation ─────────────────────────────────────
  let isValid = $derived(
    !isNaN(initialCapital) &&
      initialCapital > 0 &&
      !isNaN(winrate) &&
      winrate >= 0 &&
      winrate <= 100 &&
      !isNaN(totalTrades) &&
      totalTrades > 0 &&
      totalTrades <= 10000 &&
      !isNaN(riskPerTrade) &&
      riskPerTrade > 0 &&
      riskPerTrade <= 100 &&
      !isNaN(rewardRatio) &&
      rewardRatio > 0
  );

  // ── Run simulation ─────────────────────────────────
  function simulate() {
    if (!isValid) return;
    isRunning = true;

    setTimeout(() => {
      const params: SimulationParams = {
        initialCapital,
        winrate,
        totalTrades,
        riskPerTrade,
        rewardRatio,
      };
      result = runSimulation(params);
      runCount++;
      isRunning = false;
    }, 300);
  }

  // ── Derived display values ─────────────────────────
  let pnlColorClass = $derived(
    result
      ? result.totalPnl > 0
        ? "text-profit"
        : result.totalPnl < 0
          ? "text-loss"
          : "text-foreground"
      : "text-foreground"
  );
  let pnlBgClass = $derived(
    result
      ? result.totalPnl > 0
        ? "bg-profit-muted"
        : result.totalPnl < 0
          ? "bg-loss-muted"
          : "bg-surface-elevated"
      : "bg-surface-elevated"
  );
</script>

<svelte:head>
  <title>Trading Simulation — CryptoCalc</title>
  <meta
    name="description"
    content="Simulasikan strategi trading Anda dengan parameter risk management untuk melihat potensi hasil dan statistik performa."
  />
</svelte:head>

<div class="max-w-6xl mx-auto space-y-6">
  <!-- Header -->
  <div class="mb-8 text-center md:text-left">
    <h1 class="text-3xl font-bold tracking-tight mb-1">Trading Simulation</h1>
    <p class="text-muted-foreground">
      Simulate your trading strategy and see potential results based on consistent risk management.
    </p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- ═══ Input Panel (col-span-4, sticky sidebar) ═══ -->
    <div class="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
      <Card.Root class="bg-surface/80 border-border backdrop-blur-sm">
        <Card.Header class="pb-4">
          <Card.Title class="text-foreground flex items-center gap-2">
            <Target class="size-5 text-profit" />
            Simulation Parameters
          </Card.Title>
          <Card.Description class="text-muted-foreground">
            Enter your trading strategy parameters
          </Card.Description>
        </Card.Header>
        <Card.Content class="space-y-6">
          <div class="space-y-4">
            <!-- Initial Capital -->
            <div class="space-y-2">
              <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Initial Capital
              </Label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-sm font-mono">$</span>
                <Input
                  type="number"
                  placeholder="1000"
                  bind:value={initialCapitalStr}
                  step="100"
                  min="1"
                  class="pl-7 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
                />
              </div>
            </div>

            <!-- Winrate -->
            <div class="space-y-2">
              <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Winrate
              </Label>
              <div class="relative">
                <Input
                  type="number"
                  placeholder="55"
                  bind:value={winrateStr}
                  step="1"
                  min="0"
                  max="100"
                  class="pr-8 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-sm font-mono">%</span>
              </div>
            </div>

            <!-- Total Trades -->
            <div class="space-y-2">
              <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Total Trades
              </Label>
              <div class="relative">
                <Input
                  type="number"
                  placeholder="100"
                  bind:value={totalTradesStr}
                  step="10"
                  min="1"
                  max="10000"
                  class="pr-14 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-xs font-mono">trades</span>
              </div>
            </div>

            <!-- Risk per Trade -->
            <div class="space-y-2">
              <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Risk per Trade
              </Label>
              <div class="relative">
                <Input
                  type="number"
                  placeholder="1"
                  bind:value={riskPerTradeStr}
                  step="0.5"
                  min="0.1"
                  max="100"
                  class="pr-8 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-sm font-mono">%</span>
              </div>
            </div>

            <!-- Risk to Reward Ratio -->
            <div class="space-y-2">
              <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Risk to Reward Ratio
              </Label>
              <div class="flex items-center gap-2">
                <div class="w-16 h-9 flex items-center justify-center rounded-md bg-surface-alt border border-border text-foreground font-mono text-sm">
                  1
                </div>
                <span class="text-muted-foreground font-bold">:</span>
                <Input
                  type="number"
                  placeholder="2"
                  bind:value={rewardRatioStr}
                  step="0.5"
                  min="0.1"
                  class="flex-1 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
                />
              </div>
            </div>
          </div>

          <!-- Action Button -->
          <div class="flex gap-3 pt-2">
            <Button
              onclick={simulate}
              disabled={!isValid || isRunning}
              class="flex-1 h-11 bg-profit hover:bg-profit/90 text-black font-semibold gap-2 transition-all duration-200 {isRunning ? 'animate-pulse' : ''}"
            >
              {#if isRunning}
                <div class="size-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                Simulating...
              {:else}
                <Play class="size-4" />
                {result ? "Rerun Simulation" : "Run Simulation"}
              {/if}
            </Button>

            {#if result}
              <Button
                onclick={simulate}
                variant="outline"
                disabled={isRunning}
                class="h-11 border-border bg-surface-alt hover:bg-surface-elevated gap-2"
              >
                <RotateCcw class="size-4" />
              </Button>
            {/if}
          </div>

          {#if runCount > 0}
            <p class="text-xs text-muted-foreground text-center">
              Simulation #{runCount} • Each run produces different random results
            </p>
          {/if}
        </Card.Content>
      </Card.Root>
    </div>

    <!-- ═══ Results Panel (col-span-8, Main Content Area) ═══ -->
    <div class="lg:col-span-8 space-y-6">
      {#if result}
        <!-- Top Stats Row: Hero PNL + Verdict -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- Hero PNL (span 2) -->
          <div class="md:col-span-2 bg-surface border border-border rounded-xl p-6 flex flex-col justify-center items-center relative overflow-hidden shadow-inner">
            <div class="absolute inset-0 opacity-[0.03] {result.isProfitable ? 'bg-profit' : 'bg-loss'} blur-3xl"></div>
            <span class="text-sm text-muted-foreground font-medium relative z-10">Final Equity</span>
            <span class="text-4xl md:text-5xl font-bold tracking-tighter transition-all duration-300 {pnlColorClass} relative z-10 mt-1 mb-2">
              {formatUSD(result.finalEquity)}
            </span>
            <span class="text-sm font-semibold px-4 py-1 rounded-full transition-all duration-300 {pnlColorClass} {pnlBgClass} relative z-10">
              {result.totalPnl >= 0 ? "+" : ""}{formatUSD(result.totalPnl)} ({formatPct(result.totalPnlPct)})
            </span>
          </div>

          <!-- Verdict Card (span 1) -->
          <div class="md:col-span-1 bg-surface border border-border rounded-xl p-6 flex flex-col justify-center items-center text-center gap-3">
            {#if result.isProfitable}
              <div class="size-12 rounded-full bg-profit/10 flex items-center justify-center">
                <CheckCircle class="size-6 text-profit" />
              </div>
              <span class="text-sm font-semibold text-profit">Profitable Strategy</span>
            {:else}
              <div class="size-12 rounded-full bg-loss/10 flex items-center justify-center">
                <XCircle class="size-6 text-loss" />
              </div>
              <span class="text-sm font-semibold text-loss">Unprofitable Strategy</span>
            {/if}
          </div>
        </div>

        <!-- Summary Mini Cards Row -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="flex flex-col items-center text-center p-4 rounded-xl bg-surface border border-border">
            <TrendingUp class="size-4 text-muted-foreground mb-2" />
            <span class="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Growth</span>
            <span class="text-lg font-bold font-mono {pnlColorClass}">{formatPct(result.growthPct)}</span>
          </div>
          <div class="flex flex-col items-center text-center p-4 rounded-xl bg-surface border border-border">
            <ShieldAlert class="size-4 text-muted-foreground mb-2" />
            <span class="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Max Drawdown</span>
            <span class="text-lg font-bold font-mono text-loss">-{result.maxDrawdownPct.toFixed(2)}%</span>
          </div>
          <div class="flex flex-col items-center text-center p-4 rounded-xl bg-surface border border-border">
            <Zap class="size-4 text-muted-foreground mb-2" />
            <span class="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Profit Factor</span>
            <span class="text-lg font-bold font-mono {result.profitFactor >= 1 ? 'text-profit' : 'text-loss'}">
              {result.profitFactor === Infinity ? "∞" : formatNum(result.profitFactor)}
            </span>
          </div>
          <div class="flex flex-col items-center text-center p-4 rounded-xl bg-surface border border-border">
            <Trophy class="size-4 text-muted-foreground mb-2" />
            <span class="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Peak Equity</span>
            <span class="text-lg font-bold font-mono text-foreground">{formatUSD(result.peakEquity)}</span>
          </div>
        </div>

        <!-- Equity Curve Chart -->
        <Card.Root class="bg-surface border-border">
          <Card.Header>
            <div class="flex items-center justify-between">
              <div>
                <Card.Title class="text-foreground flex items-center gap-2">
                  <BarChart3 class="size-5 text-chart-1" />
                  Equity Curve
                </Card.Title>
                <Card.Description class="text-muted-foreground">
                  Equity growth from trade #1 to #{result.trades.length}
                </Card.Description>
              </div>
              <div class="flex items-center gap-4 text-xs text-muted-foreground">
                <div class="flex items-center gap-1.5">
                  <div class="size-2 rounded-full bg-profit"></div>
                  Win
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="size-2 rounded-full bg-loss"></div>
                  Loss
                </div>
              </div>
            </div>
          </Card.Header>
          <Card.Content>
            <EquityChart trades={result.trades} {initialCapital} />
          </Card.Content>
        </Card.Root>

        <!-- Detailed Statistics -->
        <Card.Root class="bg-surface border-border">
          <Card.Header>
            <Card.Title class="text-foreground text-sm font-semibold uppercase tracking-wide">
              Detailed Statistics
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-1">
              <div class="space-y-1">
                <ResultRow
                  label="Win / Loss"
                  value="{result.winCount}W / {result.lossCount}L"
                />
                <ResultRow
                  label="Actual Winrate"
                  value="{result.actualWinrate.toFixed(1)}%"
                  variant={result.actualWinrate >= 50 ? "profit" : "loss"}
                />
                <ResultRow
                  label="Win Streak"
                  value="{result.maxWinStreak} trades"
                  variant="profit"
                />
                <ResultRow
                  label="Avg Win"
                  value="+{formatUSD(result.avgWin)}"
                  variant="profit"
                />
              </div>
              <div class="space-y-1">
                <ResultRow
                  label="Profit Factor"
                  value={result.profitFactor === Infinity ? "∞" : formatNum(result.profitFactor)}
                  variant={result.profitFactor >= 1 ? "profit" : "loss"}
                />
                <ResultRow
                  label="Max Drawdown"
                  value="-{result.maxDrawdownPct.toFixed(2)}%"
                  variant="loss"
                />
                <ResultRow
                  label="Lose Streak"
                  value="{result.maxLoseStreak} trades"
                  variant="loss"
                />
                <ResultRow
                  label="Avg Loss"
                  value="-{formatUSD(result.avgLoss)}"
                  variant="loss"
                />
              </div>
            </div>
          </Card.Content>
        </Card.Root>

      {:else}
        <!-- Empty State -->
        <Card.Root class="bg-surface border-border border-dashed flex flex-col items-center justify-center h-[calc(100vh-20rem)] min-h-[400px]">
          <Card.Content class="flex flex-col items-center text-center py-16 px-6">
            <div class="size-16 rounded-2xl bg-surface-alt border border-border flex items-center justify-center mb-5">
              <BarChart3 class="size-8 text-muted-foreground/50" />
            </div>
            <h3 class="text-base font-semibold text-foreground mb-2">No Simulation Run</h3>
            <p class="text-sm text-muted-foreground max-w-xs">
              Fill in the parameters on the left, then click
              <span class="font-semibold text-profit">"Run Simulation"</span>
              to see the results.
            </p>
          </Card.Content>
        </Card.Root>
      {/if}
    </div>
  </div>
</div>
