<script lang="ts">
  import * as Card from "$lib/components/ui/card";
  import {
    CurrencyInput,
    LeverageSlider,
    PositionToggle,
    ResultsPanel,
  } from "$lib/components/calculator";
  import {
    type PositionType,
    calculatorSchema,
    calculate,
  } from "$lib/calculator";

  // ── State ──────────────────────────────────────────
  let positionType = $state<PositionType>("long");
  let entryPriceStr = $state("");
  let takeProfitStr = $state("");
  let stopLossStr = $state("");
  let marginStr = $state("100");
  let leverage = $state([25]);

  // ── Parsed values ──────────────────────────────────
  let margin = $derived(parseFloat(marginStr));
  let entryPrice = $derived(parseFloat(entryPriceStr));
  let takeProfit = $derived(parseFloat(takeProfitStr));
  let stopLoss = $derived(parseFloat(stopLossStr));

  // ── Validation ─────────────────────────────────────
  let validation = $derived(
    calculatorSchema.safeParse({
      margin,
      leverage: leverage[0],
      entryPrice,
      takeProfit,
      stopLoss,
    })
  );

  let hasAnyInput = $derived(
    !!(entryPriceStr || takeProfitStr || stopLossStr)
  );

  // ── Derived results ────────────────────────────────
  let results = $derived(
    calculate({
      entryPrice,
      takeProfit,
      stopLoss,
      margin,
      leverage: leverage[0],
      positionType,
    })
  );
</script>

<svelte:head>
  <title>Crypto Futures Calculator</title>
  <meta name="description" content="Calculate your potential profit, risk, and ROI for crypto futures trades." />
</svelte:head>

<div class="max-w-4xl mx-auto space-y-6">
  <!-- Header -->
  <div class="mb-8 text-center md:text-left">
    <h1 class="text-3xl font-bold tracking-tight mb-1">Crypto Futures Calculator</h1>
    <p class="text-muted-foreground">Calculate your potential profit, risk, and ROI easily.</p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Input Panel -->
    <Card.Root class="lg:col-span-7 bg-surface/80 border-border backdrop-blur-sm">
      <Card.Header class="pb-4">
        <PositionToggle bind:value={positionType} />
      </Card.Header>
      <Card.Content class="space-y-8">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CurrencyInput label="Entry Price (USD)" bind:value={entryPriceStr} />
          <CurrencyInput label="Margin (USD)" bind:value={marginStr} step="0.01" placeholder="100.00" />
          <CurrencyInput label="Take Profit (USD)" bind:value={takeProfitStr} />
          <CurrencyInput label="Stop Loss (USD)" bind:value={stopLossStr} optional />
        </div>

        <LeverageSlider bind:value={leverage} />

        {#if !validation.success && hasAnyInput}
          <div class="text-sm text-loss bg-loss-muted p-4 rounded-lg border border-loss/20">
            <ul class="list-disc pl-4 space-y-1">
              {#each validation.error.issues as err}
                <li>{err.message}</li>
              {/each}
            </ul>
          </div>
        {/if}
      </Card.Content>
    </Card.Root>

    <!-- Output Panel -->
    <div class="lg:col-span-5">
      <ResultsPanel {results} {positionType} />
    </div>
  </div>
</div>
