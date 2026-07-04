<template>
  <div class="canvas-wrapper">
    <canvas ref="crtCanvas" class="crt-screen"></canvas>
    <div class="scanlines-overlay"></div>
  </div>
</template>

<script>
export default {
  name: 'VideoCanvas',
  props: {
    frequency: { type: Number, default: 5 },
    amplitude: { type: Number, default: 0 },
    rasterShift: { type: Number, default: 0 },
    sourceArtwork: { type: String, default: null }
  },
  data() {
    return {
      animationFrameId: null,
      phase: 0,
      artworkImage: null,
      isImageLoaded: false,
      offscreenCanvas: null,
      offscreenCtx: null
    };
  },
  watch: {
    sourceArtwork: {
      immediate: true,
      handler(newVal) {
        if (!newVal) {
          this.artworkImage = null;
          this.isImageLoaded = false;
          return;
        }
        const img = new Image();
        img.src = newVal;
        img.onload = () => {
          this.artworkImage = img;
          this.isImageLoaded = true;
          this.syncOffscreenBuffer();
        };
      }
    }
  },
  mounted() {
    this.initCanvas();
    this.renderLoop();
    window.addEventListener('resize', () => {
      this.initCanvas();
      this.syncOffscreenBuffer();
    });
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationFrameId);
  },
  methods: {
    initCanvas() {
      const canvas = this.$refs.crtCanvas;
      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    },
    syncOffscreenBuffer() {
      if (!this.artworkImage || !this.$refs.crtCanvas) return;
      
      // Match sizing exactly to our CRT screen resolution grid
      this.offscreenCanvas = document.createElement('canvas');
      this.offscreenCanvas.width = this.$refs.crtCanvas.width;
      this.offscreenCanvas.height = this.$refs.crtCanvas.height;
      
      this.offscreenCtx = this.offscreenCanvas.getContext('2d');
      this.offscreenCtx.drawImage(this.artworkImage, 0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
    },
    renderLoop() {
      const canvas = this.$refs.crtCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      // Base background color
      ctx.fillStyle = '#080808';
      ctx.fillRect(0, 0, w, h);

      // CRT Glow Style Parameters
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00ffcc';

      if (this.isImageLoaded && this.offscreenCtx) {
        // Step down the screen vertically using custom scanline spacing gaps
        const lineSpacing = 6; 
        const imgData = this.offscreenCtx.getImageData(0, 0, w, h);
        const pixels = imgData.data;

        for (let y = 0; y < h; y += lineSpacing) {
          ctx.beginPath();
          let pathStarted = false;

          // Compute oscillator offset variables for this row
          const waveXOffset = Math.sin((y * this.frequency * 0.04) + this.phase) * this.amplitude;
          const verticalShift = this.rasterShift * 1.2;

          for (let x = 0; x < w; x += 2) {
            // Find current coordinates in the flat pixel grid index array
            const idx = (y * w + x) * 4;
            const r = pixels[idx];
            const g = pixels[idx + 1];
            const b = pixels[idx + 2];

            // If the pixel is white, calculate the distorted coordinate
            if (r > 120 && g > 120 && b > 120) {
              const targetX = x + waveXOffset;
              const targetY = y + verticalShift;

              if (!pathStarted) {
                ctx.moveTo(targetX, targetY);
                pathStarted = true;
              } else {
                ctx.lineTo(targetX, targetY);
              }
            } else {
              // Break line paths if we hit background space to keep edges sharp
              if (pathStarted) {
                ctx.stroke();
                ctx.beginPath();
                pathStarted = false;
              }
            }
          }
          ctx.stroke();
        }
      } else {
        // Baseline continuous signal vector wave fallback loop
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const waveY = (h / 2) + Math.sin((x / w) * this.frequency * Math.PI + this.phase) * this.amplitude;
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }

      this.phase += 0.06;
      this.animationFrameId = requestAnimationFrame(this.renderLoop);
    }
  }
};
</script>

<style scoped>
.canvas-wrapper { width: 100%; height: 100%; position: relative; border-radius: 12px; overflow: hidden; }
.crt-screen { display: block; width: 100%; height: 100%; }
.scanlines-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.4) 50%); background-size: 100% 4px; pointer-events: none; }
</style>

