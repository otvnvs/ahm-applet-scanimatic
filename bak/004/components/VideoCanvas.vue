<template>
  <div 
    class="canvas-wrapper"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
  >
    <canvas ref="crtCanvas" class="crt-screen"></canvas>
    <div class="scanlines-overlay"></div>
  </div>
</template>

<!-- Keep the template and styling exactly the same, swap out the script rendering methods -->
<script>
export default {
  name: 'VideoCanvas',
  props: {
    frequency: { type: Number, default: 5 },
    amplitude: { type: Number, default: 0 },
    xPosition: { type: Number, default: 0 },
    yPosition: { type: Number, default: 0 },
    matrixMix: { type: Number, default: 100 },
    globalScale: { type: Number, default: 100 },
    lineDither: { type: Number, default: 6 },
    sourceArtwork: { type: String, default: null }
  },
  emits: ['update-position', 'update-scale'],
  data() {
    return {
      animationFrameId: null,
      phase: 0,
      artworkImage: null,
      isImageLoaded: false,
      offscreenCanvas: null,
      offscreenCtx: null,
      touchStartX: 0,
      touchStartY: 0,
      startXPos: 0,
      startYPhos: 0,
      startScale: 100,
      initialPinchDistance: 0,
      isPinching: false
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
      this.offscreenCanvas = document.createElement('canvas');
      this.offscreenCanvas.width = this.$refs.crtCanvas.width;
      this.offscreenCanvas.height = this.$refs.crtCanvas.height;
      this.offscreenCtx = this.offscreenCanvas.getContext('2d');
      this.offscreenCtx.drawImage(this.artworkImage, 0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
    },
    handleTouchStart(e) {
      if (e.touches.length === 1) {
        this.isPinching = false;
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.startXPos = this.xPosition;
        this.startYPhos = this.yPosition;
      } else if (e.touches.length === 2) {
        this.isPinching = true;
        this.startScale = this.globalScale;
        this.initialPinchDistance = this.getPinchDistance(e.touches);
      }
    },
    handleTouchMove(e) {
      e.preventDefault();
      if (e.touches.length === 1 && !this.isPinching) {
        const deltaX = e.touches[0].clientX - this.touchStartX;
        const deltaY = e.touches[0].clientY - this.touchStartY;
        const newX = Math.max(-100, Math.min(100, this.startXPos + (deltaX * 0.4)));
        const newY = Math.max(-100, Math.min(100, this.startYPhos + (deltaY * 0.4)));
        this.$emit('update-position', { x: Math.round(newX), y: Math.round(newY) });
      } else if (e.touches.length === 2 && this.isPinching) {
        const currentDistance = this.getPinchDistance(e.touches);
        if (this.initialPinchDistance === 0) return;
        const scaleMultiplier = currentDistance / this.initialPinchDistance;
        const newScale = Math.max(50, Math.min(150, this.startScale * scaleMultiplier));
        this.$emit('update-scale', Math.round(newScale));
      }
    },
    handleTouchEnd() {
      this.isPinching = false;
      this.initialPinchDistance = 0;
    },
    getPinchDistance(touches) {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    },

    // --- UPDATED Z-AXIS INTENSITY PROCESSING SYSTEM ---
    renderLoop() {
      const canvas = this.$refs.crtCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#080808';
      ctx.fillRect(0, 0, w, h);

      if (this.isImageLoaded && this.offscreenCtx) {
        const lineSpacing = Math.max(2, Math.floor(this.lineDither));
        const imgData = this.offscreenCtx.getImageData(0, 0, w, h);
        const pixels = imgData.data;

        const centerX = w / 2;
        const centerY = h / 2;
        const scaleFactor = this.globalScale / 100;
        const mixModifier = this.matrixMix / 100;

        for (let y = 0; y < h; y += lineSpacing) {
          // Calculate vertical position shift and oscillator modifications
          const waveXOffset = Math.sin((y * this.frequency * 0.04) + this.phase) * this.amplitude * mixModifier;
          const verticalShift = this.yPosition * 1.5;

          let pathStarted = false;
          let currentAlpha = 0;

          for (let x = 0; x < w; x += 2) {
            const sourceX = x - waveXOffset - (this.xPosition * 1.5);
            const sourceY = y - verticalShift;

            const sampledX = Math.floor(centerX + (sourceX - centerX) / scaleFactor);
            const sampledY = Math.floor(centerY + (sourceY - centerY) / scaleFactor);

            if (sampledX >= 0 && sampledX < w && sampledY >= 0 && sampledY < h) {
              const idx = (sampledY * w + sampledX) * 4;
              const r = pixels[idx]; // Read red value as our gray transparency proxy

              // Lower the detection gate to 15 to capture dark, faint glow edges
              if (r > 15) {
                // HISTORICAL Z-AXIS CHANNELS: Compute line transparency based on how bright the pixel is
                const targetAlpha = r / 255; 

                // If the opacity changes significantly, commit the current line and start a new alpha segment
                if (pathStarted && Math.abs(currentAlpha - targetAlpha) > 0.15) {
                  this.drawCrtStroke(ctx, currentAlpha);
                  ctx.beginPath();
                  pathStarted = false;
                }

                if (!pathStarted) {
                  ctx.beginPath();
                  ctx.moveTo(x, y);
                  pathStarted = true;
                  currentAlpha = targetAlpha;
                } else {
                  ctx.lineTo(x, y);
                }
              } else {
                if (pathStarted) {
                  this.drawCrtStroke(ctx, currentAlpha);
                  pathStarted = false;
                }
              }
            } else {
              if (pathStarted) {
                this.drawCrtStroke(ctx, currentAlpha);
                pathStarted = false;
              }
            }
          }
          // Finish drawing any remaining line segment left over at the end of the row row
          if (pathStarted) {
            this.drawCrtStroke(ctx, currentAlpha);
          }
        }
      } else {
        // Fallback default test wave
        ctx.beginPath();
        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < w; x++) {
          const waveY = (h / 2) + Math.sin((x / w) * this.frequency * Math.PI + this.phase) * this.amplitude;
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }

      this.phase += 0.07;
      this.animationFrameId = requestAnimationFrame(this.renderLoop);
    },

    // Helper math segment renderer to keep code execution footprint small
    drawCrtStroke(ctx, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha; // Applies the Z-axis intensity opacity smoothly
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2.5;
      
      // Scale glow radius relative to pixel brightness to simulate light bloom
      ctx.shadowBlur = alpha * 8; 
      ctx.shadowColor = '#00ffcc';
      
      ctx.stroke();
      ctx.restore();
    }
  }
};
</script>

<style scoped>
.canvas-wrapper { width: 100%; height: 100%; position: relative; border-radius: 12px; overflow: hidden; touch-action: none; /* Block browser base pinch behavior scrolling */}
.crt-screen { display: block; width: 100%; height: 100%; }
.scanlines-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.4) 50%); background-size: 100% 4px; pointer-events: none; }
</style>

