<script lang="ts">
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";

  interface Props {
    label: string;
    value: string;
    placeholder?: string;
    optional?: boolean;
    step?: string;
  }

  let {
    label,
    value = $bindable(""),
    placeholder = "0.00",
    optional = false,
    step = "0.0001",
  }: Props = $props();
</script>

<div class="space-y-2">
  <Label class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">
    {label}
    {#if optional}
      <span class="text-muted-foreground/50 font-normal lowercase tracking-normal">- Optional</span>
    {/if}
  </Label>
  <div class="relative">
    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 text-sm font-mono">$</span>
    <Input
      type="number"
      {step}
      bind:value
      {placeholder}
      class="pl-7 bg-surface-alt border-border text-foreground focus-visible:ring-1 focus-visible:ring-ring font-mono transition-shadow"
    />
  </div>
</div>
