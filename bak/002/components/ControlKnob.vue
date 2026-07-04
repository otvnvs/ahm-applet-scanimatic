<template>
  <div class="knob-container">
    <span class="knob-label">{{ label }}</span>
    <div class="knob-control">
      <!-- Input range representing an abstracted analog control knob -->
      <input 
        type="range" 
        :min="min" 
        :max="max" 
        :value="modelValue" 
        @input="$emit('update:modelValue', Number($event.target.value))"
        class="retro-slider"
      />
      <div class="knob-value-display">{{ modelValue }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ControlKnob',
  props: {
    label: { type: String, required: true },
    modelValue: { type: Number, required: true },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 }
  },
  emits: ['update:modelValue']
};
</script>

<style scoped>
.knob-container {
  display: flex;
  flex-direction: column;
  background-color: #242426;
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #2d2d30;
}

.knob-label {
  font-size: 10px;
  color: #ff3366;
  margin-bottom: 6px;
  font-weight: bold;
}

.knob-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.retro-slider {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  background: #121212;
  height: 6px;
  border-radius: 3px;
  outline: none;
}

.retro-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #e0e0e0;
  cursor: pointer;
  border: 2px solid #ff3366;
}

.knob-value-display {
  font-size: 11px;
  color: #00ffcc;
  min-width: 24px;
  text-align: right;
}
</style>

