<script lang="ts">
  import { page } from "$app/stores";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Search, Wallet, Settings, ChevronDown } from "@lucide/svelte";

  const navLinks = [
    { label: "Futures", href: "/" },
    { label: "Position Size", href: "/position-size" },
    { label: "Trading Simulation", href: "/trading-simulation" },
  ];
</script>

<nav class="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
  <div class="max-w-7xl mx-auto flex items-center justify-between h-14 px-4">
    <!-- Left: Logo + Nav Links -->
    <div class="flex items-center gap-1">
      <!-- Logo -->
      <a href="/" class="flex items-center gap-2 mr-4">
        <div class="size-7 rounded-full bg-gradient-to-br from-profit to-emerald-400 flex items-center justify-center">
          <span class="text-xs font-black text-black">C</span>
        </div>
        <span class="text-foreground font-bold text-lg hidden sm:inline">CryptoCalc</span>
      </a>

      <!-- Desktop Nav -->
      <div class="hidden md:flex items-center gap-0.5">
        {#each navLinks as link}
          <Button
            href={link.href}
            variant="ghost"
            size="sm"
            class="text-sm font-medium px-3 {$page.url.pathname === link.href
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground'} transition-colors"
          >
            {link.label}
          </Button>
        {/each}
      </div>
    </div>

    <!-- Right: Search + Actions -->
    <div class="flex items-center gap-2">
      <!-- Search -->
      <div class="relative hidden lg:block">
        <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
        <Input
          placeholder="Search anything"
          class="pl-8 h-8 w-48 bg-surface-alt border-border text-sm font-mono"
          disabled
        />
      </div>

      <Button variant="outline" size="sm" class="hidden sm:flex gap-1.5 h-8 border-border bg-surface-alt text-muted-foreground text-xs">
        <Settings class="size-3.5" />
      </Button>

      <Button size="sm" class="h-8 bg-profit hover:bg-profit/90 text-black font-semibold text-xs gap-1.5">
        <Wallet class="size-3.5" />
        Connect
      </Button>
    </div>
  </div>
</nav>
