<script lang="ts">
  interface Props {
    label: string;
    value: string;
    variant?: "profit" | "loss" | "neutral" | "warning";
  }

  let { label, value, variant = "neutral" }: Props = $props();

  const variantClasses: Record<string, string> = {
    profit: "text-profit",
    loss: "text-loss",
    neutral: "text-foreground",
    warning: "text-amber-400",
  };
</script>

<div class="flex justify-between items-center py-3 border-b border-border/50">
  <span class="text-muted-foreground text-sm">{label}</span>
  <span class="font-mono font-medium transition-all duration-300 {variantClasses[variant]}">
    {value}
  </span>
</div>
