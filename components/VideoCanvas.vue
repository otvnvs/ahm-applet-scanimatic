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

<script>
//export default {
//  name: 'VideoCanvas',
//  props: {
//    frequency: { type: Number, default: 5 },
//    amplitude: { type: Number, default: 0 },
//    xPosition: { type: Number, default: 0 },
//    yPosition: { type: Number, default: 0 },
//    matrixMix: { type: Number, default: 100 },
//    globalScale: { type: Number, default: 100 },
//    lineDither: { type: Number, default: 6 },
//    sourceArtwork: { type: String, default: null }
//  },
//  emits: ['update-position', 'update-scale'],
//  data() {
//    return {
//      animationFrameId: null,
//      phase: 0,
//      artworkImage: null,
//      isImageLoaded: false,
//      offscreenCanvas: null,
//      offscreenCtx: null,
//      
//      // Touch Gesture tracking parameters
//      touchStartX: 0,
//      touchStartY: 0,
//      startXPos: 0,
//      startYPhos: 0,
//      startScale: 100,
//      initialPinchDistance: 0,
//      isPinching: false
//    };
//  },
//  watch: {
//    sourceArtwork: {
//      immediate: true,
//      handler(newVal) {
//        if (!newVal) {
//          this.artworkImage = null;
//          this.isImageLoaded = false;
//          return;
//        }
//        const img = new Image();
//        img.src = newVal;
//        img.onload = () => {
//          this.artworkImage = img;
//          this.isImageLoaded = true;
//          this.syncOffscreenBuffer();
//        };
//      }
//    }
//  },
//  mounted() {
//    this.initCanvas();
//    this.renderLoop();
//    window.addEventListener('resize', () => {
//      this.initCanvas();
//      this.syncOffscreenBuffer();
//    });
//  },
//  beforeUnmount() {
//    cancelAnimationFrame(this.animationFrameId);
//  },
//  methods: {
//    initCanvas() {
//      const canvas = this.$refs.crtCanvas;
//      if (!canvas) return;
//      const rect = canvas.parentElement.getBoundingClientRect();
//      canvas.width = rect.width;
//      canvas.height = rect.height;
//    },
//    syncOffscreenBuffer() {
//      if (!this.artworkImage || !this.$refs.crtCanvas) return;
//      this.offscreenCanvas = document.createElement('canvas');
//      this.offscreenCanvas.width = this.$refs.crtCanvas.width;
//      this.offscreenCanvas.height = this.$refs.crtCanvas.height;
//      this.offscreenCtx = this.offscreenCanvas.getContext('2d');
//      this.offscreenCtx.drawImage(this.artworkImage, 0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
//    },
//    
//    // --- GESTURE PROCESSING INTERCEPTORS ---
//    handleTouchStart(e) {
//      if (e.touches.length === 1) {
//        // Single Finger Drag Initialization
//        this.isPinching = false;
//        this.touchStartX = e.touches[0].clientX;
//        this.touchStartY = e.touches[0].clientY;
//        this.startXPos = this.xPosition;
//        this.startYPhos = this.yPosition;
//      } else if (e.touches.length === 2) {
//        // Multi-Finger Pinch Scale Initialization
//        this.isPinching = true;
//        this.startScale = this.globalScale;
//        this.initialPinchDistance = this.getPinchDistance(e.touches);
//      }
//    },
//    handleTouchMove(e) {
//      e.preventDefault(); // Lock mobile pull-to-refresh gestures
//      
//      if (e.touches.length === 1 && !this.isPinching) {
//        const deltaX = e.touches[0].clientX - this.touchStartX;
//        const deltaY = e.touches[0].clientY - this.touchStartY;
//        
//        // Scale delta values down slightly for fluid precision dragging mapping
//        const newX = Math.max(-100, Math.min(100, this.startXPos + (deltaX * 0.4)));
//        const newY = Math.max(-100, Math.min(100, this.startYPhos + (deltaY * 0.4)));
//        
//        this.$emit('update-position', { x: Math.round(newX), y: Math.round(newY) });
//      } else if (e.touches.length === 2 && this.isPinching) {
//        const currentDistance = this.getPinchDistance(e.touches);
//        if (this.initialPinchDistance === 0) return;
//        
//        const scaleMultiplier = currentDistance / this.initialPinchDistance;
//        const newScale = Math.max(50, Math.min(150, this.startScale * scaleMultiplier));
//        
//        this.$emit('update-scale', Math.round(newScale));
//      }
//    },
//    handleTouchEnd() {
//      this.isPinching = false;
//      this.initialPinchDistance = 0;
//    },
//    getPinchDistance(touches) {
//      const dx = touches[0].clientX - touches[1].clientX;
//      const dy = touches[0].clientY - touches[1].clientY;
//      return Math.sqrt(dx * dx + dy * dy);
//    },
//
//    // --- CRT ELECTRON BEAM EMULATOR RENDER LOOP ---
//    renderLoop() {
//      const canvas = this.$refs.crtCanvas;
//      if (!canvas) return;
//      const ctx = canvas.getContext('2d');
//      const w = canvas.width;
//      const h = canvas.height;
//
//      ctx.fillStyle = '#080808';
//      ctx.fillRect(0, 0, w, h);
//
//      ctx.strokeStyle = '#00ffcc';
//      ctx.lineWidth = 2.5;
//      ctx.shadowBlur = 8;
//      ctx.shadowColor = '#00ffcc';
//
//      if (this.isImageLoaded && this.offscreenCtx) {
//        const lineSpacing = Math.max(2, Math.floor(this.lineDither));
//        const imgData = this.offscreenCtx.getImageData(0, 0, w, h);
//        const pixels = imgData.data;
//
//        const centerX = w / 2;
//        const centerY = h / 2;
//        const scaleFactor = this.globalScale / 100;
//        const mixModifier = this.matrixMix / 100;
//
//        for (let y = 0; y < h; y += lineSpacing) {
//          ctx.beginPath();
//          let pathStarted = false;
//
//          // OSC VOLTAGE DEFLECTION MATH (Applied relative to line position)
//          const waveXOffset = Math.sin((y * this.frequency * 0.04) + this.phase) * this.amplitude * mixModifier;
//
//          for (let x = 0; x < w; x += 2) {
//            // BACKWARD COORDINATE TRANSLATION MATRIX:
//            // Calculate where this specific screen dot came from in your original drawing mapping grid
//            const sourceX = x - waveXOffset - (this.xPosition * 1.5);
//            const sourceY = y - (this.yPosition * 1.5);
//
//            // Apply Size Scaler transformations from layout baseline coordinates center point
//            const sampledX = Math.floor(centerX + (sourceX - centerX) / scaleFactor);
//            const sampledY = Math.floor(centerY + (sourceY - centerY) / scaleFactor);
//
//            // Render vector beam line nodes strictly if pixel lands within texture drawing layout paths
//            if (sampledX >= 0 && sampledX < w && sampledY >= 0 && sampledY < h) {
//              const idx = (sampledY * w + sampledX) * 4;
//              const r = pixels[idx];
//
//              if (r > 120) {
//                if (!pathStarted) {
//                  ctx.moveTo(x, y);
//                  pathStarted = true;
//                } else {
//                  ctx.lineTo(x, y);
//                }
//              } else {
//                if (pathStarted) {
//                  ctx.stroke();
//                  ctx.beginPath();
//                  pathStarted = false;
//                }
//              }
//            } else {
//              if (pathStarted) {
//                ctx.stroke();
//                ctx.beginPath();
//                pathStarted = false;
//              }
//            }
//          }
//          ctx.stroke();
//        }
//      } else {
//        // Fallback display continuous test-pattern line signal wave logic loop
//        ctx.beginPath();
//        for (let x = 0; x < w; x++) {
//          const waveY = (h / 2) + Math.sin((x / w) * this.frequency * Math.PI + this.phase) * this.amplitude;
//          if (x === 0) ctx.moveTo(x, waveY);
//          else ctx.lineTo(x, waveY);
//        }
//        ctx.stroke();
//      }
//
//      this.phase += 0.07;
//      this.animationFrameId = requestAnimationFrame(this.renderLoop);
//    }
//  }
//};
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

    // --- CONTINUOUS Z-AXIS GRAPHICS ENGINE ---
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
          const waveXOffset = Math.sin((y * this.frequency * 0.04) + this.phase) * this.amplitude * mixModifier;
          const verticalShift = this.yPosition * 1.5;

          let pathStarted = false;
          let activeSegmentAlpha = 0;

          for (let x = 0; x < w; x += 2) {
            const sourceX = x - waveXOffset - (this.xPosition * 1.5);
            const sourceY = y - verticalShift;

            const sampledX = Math.floor(centerX + (sourceX - centerX) / scaleFactor);
            const sampledY = Math.floor(centerY + (sourceY - centerY) / scaleFactor);

            if (sampledX >= 0 && sampledX < w && sampledY >= 0 && sampledY < h) {
              const idx = (sampledY * w + sampledX) * 4;
              const brightnessValue = pixels[idx]; // Samples gray layout luminosity values

              // Lower the detection gate to 10 to catch very dim, faint gradient details
              if (brightnessValue > 10) {
                // HISTORICAL Z-AXIS CHANNEL MODULATION: Alpha gradient calculation
                const computedAlpha = brightnessValue / 255;

                // When opacity steps change, output current path and initialize a clean segment row
                if (pathStarted && Math.abs(activeSegmentAlpha - computedAlpha) > 0.15) {
                  this.fireVectorStroke(ctx, activeSegmentAlpha);
                  ctx.beginPath();
                  pathStarted = false;
                }

                if (!pathStarted) {
                  ctx.beginPath();
                  ctx.moveTo(x, y);
                  pathStarted = true;
                  activeSegmentAlpha = computedAlpha;
                } else {
                  ctx.lineTo(x, y);
                }
              } else {
                if (pathStarted) {
                  this.fireVectorStroke(ctx, activeSegmentAlpha);
                  pathStarted = false;
                }
              }
            } else {
              if (pathStarted) {
                this.fireVectorStroke(ctx, activeSegmentAlpha);
                pathStarted = false;
              }
            }
          }
          if (pathStarted) {
            this.fireVectorStroke(ctx, activeSegmentAlpha);
          }
        }
      } else {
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

    // Standard analog stroke laser engine segment layout mapping 
    fireVectorStroke(ctx, targetAlpha) {
      ctx.save();
      ctx.globalAlpha = targetAlpha; // Adjust line visibility via Z-axis pixel brightness
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2.5;
      
      // Simulates CRT cathode bloom: bright items blur wide, dark details trace thin
      ctx.shadowBlur = targetAlpha * 8; 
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

