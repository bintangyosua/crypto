<script lang="ts">
  import * as Card from "$lib/components/ui/card";
  import {
    CurrencyInput,
    LeverageSlider,
    PositionToggle,
    PositionResultsPanel,
  } from "$lib/components/calculator";
  import {
    type PositionType,
    type RiskType,
    positionCalculatorSchema,
    calculatePosition,
  } from "$lib/calculator-position";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Button } from "$lib/components/ui/button";

  // ── State ──────────────────────────────────────────
  let positionType = $state<PositionType>("long");
  let riskType = $state<RiskType>("percentage");
  let entryPriceStr = $state("");
  let takeProfitStr = $state("");
  let stopLossStr = $state("");
  let accountBalanceStr = $state("1000");
  let riskValueStr = $state("1");
  let leverage = $state([25]);

  // ── Parsed values ──────────────────────────────────
  let accountBalance = $derived(parseFloat(accountBalanceStr));
  let riskValue = $derived(parseFloat(riskValueStr));
  let entryPrice = $derived(parseFloat(entryPriceStr));
  let takeProfit = $derived(parseFloat(takeProfitStr));
  let stopLoss = $derived(parseFloat(stopLossStr));

  // ── Validation ─────────────────────────────────────
  let validation = $derived(
    positionCalculatorSchema.safeParse({
      accountBalance,
      riskValue,
      leverage: leverage[0],
      entryPrice,
      stopLoss,
      takeProfit: isNaN(takeProfit) ? undefined : takeProfit,
    })
  );

  let hasAnyInput = $derived(
    !!(entryPriceStr || stopLossStr || takeProfitStr)
  );

  // ── Derived results ────────────────────────────────
  let results = $derived(
    calculatePosition({
      accountBalance: isNaN(accountBalance) ? 0 : accountBalance,
      riskValue: isNaN(riskValue) ? 0 : riskValue,
      riskType,
      entryPrice: isNaN(entryPrice) ? 0 : entryPrice,
      takeProfit: isNaN(takeProfit) ? undefined : takeProfit,
      stopLoss: isNaN(stopLoss) ? 0 : stopLoss,
      leverage: leverage[0],
      positionType,
    })
  );

  function switchRiskType(type: RiskType) {
    riskType = type;
    riskValueStr = type === "percentage" ? "1" : "10";
  }
</script>

<svelte:head>
  <title>Position Size Calculator</title>
  <meta name="description" content="Calculate your position size, risk, and potential profit for crypto futures trades." />
</svelte:head>

<div class="max-w-4xl mx-auto space-y-6">
  <!-- Header -->
  <div class="mb-8 text-center md:text-left">
    <h1 class="text-3xl font-bold tracking-tight mb-1">Position Size Calculator</h1>
    <p class="text-muted-foreground">Calculate your position size, risk, and potential profit based on your account balance.</p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
    <!-- Input Panel -->
    <Card.Root class="lg:col-span-7 bg-surface/80 border-border backdrop-blur-sm">
      <Card.Header class="pb-4">
        <PositionToggle bind:value={positionType} />
      </Card.Header>
      <Card.Content class="space-y-8">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CurrencyInput label="Account Balance (USD)" bind:value={accountBalanceStr} placeholder="1000.00" />
          
          <!-- Risk Input with Type Toggle -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                Risk
              </Label>
              <div class="flex items-center bg-surface-alt rounded-md p-0.5 border border-border">
                <button
                  class="px-2.5 py-0.5 text-xs font-semibold rounded transition-all {riskType === 'percentage'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'}"
                  onclick={() => switchRiskType("percentage")}
                >
                  %
                </button>
                <button
                  class="px-2.5 py-0.5 text-xs font-semibold rounded transition-all {riskType === 'currency'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'}"
                  onclick={() => switchRiskType("currency")}
                >
                  $
                </button>
              </div>
            </div>
            <div class="relative">
              {#if riskType === "currency"}
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-sm font-mono">$</span>
              {/if}
              <Input
                type="number"
                placeholder={riskType === "percentage" ? "1.0" : "10.00"}
                bind:value={riskValueStr}
                step={riskType === "percentage" ? "0.1" : "1"}
                min="0"
                max={riskType === "percentage" ? "100" : undefined}
                class="{riskType === 'currency' ? 'pl-7' : 'pl-3'} pr-8 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
              />
              {#if riskType === "percentage"}
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-sm font-mono">%</span>
              {/if}
            </div>
          </div>

          <CurrencyInput label="Entry Price (USD)" bind:value={entryPriceStr} />
          <CurrencyInput label="Stop Loss (USD)" bind:value={stopLossStr} />
          <CurrencyInput label="Take Profit (USD)" bind:value={takeProfitStr} optional />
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
      <PositionResultsPanel {results} {positionType} />
    </div>
  </div>
</div>
