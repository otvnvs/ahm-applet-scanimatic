<template>
  <div class="canvas-wrapper">
    <canvas ref="crtCanvas" class="crt-screen"></canvas>
    <div class="scanlines-overlay"></div>
  </div>
</template>

<script>
import { calculateWaveY } from '../utils/signalMath.js';

export default {
  name: 'VideoCanvas',
  props: {
    frequency: { type: Number, default: 5 },
    amplitude: { type: Number, default: 40 }
  },
  data() {
    return {
      animationFrameId: null,
      phase: 0
    };
  },
  mounted() {
    this.initCanvas();
    this.renderLoop();
    window.addEventListener('resize', this.initCanvas);
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationFrameId);
    window.removeEventListener('resize', this.initCanvas);
  },
  watch: {
    // Re-render immediately when bounds update if static canvas
  },
  methods: {
// Replace the initCanvas method inside components/VideoCanvas.vue

initCanvas() {
  const canvas = this.$refs.crtCanvas;
  if (!canvas) return;
  
  // Directly grab the actual bounding box dimensions calculated via CSS aspect-ratio
  const rect = canvas.parentElement.getBoundingClientRect();
  
  // Set the hardware render resolution to match the pixel display footprint exactly
  canvas.width = rect.width;
  canvas.height = rect.height;
},

    renderLoop() {
      const canvas = this.$refs.crtCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const width = canvas.width;
      const height = canvas.height;

      // Clear with analog phosphors decay trail simulation effect
      ctx.fillStyle = 'rgba(8, 8, 8, 0.25)';
      ctx.fillRect(0, 0, width, height);

      // Render the Scanimate Text Path Logo Projection
      ctx.beginPath();
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00ffcc';

      for (let x = 0; x < width; x++) {
        // Run wave equation algorithm via custom module wrapper
        const y = calculateWaveY(x, width, height, this.frequency, this.amplitude, this.phase);
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Cycle phase delta
      this.phase += 0.07;

      this.animationFrameId = requestAnimationFrame(this.renderLoop);
    }
  }
};
</script>

<style scoped>
.canvas-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 5px;
  overflow: hidden;
}

.crt-screen {
  display: block;
  width: 100%;
  height: 100%;
}

.scanlines-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.35) 50%);
  background-size: 100% 4px;
  pointer-events: none;
}

.canvas-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 12px; /* Slightly curvier corner look */
  overflow: hidden;
}

/* Enhances the old TV look with a shadow falloff at the corners of the tube */
.canvas-wrapper::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.85);
  pointer-events: none;
  border-radius: 12px;
}
</style>

