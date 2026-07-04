/**
 * Calculates the exact Y pixel coordinate layout for the Scanimate raster signal wave.
 */
export function calculateWaveY(x, width, height, frequency, amplitude, phase) {
  const centerY = height / 2;
  // Normalized sine vector transformation logic
  return centerY + Math.sin((x / width) * frequency * Math.PI + phase) * amplitude;
}

