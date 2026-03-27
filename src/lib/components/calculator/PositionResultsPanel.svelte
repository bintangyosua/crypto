<script lang="ts">
  import * as Card from "$lib/components/ui/card";
  import ResultRow from "./ResultRow.svelte";
  import {
    type PositionCalculatorResults,
    type PositionType,
    formatCurrency,
    formatNumber,
  } from "$lib/calculator-position";

  interface Props {
    results: PositionCalculatorResults;
    positionType: PositionType;
  }

  let { results, positionType }: Props = $props();
</script>

<Card.Root class="bg-surface border-border flex flex-col">
  <Card.Header>
    <Card.Title class="text-foreground">Results</Card.Title>
    <Card.Description class="text-muted-foreground">Real-time calculations</Card.Description>
  </Card.Header>
  <Card.Content class="space-y-6 flex-1 flex flex-col">
    <!-- Hero -->
    <div class="p-6 rounded-xl bg-surface-alt border border-border flex flex-col items-center justify-center space-y-2 shadow-inner">
      <span class="text-sm text-muted-foreground font-medium">Position Size</span>
      <span class="text-4xl md:text-5xl font-bold tracking-tighter transition-all duration-300 text-foreground">
        {formatCurrency(results.positionSize)}
      </span>
      <span class="text-base font-semibold px-4 py-1.5 rounded-full mt-2 transition-all duration-300 text-muted-foreground bg-surface-elevated">
        Margin: {formatCurrency(results.requiredMargin)}
      </span>
    </div>

    <!-- Details -->
    <div class="space-y-0 flex-1">
      <ResultRow
        label="Risk Amount"
        value={formatCurrency(results.riskAmount)}
        variant="loss"
      />

      <ResultRow
        label="Potential Loss"
        value="-{formatCurrency(results.potentialLoss)}"
        variant="loss"
      />

      {#if results.potentialProfit !== null}
        <ResultRow
          label="Potential Profit"
          value={formatCurrency(results.potentialProfit)}
          variant="profit"
        />
      {/if}

      {#if results.liquidationPrice !== null}
        <ResultRow
          label="Est. Liquidation Price"
          value={formatCurrency(results.liquidationPrice)}
          variant="warning"
        />
      {/if}

      {#if results.rewardRatio !== null && !isNaN(results.rewardRatio) && isFinite(results.rewardRatio) && results.rewardRatio > 0}
        <ResultRow
          label="Risk / Reward"
          value="1 : {formatNumber(Math.abs(results.rewardRatio))}"
        />
      {/if}
    </div>
  </Card.Content>
</Card.Root>
