/**
 * Calculates the exact Y pixel coordinate layout for the Scanimate raster signal wave.
 */
export function calculateWaveY(x, width, height, frequency, amplitude, phase) {
  const centerY = height / 2;
  // Normalized sine vector transformation logic
  return centerY + Math.sin((x / width) * frequency * Math.PI + phase) * amplitude;
}

/**
 * Calculates the horizontal (X) and vertical (Y) raster offsets based on Scanimate oscillator variables.
 */
export function applyAnalogDistortion(x, y, freq, amp, phase, shift) {
  // Translate a continuous sine wave pattern to alter horizontal deflection coils
  const horizontalWave = Math.sin((y * freq * 0.05) + phase) * amp;
  
  // Calculate final scan-line coordinates with raster positional shift values added
  return {
    distortedX: x + horizontalWave,
    distortedY: y + (shift * 0.2)
  };
}

