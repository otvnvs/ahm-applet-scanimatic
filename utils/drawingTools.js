/**
 * Configures the native canvas 2D context styling hooks based on the active tool mode selection.
 */
export function setupBrushProperties(ctx, toolType) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (toolType === 'eraser') {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 24;
    ctx.shadowBlur = 0;
  } else if (toolType === 'soft') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ffffff';
  } else {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.shadowBlur = 0;
  }
}

/**
 * Emulates the classic Scanimate video phosphor smudge trail decay logic.
 */
export function applyAnalogSmear(ctx, canvas, x1, y1, x2, y2) {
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
    
    ctx.save();
    ctx.beginPath();
    ctx.arc(curX, curY, radius, 0, Math.PI * 2);
    ctx.clip();
    
    ctx.drawImage(
      canvas,
      curX - radius, curY - radius, radius * 2, radius * 2,
      curX - radius + (dx * 0.15), curY - radius + (dy * 0.15), radius * 2, radius * 2
    );
    ctx.restore();
  }
}

/**
 * Implements the retro high-contrast luminance threshold filter using a dynamic slider variable.
 */
export function processLuminanceThreshold(ctx, width, height, thresholdValue) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    // Standard luminosity weight calculation formula
    const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    
    // Compare directly against the operator's real-time slider input value
    const binaryContrast = luma > thresholdValue ? 255 : 0;
    
    data[i] = binaryContrast;
    data[i + 1] = binaryContrast;
    data[i + 2] = binaryContrast;
  }
  
  ctx.putImageData(imgData, 0, 0);
}
