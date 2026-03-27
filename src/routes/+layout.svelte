<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { Navbar, TickerBar } from '$lib/components/calculator';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="app-shell">
	<!-- Background layers (SSR-safe, pure CSS) -->
	<div class="bg-layer bg-grid"></div>
	<div class="bg-layer bg-glow-1"></div>
	<div class="bg-layer bg-glow-2"></div>

	<!-- Global Navigation -->
	<div class="relative z-50">
		<Navbar />
		<TickerBar />
	</div>

	<!-- Page Content -->
	<main class="relative z-10 min-h-[calc(100vh-6rem)] p-4 md:p-8">
		{@render children()}
	</main>
</div>

<style>
	.app-shell {
		position: relative;
		min-height: 100vh;
		background-color: var(--background);
		color: var(--foreground);
		overflow: hidden;
	}

	.bg-layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.bg-grid {
		background-image: radial-gradient(circle, oklch(1 0 0 / 4%) 1px, transparent 1px);
		background-size: 28px 28px;
	}

	.bg-glow-1 {
		background: radial-gradient(
			ellipse 600px 500px at 80% 10%,
			var(--profit-muted),
			transparent 70%
		);
		opacity: 0.6;
	}

	.bg-glow-2 {
		background: radial-gradient(
			ellipse 500px 400px at 15% 85%,
			oklch(0.5 0.15 260 / 10%),
			transparent 70%
		);
		opacity: 0.7;
	}
</style>
