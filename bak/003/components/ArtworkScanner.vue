<template>
  <div class="scanner-container">
    <div class="canvas-title">INPUT TRANSPARENCY CHAMBER</div>
    <div class="draw-viewport">
      <canvas 
        ref="drawCanvas" 
        class="paint-surface"
        @mousedown="startDrawing"
        @mousemove="draw"
        @mouseup="stopDrawing"
        @mouseleave="stopDrawing"
        @touchstart="startDrawingMobile"
        @touchmove="drawMobile"
        @touchend="stopDrawing"
      ></canvas>
    </div>
    <div class="scanner-console">
      <button class="console-btn" @click="clearCanvas">WIPE CANVAS</button>
      <button class="console-btn inject-btn" @click="commitArtwork">INJECT TO CRT</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ArtworkScanner',
  emits: ['save-artwork'],
  data() {
    return { isDrawing: false, ctx: null };
  },
  mounted() {
    this.initDrawCanvas();
    window.addEventListener('resize', this.initDrawCanvas);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.initDrawCanvas);
  },
  methods: {
    initDrawCanvas() {
      const canvas = this.$refs.drawCanvas;
      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      this.ctx = canvas.getContext('2d');
      this.clearCanvas();
    },
    clearCanvas() {
      if (!this.ctx || !this.$refs.drawCanvas) return;
      const canvas = this.$refs.drawCanvas;
      this.ctx.fillStyle = '#000000'; // Pure solid black contrast baseline
      this.ctx.fillRect(0, 0, canvas.width, canvas.height);
    },
    startDrawing(e) {
      this.isDrawing = true;
      this.ctx.beginPath();
      this.ctx.moveTo(e.offsetX, e.offsetY);
    },
    draw(e) {
      if (!this.isDrawing) return;
      this.setupBrushProperties();
      this.ctx.lineTo(e.offsetX, e.offsetY);
      this.ctx.stroke();
    },
    startDrawingMobile(e) {
      e.preventDefault();
      this.isDrawing = true;
      const rect = this.$refs.drawCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      this.ctx.beginPath();
      this.ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
    },
    drawMobile(e) {
      if (!this.isDrawing) return;
      e.preventDefault();
      const rect = this.$refs.drawCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      this.setupBrushProperties();
      this.ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
      this.ctx.stroke();
    },
    stopDrawing() { this.isDrawing = false; },
    setupBrushProperties() {
      this.ctx.strokeStyle = '#ffffff'; // Pure white ink line
      this.ctx.lineWidth = 8; // Slightly thicker lines for crisp raster capturing
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
    },
    commitArtwork() {
      const canvas = this.$refs.drawCanvas;
      if (!canvas) return;
      this.$emit('save-artwork', canvas.toDataURL());
    }
  }
};
</script>

<style scoped>
.scanner-container { display: flex; flex-direction: column; width: 100%; }
.canvas-title { font-size: 11px; color: #8a8a8f; margin-bottom: 8px; letter-spacing: 0.5px; }
.draw-viewport { width: 100%; aspect-ratio: 4 / 3; background-color: #000000; border: 3px dashed #3a3a3c; border-radius: 8px; overflow: hidden; box-sizing: border-box; margin-bottom: 16px; }
.paint-surface { display: block; width: 100%; height: 100%; cursor: crosshair; }
.scanner-console { background-color: #1c1c1e; border: 2px solid #2a2a2a; border-radius: 6px; padding: 12px; display: flex; gap: 12px; box-sizing: border-box; }
.console-btn { flex: 1; background-color: #2c2c2e; border: 1px solid #3a3a3c; color: #e0e0e0; font-family: inherit; padding: 12px; font-size: 12px; border-radius: 4px; cursor: pointer; }
.console-btn.inject-btn { border-color: #00ffcc; color: #00ffcc; text-shadow: 0 0 4px rgba(0, 255, 204, 0.3); }
</style>

