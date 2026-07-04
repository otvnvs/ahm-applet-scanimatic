<template>
  <div class="scanimate-mobile-app">
    <!-- Header with View Toggle Tabs -->
    <header class="app-header">
      <div class="nav-tabs">
        <button 
          class="tab-btn" 
          :class="{ active: currentView === 'console' }"
          @click="currentView = 'console'"
        >
          CONSOLE
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: currentView === 'scanner' }"
          @click="currentView = 'scanner'"
        >
          ARTWORK SCANNER
        </button>
      </div>
      <span class="status-indicator">● {{ currentView === 'console' ? 'RASTER MOD' : 'INPUT CAPTURE' }}</span>
    </header>

    <!-- Main View Routing Area -->
    <main class="view-content">
      <!-- Screen 1: Scanimate Oscilloscope Console -->
      <div v-show="currentView === 'console'" class="view-wrapper">
        <section class="viewport-container">

<!-- Inside index.vue lines 21-31 -> replace the <VideoCanvas /> tag entry with this: -->
<VideoCanvas 
  :frequency="freqValue" 
  :amplitude="ampValue" 
  :xPosition="xPosValue"
  :yPosition="yPosValue"
  :matrixMix="mixValue"
  :globalScale="scaleValue"
  :lineDither="ditherValue"
  :sourceArtwork="savedArtwork"
  @update-position="data => { xPosValue = data.x; yPosValue = data.y; }"
  @update-scale="val => { scaleValue = val; }"
/>

        </section>

<!-- Replace your complete <section class="control-rack"> inside index.vue -->
<section class="control-rack">
  <div class="rack-header">ANALOG ANIMATION COMPUTER CONTROL DECK</div>
  
<div class="knob-grid">
  <ControlKnob label="OSC FREQ" :min="1" :max="30" v-model="freqValue" />
  <ControlKnob label="OSC AMP" :min="0" :max="120" v-model="ampValue" />
  <ControlKnob label="X-POSITION" :min="-100" :max="100" v-model="xPosValue" />
  <ControlKnob label="Y-POSITION" :min="-100" :max="100" v-model="yPosValue" />
  <ControlKnob label="MATRIX MIX" :min="0" :max="100" v-model="mixValue" />
  <ControlKnob label="GLOBAL SIZE" :min="50" :max="150" v-model="scaleValue" />
  <ControlKnob label="LINE DITHER" :min="2" :max="16" v-model="ditherValue" />
</div>

  <div class="action-row">
    <button class="retro-btn" @click="resetControls">RESET PATCH</button>
    <button class="retro-btn active">INT INTENSITY</button>
  </div>
</section>


      </div>

      <!-- Screen 2: Artwork Template Creator -->
      <div v-if="currentView === 'scanner'" class="view-wrapper">
        <ArtworkScanner @save-artwork="handleArtworkUpdate" />
      </div>
    </main>
  </div>
</template>

<script>
import VideoCanvas from './components/VideoCanvas.vue';
import ControlKnob from './components/ControlKnob.vue';
import ArtworkScanner from './components/ArtworkScanner.vue';

export default {
  name: 'ScanimateApp',
  components: {
    VideoCanvas,
    ControlKnob,
    ArtworkScanner
  },
data() {
  return {
    currentView: 'console',
    freqValue: 5,
    ampValue: 0,
    xPosValue: 0,      // Centers the image horizontally at zero baseline
    yPosValue: 0,      // Centers the image vertically at zero baseline
    mixValue: 100,
    scaleValue: 100,
    ditherValue: 6,
    savedArtwork: null
  };
},
methods: {
  resetControls() {
    this.freqValue = 5;
    this.ampValue = 0;
    this.shiftValue = 0;
    this.mixValue = 100;
    this.scaleValue = 100;
    this.ditherValue = 6;
  },
  handleArtworkUpdate(canvasDataUrl) {
    this.savedArtwork = canvasDataUrl;
    // Keep user settings intact upon hot injection pass
    this.currentView = 'console';
  }
}
};
</script>

<style scoped>
.scanimate-mobile-app {
  background-color: #121212;
  color: #e0e0e0;
  font-family: 'Courier New', Courier, monospace;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 12px;
  box-sizing: border-box;
  overflow: hidden;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #222;
  padding-bottom: 8px;
  margin-bottom: 12px;
}

.nav-tabs {
  display: flex;
  gap: 8px;
}

.tab-btn {
  background: none;
  border: 1px solid #3a3a3c;
  color: #8a8a8f;
  font-family: inherit;
  font-size: 11px;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
}

.tab-btn.active {
  background-color: #2c2c2e;
  border-color: #00ffcc;
  color: #00ffcc;
  text-shadow: 0 0 4px rgba(0, 255, 204, 0.4);
}

.status-indicator {
  font-size: 11px;
  color: #00ffcc;
  text-shadow: 0 0 5px #00ffcc;
}

.view-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.view-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.viewport-container {
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: #080808;
  border: 3px solid #2a2a2a;
  border-radius: 8px;
  position: relative;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.9);
  margin-bottom: 16px;
  box-sizing: border-box;
}

.control-rack {
  background-color: #1c1c1e;
  border: 2px solid #2a2a2a;
  border-radius: 6px;
  padding: 10px;
  box-sizing: border-box;
}

.rack-header {
  font-size: 11px;
  color: #8a8a8f;
  margin-bottom: 12px;
  letter-spacing: 0.5px;
  text-align: center;
  border-bottom: 1px dashed #2a2a2a;
  padding-bottom: 4px;
}

.knob-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.action-row {
  display: flex;
  gap: 10px;
}

.retro-btn {
  flex: 1;
  background-color: #2c2c2e;
  border: 1px solid #3a3a3c;
  color: #e0e0e0;
  font-family: inherit;
  padding: 10px;
  font-size: 12px;
  border-radius: 4px;
  cursor: pointer;
}

.retro-btn.active {
  border-color: #ff3366;
  color: #ff3366;
  text-shadow: 0 0 4px rgba(255, 51, 102, 0.4);
}
</style>

