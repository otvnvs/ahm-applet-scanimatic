<template>
  <div class="scanimate-mobile-app">
    <!-- Header -->
    <header class="app-header">
      <h1 class="logo">SCANIMATE CONSOLE</h1>
      <span class="status-indicator">● ANALOG READY</span>
    </header>

    <!-- Top Section: Fake Vector Canvas CRT Viewport -->
    <section class="viewport-container">
      <VideoCanvas :frequency="freqValue" :amplitude="ampValue" />
    </section>

    <!-- Bottom Section: Modular Grid Control Racks -->
    <section class="control-rack">
      <div class="rack-header">ANIMATION CONTROL PANEL</div>
      
      <div class="knob-grid">
        <ControlKnob 
          label="OSC FREQ" 
          :min="1" 
          :max="20" 
          v-model="freqValue" 
        />
        <ControlKnob 
          label="OSC AMP" 
          :min="10" 
          :max="80" 
          v-model="ampValue" 
        />
        <ControlKnob 
          label="RASTER SHIFT" 
          :min="0" 
          :max="100" 
          v-model="shiftValue" 
        />
        <ControlKnob 
          label="MATRIX MIX" 
          :min="0" 
          :max="100" 
          v-model="mixValue" 
        />
      </div>

      <!-- Retro Toggle Buttons Section -->
      <div class="action-row">
        <button class="retro-btn" @click="resetControls">RESET PATCH</button>
        <button class="retro-btn active">INT INTENSITY</button>
      </div>
    </section>
  </div>
</template>

<script>
import VideoCanvas from './components/VideoCanvas.vue';
import ControlKnob from './components/ControlKnob.vue';

export default {
  name: 'ScanimateApp',
  components: {
    VideoCanvas,
    ControlKnob
  },
  data() {
    return {
      freqValue: 5,
      ampValue: 40,
      shiftValue: 10,
      mixValue: 50
    };
  },
  methods: {
    resetControls() {
      this.freqValue = 5;
      this.ampValue = 40;
      this.shiftValue = 10;
      this.mixValue = 50;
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

.logo {
  font-size: 16px;
  letter-spacing: 1px;
  color: #ffffff;
  margin: 0;
}

.status-indicator {
  font-size: 11px;
  color: #00ffcc;
  text-shadow: 0 0 5px #00ffcc;
}

.viewport-container {
  width: 100%; /* Take up full available horizontal width */
  aspect-ratio: 4 / 3; /* Strictly enforces 4:3 old television geometry */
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
  padding: 10px; /* Reduced from 12px to save horizontal space */
  box-sizing: border-box; /* Ensures padding stays inside the box width */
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
  /* Auto-fit columns dynamically drop to single-column if width falls below 140px */
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); 
  gap: 10px; /* Reduced gap from 16px to give sliders more run-room */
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

