<script lang="ts">
  import { TrendingUp, TrendingDown } from "@lucide/svelte";

  const tickers = [
    { symbol: "BTC", price: "$67,432.18", change: "+2.41%", up: true },
    { symbol: "ETH", price: "$3,521.07", change: "+1.87%", up: true },
    { symbol: "SOL", price: "$148.32", change: "-0.54%", up: false },
    { symbol: "BNB", price: "$612.45", change: "+0.92%", up: true },
    { symbol: "XRP", price: "$0.6234", change: "-1.23%", up: false },
    { symbol: "DOGE", price: "$0.1647", change: "+5.12%", up: true },
  ];
</script>

<div class="border-b border-border/30 bg-surface-alt/50 overflow-hidden">
  <div class="flex items-center h-8 px-4 gap-6 text-xs font-mono animate-marquee whitespace-nowrap">
    {#each [...tickers, ...tickers] as ticker}
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="text-muted-foreground font-semibold">{ticker.symbol}</span>
        <span class="text-foreground">{ticker.price}</span>
        <span class="flex items-center gap-0.5 {ticker.up ? 'text-profit' : 'text-loss'}">
          {#if ticker.up}
            <TrendingUp class="size-3" />
          {:else}
            <TrendingDown class="size-3" />
          {/if}
          {ticker.change}
        </span>
      </div>
    {/each}
  </div>
</div>

<style>
  @keyframes marquee {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }

  .animate-marquee {
    animation: marquee 30s linear infinite;
    width: max-content;
  }

  .animate-marquee:hover {
    animation-play-state: paused;
  }
</style>
