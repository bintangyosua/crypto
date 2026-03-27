<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { Navbar, TickerBar, CursorParticles } from '$lib/components/calculator';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="app-shell">
	<!-- Dynamic Background layers -->
	<div class="bg-noise"></div>
	
	<!-- Animated Floating Orbs -->
	<div class="orb orb-1"></div>
	<div class="orb orb-2"></div>
	<div class="orb orb-3"></div>
	<div class="orb orb-4"></div>

	<!-- Perspective Grid -->
	<div class="grid-container">
		<div class="bg-grid"></div>
	</div>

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

	.orb {
		position: fixed;
		border-radius: 50%;
		filter: blur(90px);
		z-index: 0;
		pointer-events: none;
	}

	.orb-1 {
		width: 45vw;
		height: 45vw;
		background: var(--profit); /* Greenish */
		top: -15vw;
		right: -10vw;
		animation: float1 12s infinite ease-in-out;
		opacity: 0.15;
	}

	.orb-2 {
		width: 40vw;
		height: 40vw;
		background: oklch(0.5 0.25 260); /* Deep Blue/Purple */
		bottom: -10vw;
		left: -10vw;
		animation: float2 15s infinite ease-in-out reverse;
		opacity: 0.2;
	}

	.orb-3 {
		width: 30vw;
		height: 30vw;
		background: oklch(0.65 0.25 40); /* Crypto Orange */
		top: 35%;
		left: 15%;
		animation: float1 10s infinite ease-in-out 2s;
		opacity: 0.12;
	}

	.orb-4 {
		width: 25vw;
		height: 25vw;
		background: oklch(0.55 0.28 320); /* Magenta/Pink */
		bottom: 25%;
		right: 15%;
		animation: float2 14s infinite ease-in-out 4s;
		opacity: 0.15;
	}

	@keyframes float1 {
		0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg); filter: blur(90px) hue-rotate(0deg); opacity: 0.15;}
		33% { transform: translate(15%, -15%) scale(1.15) rotate(10deg); filter: blur(100px) hue-rotate(20deg); opacity: 0.2; }
		66% { transform: translate(-10%, 15%) scale(0.9) rotate(-5deg); filter: blur(80px) hue-rotate(-10deg); opacity: 0.12; }
	}

	@keyframes float2 {
		0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg); filter: blur(90px) hue-rotate(0deg); opacity: 0.2; }
		33% { transform: translate(-15%, 15%) scale(1.2) rotate(-15deg); filter: blur(110px) hue-rotate(-20deg); opacity: 0.25; }
		66% { transform: translate(15%, -15%) scale(0.85) rotate(10deg); filter: blur(75px) hue-rotate(15deg); opacity: 0.15; }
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
