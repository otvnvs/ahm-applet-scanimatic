<template>
  <div class="scanner-container">
    <div class="canvas-title">INPUT TRANSPARENCY CHAMBER</div>
    
    <!-- Drawing Viewport constrained to 4:3 TV aspect ratio -->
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

      <!-- Video Feed Overlay for live viewport sampling alignment -->
      <video 
        ref="webcamFeed" 
        autoplay 
        playsinline 
        class="camera-stream-layer"
        v-show="isCameraLive"
      ></video>
    </div>

    <!-- Active Webcam Controller Row -->
    <div class="camera-control-deck">
      <button 
        v-if="!isCameraLive" 
        class="action-panel-btn camera-on" 
        @click="bootWebcam"
      >
        START VECTOR CAMERA FEED
      </button>
      <div v-else class="camera-action-group">
        <button class="action-panel-btn snapshot-btn" @click="captureSnapshot">
          CAPTURE ARTWORK FRAME
        </button>
        <button class="action-panel-btn camera-off" @click="killWebcam">
          CANCEL FEED
        </button>
      </div>
    </div>

    <!-- Analog Tool Selection Console Panel -->
    <div class="tool-selector-rack">
      <button class="tool-btn" :class="{ active: currentTool === 'hard' }" @click="currentTool = 'hard'">HARD BRUSH</button>
      <button class="tool-btn" :class="{ active: currentTool === 'soft' }" @click="currentTool = 'soft'">SOFT GLOW</button>
      <button class="tool-btn" :class="{ active: currentTool === 'smear' }" @click="currentTool = 'smear'">ANALOG SMEAR</button>
      <button class="tool-btn eraser-btn" :class="{ active: currentTool === 'eraser' }" @click="currentTool = 'eraser'">ERASER</button>
    </div>

    <!-- Bottom Operator Dashboard Box -->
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
    return {
      isDrawing: false,
      ctx: null,
      currentTool: 'hard', 
      lastX: 0,
      lastY: 0,
      
      // Video capturing metrics
      isCameraLive: false,
      streamReference: null
    };
  },
  mounted() {
    this.initDrawCanvas();
    window.addEventListener('resize', this.initDrawCanvas);
  },
  beforeUnmount() {
    this.killWebcam();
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
      this.ctx.fillStyle = '#000000'; 
      this.ctx.fillRect(0, 0, canvas.width, canvas.height);
    },

    // --- WEBCAM HARDWARE SUBSYSTEM LOOP ---
    async bootWebcam() {
      try {
        // Request video layout properties matching ideal retro framing shapes
        const mediaConstraints = {
          video: {
            facingMode: 'environment', // Default targeting rear camera arrays for flat work desks
            aspectRatio: 4 / 3
          },
          audio: false
        };
        
        this.streamReference = await navigator.mediaDevices.getUserMedia(mediaConstraints);
        const videoElement = this.$refs.webcamFeed;
        
        if (videoElement) {
          videoElement.srcObject = this.streamReference;
          this.isCameraLive = true;
          console.log("Scanimate Camera Subsystem: Video lens matrix fully connected.");
        }
      } catch (err) {
        console.error("Camera connection layout configuration error: ", err);
        alert("Unable to reach video input devices. Verify application hardware system permissions settings.");
      }
    },
    killWebcam() {
      if (this.streamReference) {
        this.streamReference.getTracks().forEach(track => track.stop());
        this.streamReference = null;
      }
      this.isCameraLive = false;
    },
    captureSnapshot() {
      const video = this.$refs.webcamFeed;
      const canvas = this.$refs.drawCanvas;
      if (!video || !canvas || !this.ctx) return;

      this.ctx.save();
      
      // 1. Draw the absolute pixel mapping frame down into our drawing layout baseline workspace
      // Using 4:3 boundary coverage rules
      this.ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // 2. RETRO HIGH-CONTRAST CHROME CONVERSION FILTER
      // Automatically separates captured scenes into high-contrast black/white blocks
      const imgData = this.ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const redValue = data[i];
        const greenValue = data[i + 1];
        const blueValue = data[i + 2];
        
        // Calculate grayscale luminosity factor weight configurations
        const luma = 0.299 * redValue + 0.587 * greenValue + 0.114 * blueValue;
        
        // If luminosity is above midpoint threshold gate, map pixel to solid white; else drop it to true black
        const contrastScale = luma > 115 ? 255 : 0;
        
        data[i] = contrastScale;
        data[i + 1] = contrastScale;
        data[i + 2] = contrastScale;
      }
      
      this.ctx.putImageData(imgData, 0, 0);
      this.ctx.restore();

      // Shut down device lens camera hardware paths immediately to preserve system performance loops
      this.killWebcam();
    },
    
    // --- DRAW HOOK TRACERS ---
    startDrawing(e) {
      if (this.isCameraLive) return; // Freeze painter tools while live viewfinder stream loop is active
      this.isDrawing = true;
      this.lastX = e.offsetX;
      this.lastY = e.offsetY;
      if (this.currentTool !== 'smear') {
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
      }
    },
    draw(e) {
      if (!this.isDrawing) return;
      this.executeToolLogic(e.offsetX, e.offsetY);
    },
    startDrawingMobile(e) {
      if (this.isCameraLive) return;
      e.preventDefault();
      this.isDrawing = true;
      const rect = this.$refs.drawCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      this.lastX = touch.clientX - rect.left;
      this.lastY = touch.clientY - rect.top;
      if (this.currentTool !== 'smear') {
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
      }
    },
    drawMobile(e) {
      if (!this.isDrawing) return;
      e.preventDefault();
      const rect = this.$refs.drawCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      this.executeToolLogic(touch.clientX - rect.left, touch.clientY - rect.top);
    },
    stopDrawing() {
      this.isDrawing = false;
    },
    executeToolLogic(targetX, targetY) {
      if (this.currentTool === 'smear') {
        this.applyAnalogSmear(this.lastX, this.lastY, targetX, targetY);
      } else {
        this.ctx.save();
        if (this.currentTool === 'eraser') {
          this.ctx.strokeStyle = '#000000';
          this.ctx.lineWidth = 24;
          this.ctx.shadowBlur = 0;
        } else if (this.currentTool === 'soft') {
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 6;
          this.ctx.shadowBlur = 12;
          this.ctx.shadowColor = '#ffffff';
        } else {
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 8;
          this.ctx.shadowBlur = 0;
        }
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(targetX, targetY);
        this.ctx.stroke();
        this.ctx.restore();
      }
      this.lastX = targetX;
      this.lastY = targetY;
    },
    applyAnalogSmear(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 1) return;

      const steps = Math.ceil(distance / 2);
      const radius = 20;
      
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const curX = x1 + dx * t;
        const curY = y1 + dy * t;
        
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(curX, curY, radius, 0, Math.PI * 2);
        this.ctx.clip();
        
        this.ctx.drawImage(
          this.$refs.drawCanvas,
          curX - radius, curY - radius, radius * 2, radius * 2,
          curX - radius + (dx * 0.15), curY - radius + (dy * 0.15), radius * 2, radius * 2
        );
        this.ctx.restore();
      }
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
.scanner-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.canvas-title {
  font-size: 11px;
  color: #8a8a8f;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}

.draw-viewport {
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: #000000;
  border: 3px dashed #3a3a3c;
  border-radius: 8px;
  overflow: hidden;
  box-sizing: border-box;
  margin-bottom: 8px;
  position: relative; /* Setup layering anchor framework */
}

.paint-surface {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
  z-index: 1;
}

/* New Stream Layer positioning layout bounds */
.camera-stream-layer {
position: absolute;top: 0;left: 0;width: 100%;height: 100%;object-fit: cover;z-index: 2;background-color: #000000;}/* Webcam Actions Bar Styles styling profiles */.camera-control-deck {width: 100%;margin-bottom: 12px;}.camera-action-group {display: flex;gap: 8px;}.action-panel-btn {width: 100%;background-color: #242426;border: 1px solid #3a3a3c;color: #ffffff;padding: 10px;font-family: inherit;font-size: 11px;font-weight: bold;border-radius: 4px;cursor: pointer;}.action-panel-btn.camera-on {border-color: #ff3366;color: #ff3366;text-shadow: 0 0 4px rgba(255, 51, 102, 0.3);}.action-panel-btn.snapshot-btn {flex: 2;border-color: #00ffcc;color: #00ffcc;text-shadow: 0 0 4px rgba(0, 255, 204, 0.3);}.action-panel-btn.camera-off {flex: 1;color: #8a8a8f;}.tool-selector-rack {display: grid;grid-template-columns: repeat(4, 1fr);gap: 8px;margin-bottom: 12px;}.tool-btn {background-color: #2c2c2e;border: 1px solid #3a3a3c;color: #a0a0a5;font-family: inherit;font-size: 10px;font-weight: bold;padding: 8px 4px;border-radius: 4px;cursor: pointer;white-space: nowrap;}.tool-btn.active {border-color: #00ffcc;color: #00ffcc;background-color: #1a2a26;text-shadow: 0 0 4px rgba(0, 255, 204, 0.4);}.tool-btn.eraser-btn.active {border-color: #ff3366;color: #ff3366;background-color: #2a1a1f;text-shadow: 0 0 4px rgba(255, 51, 102, 0.4);}.scanner-console {background-color: #1c1c1e;border: 2px solid #2a2a2a;border-radius: 6px;padding: 12px;display: flex;gap: 12px;box-sizing: border-box;}.console-btn {flex: 1;background-color: #2c2c2e;border: 1px solid #3a3a3c;color: #e0e0e0;font-family: inherit;padding: 12px;font-size: 12px;border-radius: 4px;cursor: pointer;}.console-btn.inject-btn {border-color: #00ffcc;color: #00ffcc;text-shadow: 0 0 4px rgba(0, 255, 204, 0.3);}</style>
