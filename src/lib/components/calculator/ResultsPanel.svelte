<script lang="ts">
  import * as Card from "$lib/components/ui/card";
  import ResultRow from "./ResultRow.svelte";
  import {
    type CalculatorResults,
    type PositionType,
    formatCurrency,
    formatNumber,
  } from "$lib/calculator";

  interface Props {
    results: CalculatorResults;
    positionType: PositionType;
  }

  let { results, positionType }: Props = $props();

  let profitSign = $derived(results.profit > 0 ? "+" : "");
  let pnlColorClass = $derived(
    results.profit > 0 ? "text-profit" : results.profit < 0 ? "text-loss" : "text-foreground"
  );
  let pnlBgClass = $derived(
    results.profit > 0 ? "bg-profit-muted" : results.profit < 0 ? "bg-loss-muted" : "bg-surface-elevated"
  );
</script>

<Card.Root class="bg-surface border-border flex flex-col">
  <Card.Header>
    <Card.Title class="text-foreground">Results</Card.Title>
    <Card.Description class="text-muted-foreground">Real-time calculations</Card.Description>
  </Card.Header>
  <Card.Content class="space-y-6 flex-1 flex flex-col">
    <!-- PNL Hero -->
    <div class="p-6 rounded-xl bg-surface-alt border border-border flex flex-col items-center justify-center space-y-2 shadow-inner">
      <span class="text-sm text-muted-foreground font-medium">Estimated PNL</span>
      <span class="text-4xl md:text-5xl font-bold tracking-tighter transition-all duration-300 {pnlColorClass}">
        {profitSign}{formatCurrency(results.profit)}
      </span>
      <span class="text-base font-semibold px-4 py-1.5 rounded-full mt-2 transition-all duration-300 {pnlColorClass} {pnlBgClass}">
        {profitSign}{formatNumber(results.roi)}% ROI
      </span>
    </div>

    <!-- Details -->
    <div class="space-y-0 flex-1">
      <ResultRow label="Position Size" value={formatCurrency(results.positionSize)} />

      {#if results.liquidationPrice !== null}
        <ResultRow
          label="Est. Liquidation Price"
          value={formatCurrency(results.liquidationPrice)}
          variant="warning"
        />
      {/if}

      {#if results.risk !== null && !isNaN(results.risk)}
        <ResultRow
          label="Risk (Loss on SL)"
          value="-{formatCurrency(Math.abs(results.risk))}"
          variant="loss"
        />
      {/if}

      <ResultRow
        label="Reward (Profit on TP)"
        value={formatCurrency(results.reward)}
        variant="profit"
      />

      {#if results.rewardRatio !== null && !isNaN(results.rewardRatio) && isFinite(results.rewardRatio)}
        <ResultRow
          label="Risk / Reward"
          value="1 : {formatNumber(Math.abs(results.rewardRatio))}"
        />
      {/if}
    </div>
  </Card.Content>
</Card.Root>
