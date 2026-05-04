<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { Navbar, TickerBar, CursorParticles, ParticleNetwork } from '$lib/components/calculator';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="app-shell">
	<!-- Dynamic Background layers -->
	<div class="bg-noise"></div>

	<!-- Perspective Grid -->
	<div class="grid-container">
		<div class="bg-grid"></div>
	</div>


	<!-- Particle Network Background -->
	<ParticleNetwork />

	<!-- Interactive Elements -->
	<CursorParticles />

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
		display: flex;
		flex-direction: column;
	}

	.bg-noise {
		position: fixed;
		inset: 0;
		background: url('data:image/svg+xml;utf8,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E');
		opacity: 0.04;
		z-index: 1;
		pointer-events: none;
	}

	.grid-container {
		position: fixed;
		inset: 0;
		z-index: 0;
		perspective: 1000px;
		pointer-events: none;
		overflow: hidden;
	}

	.bg-grid {
		position: absolute;
		width: 200vw;
		height: 200vh;
		top: -50vh;
		left: -50vw;
		background-image: 
			linear-gradient(to right, oklch(1 0 0 / 6%) 1px, transparent 1px),
			linear-gradient(to bottom, oklch(1 0 0 / 6%) 1px, transparent 1px);
		background-size: 50px 50px;
		transform: rotateX(60deg) translateZ(-200px);
		transform-origin: center center;
		animation: grid-pan 30s linear infinite;
		mask-image: linear-gradient(to top, transparent 10%, black 60%, transparent 90%);
		-webkit-mask-image: linear-gradient(to top, transparent 10%, black 60%, transparent 90%);
	}

	@keyframes grid-pan {
		0% { transform: rotateX(60deg) translateZ(-200px) translateY(0); }
		100% { transform: rotateX(60deg) translateZ(-200px) translateY(50px); }
	}
</style>
