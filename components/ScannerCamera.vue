<template>
  <div class="camera-subsystem">
    <div class="camera-control-deck">
      <div v-if="isLive" class="lens-selector-rack">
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
      
      <button v-if="!isLive" class="action-panel-btn camera-on" @click="bootWebcam">START VECTOR CAMERA FEED</button>
      <div v-else class="camera-action-group">
        <button class="action-panel-btn snapshot-btn" @click="triggerSnapshot">CAPTURE ARTWORK FRAME</button>
        <button class="action-panel-btn camera-off" @click="killWebcam">CANCEL FEED</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ScannerCamera',
  props: {
    videoElementRef: { type: Object, default: null }
  },
  emits: ['snapshot-captured', 'camera-state-change'],
  data() {
    return { isLive: false, streamReference: null, cameraFacingMode: 'environment' };
  },
  beforeUnmount() { this.killWebcam(); },
  methods: {
    async bootWebcam() {
      if (this.streamReference) this.killWebcam();
      try {
        const constraints = { video: { facingMode: this.cameraFacingMode, aspectRatio: 4 / 3 }, audio: false };
        this.streamReference = await navigator.mediaDevices.getUserMedia(constraints);
        
        const videoElement = this.videoElementRef;
        if (videoElement) {
          videoElement.srcObject = this.streamReference;
          this.isLive = true;
          this.$emit('camera-state-change', true);
        }
      } catch (err) {
        console.error("Camera system hardware toggle error:", err);
        alert("Camera link unavailable. Verify active app system permissions.");
      }
    },
    killWebcam() {
      if (this.streamReference) { 
        this.streamReference.getTracks().forEach(track => track.stop()); 
        this.streamReference = null; 
      }
      if (this.videoElementRef) {
        this.videoElementRef.srcObject = null;
      }
      this.isLive = false; 
      this.$emit('camera-state-change', false);
    },
    async switchCameraMode(mode) {
      if (this.cameraFacingMode === mode) return;
      this.cameraFacingMode = mode; 
      if (this.isLive) await this.bootWebcam();
    },
    triggerSnapshot() {
      if (this.videoElementRef) { 
        this.$emit('snapshot-captured', this.videoElementRef); 
        this.killWebcam(); 
      }
    }
  }
};
</script>

<style scoped>
.camera-control-deck { width: 100%; position: relative; z-index: 12; box-sizing: border-box; }
.lens-selector-rack { display: flex; gap: 6px; margin-bottom: 8px; }
.lens-btn { flex: 1; background-color: #1c1c1e; border: 1px solid #2a2a2a; color: #8a8a8f; padding: 8px; font-family: inherit; font-size: 10px; font-weight: bold; border-radius: 4px; cursor: pointer; }
.lens-btn.active { border-color: #ff3366; color: #ff3366; background-color: #2a1a1f; }
.camera-action-group { display: flex; gap: 8px; }
.action-panel-btn { width: 100%; background-color: #242426; border: 1px solid #3a3a3c; color: #ffffff; padding: 12px; font-family: inherit; font-size: 11px; font-weight: bold; border-radius: 4px; cursor: pointer; }
.action-panel-btn.camera-on { border-color: #ff3366; color: #ff3366; text-shadow: 0 0 4px rgba(255, 51, 102, 0.3); }
.action-panel-btn.snapshot-btn { flex: 2; border-color: #00ffcc; color: #00ffcc; text-shadow: 0 0 4px rgba(0, 255, 204, 0.3); }
.action-panel-btn.camera-off { flex: 1; color: #8a8a8f; }
</style>

