'use client';

import { forwardRef } from 'react';

export function drawFrameToCanvas(
  canvas,
  img,
  fallbackFrameIndex = 0,
  totalFrames = 150,
  variantLabel = ''
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  if (!img) {
    ctx.fillStyle = '#b6f04a';
    ctx.font = '600 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `[${variantLabel.toUpperCase()}] FRAME ${fallbackFrameIndex + 1} / ${totalFrames}`,
      width / 2,
      height / 2
    );
    return;
  }

  // object-fit: cover نضيف على كل الشاشات لأن كل شاشة واخدة الفيديو المناسب لأبعادها
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = width / height;

  let renderWidth, renderHeight, offsetX, offsetY;

  if (imgRatio > canvasRatio) {
    renderHeight = height;
    renderWidth = height * imgRatio;
    offsetX = (width - renderWidth) / 2;
    offsetY = 0;
  } else {
    renderWidth = width;
    renderHeight = width / imgRatio;
    offsetX = 0;
    offsetY = (height - renderHeight) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
}

const HeroCanvas = forwardRef(function HeroCanvas(_, ref) {
  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
});

export default HeroCanvas;