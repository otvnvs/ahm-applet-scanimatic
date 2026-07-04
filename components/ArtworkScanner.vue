<template>
  <div class="scanner-container">
    <div class="canvas-title">INPUT TRANSPARENCY CHAMBER</div>
    
    <!-- Enforced 4:3 Aspect Ratio Viewport Container -->
    <div class="draw-viewport">
      <canvas 
        ref="drawCanvas" 
        class="paint-surface"
        @mousedown="startDrawing" @mousemove="draw" @mouseup="stopDrawing" @mouseleave="stopDrawing"
        @touchstart="startDrawingMobile" @touchmove="drawMobile" @touchend="stopDrawing"
      ></canvas>

      <!-- Viewfinder Overlay: Locked inside the 4:3 bounding box frame -->
      <video 
        ref="webcamFeed" 
        autoplay 
        playsinline 
        class="camera-stream-layer"
        v-show="isCameraLive"
      ></video>
    </div>

    <!-- Integrated Camera Control Panel Deck -->
    <div class="camera-control-deck">
      <div v-if="isCameraLive" class="lens-selector-rack">
        <button 
          class="lens-btn" 
          :class="{ active: cameraFacingMode === 'user' }"
          @click="switchCameraMode('user')"
        >
          FRONT LENS
        </button>
        <button 
          class="lens-btn" 
          :class="{ active: cameraFacingMode === 'environment' }"
          @click="switchCameraMode('environment')"
        >
          REAR LENS
        </button>
      </div>

      <button v-if="!isCameraLive" class="action-panel-btn camera-on" @click="bootWebcam">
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

    <!-- RESTORED: Analog Tool Selection Console Panel Layout -->
    <div class="tool-selector-rack">
      <button 
        class="tool-btn" 
        :class="{ active: currentTool === 'hard' }" 
        @click="currentTool = 'hard'"
      >
        HARD BRUSH
      </button>
      <button 
        class="tool-btn" 
        :class="{ active: currentTool === 'soft' }" 
        @click="currentTool = 'soft'"
      >
        SOFT GLOW
      </button>
      <button 
        class="tool-btn" 
        :class="{ active: currentTool === 'smear' }" 
        @click="currentTool = 'smear'"
      >
        ANALOG SMEAR
      </button>
      <button 
        class="tool-btn eraser-btn" 
        :class="{ active: currentTool === 'eraser' }" 
        @click="currentTool = 'eraser'"
      >
        ERASER
      </button>
    </div>

    <!-- Bottom Operator Dashboard Box Controls -->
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
      isCameraLive: false,
      streamReference: null,
      cameraFacingMode: 'environment', // 'environment' (rear) or 'user' (front)
      currentTool: 'hard', // Active brush module state tracking
      lastX: 0,
      lastY: 0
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

    // --- HARDWARE CAMERA STREAM METHODS ---
    async bootWebcam() {
      if (this.streamReference) {
        this.killWebcam();
      }
      try {
        const constraints = {
          video: { facingMode: this.cameraFacingMode, aspectRatio: 4 / 3 },
          audio: false
        };
        this.streamReference = await navigator.mediaDevices.getUserMedia(constraints);
        const videoElement = this.$refs.webcamFeed;
        if (videoElement) {
          videoElement.srcObject = this.streamReference;
          this.isCameraLive = true;
        }
      } catch (err) {
        console.error("Webcam link connection error: ", err);
        alert("Unable to hook camera lens matrix device framework permissions.");
      }
    },
    killWebcam() {
      if (this.streamReference) {
        this.streamReference.getTracks().forEach(track => track.stop());
        this.streamReference = null;
      }
      this.isCameraLive = false;
    },
    async switchCameraMode(mode) {
      if (this.cameraFacingMode === mode) return;
      this.cameraFacingMode = mode;
      if (this.isCameraLive) {
        await this.bootWebcam();
      }
    },
    captureSnapshot() {
      const video = this.$refs.webcamFeed;
      const canvas = this.$refs.drawCanvas;
      if (!video || !canvas || !this.ctx) return;

      this.ctx.save();
      this.ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Continuous Analog Grayscale Transformation Channel mapping loop
      const imgData = this.ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = luma;
        data[i + 1] = luma;
        data[i + 2] = luma;
      }
      this.ctx.putImageData(imgData, 0, 0);
      this.ctx.restore();

      this.killWebcam();
    },

    // --- BRUSH & ADVANCED SMEAR MECHANICS DISPATCHER ---
    startDrawing(e) {
      if (this.isCameraLive) return;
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
      const canvas = this.$refs.drawCanvas;
      if (this.currentTool === 'smear') {
        this.applyAnalogSmear(this.lastX, this.lastY, targetX, targetY);
      } else {
        this.setupBrushProperties();
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(targetX, targetY);
        this.ctx.stroke();
      }
      this.lastX = targetX;
      this.lastY = targetY;
    },
    setupBrushProperties() {
      this.ctx.save();
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';

      if (this.currentTool === 'eraser') {
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 24;
        this.ctx.shadowBlur = 0;
      } else if (this.currentTool === 'soft') {
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 6;
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = '#ffffff'; // Adds soft feather blooming vector values
      } else {
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 8;
        this.ctx.shadowBlur = 0;
      }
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
  box-sizing: border-box;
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
  margin-bottom: 12px;
  position: relative;
  z-index: 1;
}

.paint-surface {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
  position: relative;
  z-index: 1; 
}

.camera-stream-layer {
  position: absolute;
  top: 0;
  left: 0;
width: 100%;height: 100%;object-fit: cover;background-color: #000000;z-index: 3;opacity: 0.65;pointer-events: none;}.camera-control-deck {width: 100%;margin-bottom: 12px;box-sizing: border-box;}.lens-selector-rack {display: flex;gap: 6px;margin-bottom: 8px;}.lens-btn {flex: 1;background-color: #1c1c1e;border: 1px solid #2a2a2a;color: #8a8a8f;padding: 8px;font-family: inherit;font-size: 10px;font-weight: bold;border-radius: 4px;cursor: pointer;}.lens-btn.active {border-color: #ff3366;color: #ff3366;background-color: #2a1a1f;}.camera-action-group {display: flex;gap: 8px;}.action-panel-btn {width: 100%;background-color: #242426;border: 1px solid #3a3a3c;color: #ffffff;padding: 12px;font-family: inherit;font-size: 11px;font-weight: bold;border-radius: 4px;cursor: pointer;}.action-panel-btn.camera-on {border-color: #ff3366;color: #ff3366;text-shadow: 0 0 4px rgba(255, 51, 102, 0.3);}.action-panel-btn.snapshot-btn {flex: 2;border-color: #00ffcc;color: #00ffcc;text-shadow: 0 0 4px rgba(0, 255, 204, 0.3);}.action-panel-btn.camera-off {flex: 1;color: #8a8a8f;}/* Restored Tool Selection Deck Styles spacing properties */.tool-selector-rack {display: grid;grid-template-columns: repeat(4, 1fr);gap: 8px;margin-bottom: 12px;}.tool-btn {background-color: #2c2c2e;border: 1px solid #3a3a3c;color: #a0a0a5;font-family: inherit;font-size: 10px;font-weight: bold;padding: 8px 4px;border-radius: 4px;cursor: pointer;white-space: nowrap;}.tool-btn.active {border-color: #00ffcc;color: #00ffcc;background-color: #1a2a26;text-shadow: 0 0 4px rgba(0, 255, 204, 0.4);}.tool-btn.eraser-btn.active {border-color: #ff3366;color: #ff3366;background-color: #2a1a1f;text-shadow: 0 0 4px rgba(255, 51, 102, 0.4);}.scanner-console {background-color: #1c1c1e;border: 2px solid #2a2a2a;border-radius: 6px;padding: 12px;display: flex;gap: 12px;box-sizing: border-box;}.console-btn {flex: 1;background-color: #2c2c2e;border: 1px solid #3a3a3c;color: #e0e0e0;font-family: inherit;padding: 12px;font-size: 12px;border-radius: 4px;cursor: pointer;}.console-btn.inject-btn {border-color: #00ffcc;color: #00ffcc;text-shadow: 0 0 4px rgba(0, 255, 204, 0.3);}</style>
