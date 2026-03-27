<script lang="ts">
  import * as Tabs from "$lib/components/ui/tabs";
  import type { PositionType } from "$lib/calculator";

  interface Props {
    value: PositionType;
  }

  let { value = $bindable("long") as PositionType }: Props = $props();
</script>

<Tabs.Root bind:value={value as string} class="w-full">
  <Tabs.List class="grid w-full grid-cols-2 bg-surface-alt p-1 rounded-lg h-11">
    <Tabs.Trigger
      value="long"
      class="rounded-md font-semibold text-muted-foreground transition-all data-[state=active]:bg-profit-muted data-[state=active]:text-profit hover:text-foreground"
    >
      Long
    </Tabs.Trigger>
    <Tabs.Trigger
      value="short"
      class="rounded-md font-semibold text-muted-foreground transition-all data-[state=active]:bg-loss-muted data-[state=active]:text-loss hover:text-foreground"
    >
      Short
    </Tabs.Trigger>
  </Tabs.List>
</Tabs.Root>
