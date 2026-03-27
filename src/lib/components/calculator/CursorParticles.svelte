<script lang="ts">
  import { onMount } from 'svelte';

  let canvas: HTMLCanvasElement;
  
  interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    size: number;
    color: string;
  }

  // Matches the glowing orbs colors loosely
  const colors = [
    'rgba(16, 185, 129, 0.8)', // Profit Green
    'rgba(59, 130, 246, 0.8)', // Blue
    'rgba(245, 158, 11, 0.8)', // Orange
    'rgba(236, 72, 153, 0.8)', // Pink
  ];
  
  let particles: Particle[] = [];
  let mouse = { x: -1000, y: -1000 };
  let animationFrameId: number;

  onMount(() => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    
    window.addEventListener('resize', resize);
    resize();

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      
      // Add 2 particles every mouse move event to create a dense trail
      for (let i = 0; i < 2; i++) {
        particles.push({
          x: mouse.x,
          y: mouse.y,
          vx: (Math.random() - 0.5) * 2.5, // Spread velocity
          vy: (Math.random() - 0.5) * 2.5 + 0.5, // Slight downward drift
          life: 0,
          maxLife: Math.random() * 30 + 30, // Random lifespan
          size: Math.random() * 2.5 + 1, // Random size
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.life++;
        
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        
        p.x += p.vx;
        p.y += p.vy;
        
        // Simple gravity / drag
        p.vy += 0.02;
        p.vx *= 0.98;
        
        // Fade out
        const opacity = 1 - (p.life / p.maxLife);
        ctx.globalAlpha = opacity;
        
        // Glow effect
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0; // reset for performance
      }
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  });
</script>

<canvas
  bind:this={canvas}
  class="fixed inset-0 pointer-events-none z-[40]"
></canvas>
