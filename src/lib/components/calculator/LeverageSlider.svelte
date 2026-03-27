<script lang="ts">
  import { Label } from "$lib/components/ui/label";
  import { Slider } from "$lib/components/ui/slider";
  import { Button } from "$lib/components/ui/button";

  interface Props {
    value: number[];
  }

  let { value = $bindable([10]) }: Props = $props();

  const presets = [1, 5, 10, 25, 50, 75, 100, 125];
</script>

<div class="space-y-4">
  <div class="flex items-center justify-between">
    <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Leverage</Label>
    <span class="text-foreground font-mono bg-surface-elevated px-3 py-1 rounded-md text-sm font-bold">
      {value[0]}x
    </span>
  </div>

  <Slider type="multiple" bind:value max={125} min={1} step={1} class="py-2" />

  <div class="flex flex-wrap gap-1.5">
    {#each presets as preset}
      <Button
        variant={value[0] === preset ? "default" : "outline"}
        size="sm"
        class="h-7 px-2.5 text-xs font-mono transition-all {value[0] === preset ? 'bg-primary text-primary-foreground' : 'bg-surface-alt border-border text-muted-foreground hover:text-foreground hover:bg-surface-elevated'}"
        onclick={() => (value = [preset])}
      >
        {preset}x
      </Button>
    {/each}
  </div>
</div>
