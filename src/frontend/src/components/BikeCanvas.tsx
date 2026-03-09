import React, { useEffect, useRef } from "react";
import type {
  BikeCustomization,
  FairingShape,
  WheelStyle,
} from "../hooks/useBikeCustomization";

interface BikeCanvasProps {
  customization: BikeCustomization;
}

function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [
        Number.parseInt(result[1], 16),
        Number.parseInt(result[2], 16),
        Number.parseInt(result[3], 16),
      ]
    : [200, 50, 50];
}

function lighten(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.min(255, r + amount)},${Math.min(255, g + amount)},${Math.min(255, b + amount)})`;
}

function darken(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.max(0, r - amount)},${Math.max(0, g - amount)},${Math.max(0, b - amount)})`;
}

export function BikeCanvas({ customization }: BikeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = "#0a0a0f";
    ctx.fillRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Shadow under bike
    const shadowGrad = ctx.createRadialGradient(
      W / 2,
      H - 30,
      10,
      W / 2,
      H - 30,
      180,
    );
    shadowGrad.addColorStop(0, "rgba(0,0,0,0.6)");
    shadowGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, H - 80, W, 80);

    const cx = W / 2;
    const cy = H / 2 + 10;
    const scale = Math.min(W, H) / 420;

    // ---- REAR WHEEL ----
    drawWheel(
      ctx,
      cx - 130 * scale,
      cy + 60 * scale,
      65 * scale,
      customization.wheelStyle,
      customization.wheelColor,
      customization.accentColor,
    );

    // ---- FRONT WHEEL ----
    drawWheel(
      ctx,
      cx + 130 * scale,
      cy + 60 * scale,
      60 * scale,
      customization.wheelStyle,
      customization.wheelColor,
      customization.accentColor,
    );

    // ---- SWINGARM ----
    ctx.strokeStyle = darken(customization.frameColor, -20);
    ctx.lineWidth = 10 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 130 * scale, cy + 60 * scale);
    ctx.lineTo(cx - 30 * scale, cy + 20 * scale);
    ctx.stroke();

    // ---- FRAME ----
    ctx.strokeStyle = customization.frameColor;
    ctx.lineWidth = 14 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 30 * scale, cy + 20 * scale);
    ctx.lineTo(cx + 20 * scale, cy - 40 * scale);
    ctx.lineTo(cx + 80 * scale, cy - 20 * scale);
    ctx.lineTo(cx + 130 * scale, cy + 60 * scale);
    ctx.stroke();

    // ---- FAIRING / BODY ----
    drawFairing(
      ctx,
      cx,
      cy,
      scale,
      customization.fairingShape,
      customization.bodyColor,
      customization.accentColor,
      customization.decalColor,
    );

    // ---- SEAT ----
    ctx.fillStyle = customization.seatColor;
    ctx.beginPath();
    ctx.ellipse(
      cx - 50 * scale,
      cy - 30 * scale,
      55 * scale,
      14 * scale,
      -0.15,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.strokeStyle = lighten(customization.seatColor, 40);
    ctx.lineWidth = 1;
    ctx.stroke();

    // ---- EXHAUST ----
    drawExhaust(
      ctx,
      cx,
      cy,
      scale,
      customization.exhaustStyle,
      customization.engineAccentColor,
    );

    // ---- ENGINE ----
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.roundRect(
      cx - 20 * scale,
      cy + 5 * scale,
      60 * scale,
      40 * scale,
      4 * scale,
    );
    ctx.fill();
    ctx.strokeStyle = customization.engineAccentColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Engine fins
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = customization.engineAccentColor;
      ctx.fillRect(
        cx - 15 * scale + i * 14 * scale,
        cy + 8 * scale,
        10 * scale,
        3 * scale,
      );
    }

    // ---- WINDSHIELD ----
    if (customization.fairingShape !== "naked") {
      ctx.fillStyle = `${customization.windshieldTint}aa`;
      ctx.beginPath();
      ctx.moveTo(cx + 60 * scale, cy - 60 * scale);
      ctx.lineTo(cx + 100 * scale, cy - 90 * scale);
      ctx.lineTo(cx + 120 * scale, cy - 60 * scale);
      ctx.lineTo(cx + 90 * scale, cy - 40 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // ---- RACING NUMBER ----
    if (customization.racingNumber) {
      const numX = cx + 10 * scale;
      const numY = cy - 10 * scale;
      ctx.fillStyle = customization.decalColor;
      ctx.beginPath();
      ctx.ellipse(numX, numY, 28 * scale, 20 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = customization.accentColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = customization.bodyColor;
      ctx.font = `bold ${18 * scale}px Orbitron, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(customization.racingNumber.slice(0, 3), numX, numY);
    }

    // ---- CARBON FIBER ACCENTS ----
    if (customization.carbonFiberAccents) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 1;
      for (let i = -5; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 20 * scale + i * 8 * scale, cy - 50 * scale);
        ctx.lineTo(cx - 10 * scale + i * 8 * scale, cy - 20 * scale);
        ctx.stroke();
      }
      ctx.restore();
    }

    // ---- SPONSOR BADGE ----
    if (customization.sponsorBadge) {
      ctx.fillStyle = customization.accentColor;
      ctx.beginPath();
      ctx.roundRect(
        cx - 100 * scale,
        cy - 55 * scale,
        40 * scale,
        14 * scale,
        2 * scale,
      );
      ctx.fill();
      ctx.fillStyle = "#000";
      ctx.font = `bold ${7 * scale}px Orbitron, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SPONSOR", cx - 80 * scale, cy - 48 * scale);
    }

    // ---- HEADLIGHT ----
    const headlightGrad = ctx.createRadialGradient(
      cx + 145 * scale,
      cy + 20 * scale,
      2,
      cx + 145 * scale,
      cy + 20 * scale,
      20 * scale,
    );
    headlightGrad.addColorStop(0, "rgba(255,255,200,0.9)");
    headlightGrad.addColorStop(1, "rgba(255,255,200,0)");
    ctx.fillStyle = headlightGrad;
    ctx.beginPath();
    ctx.ellipse(
      cx + 145 * scale,
      cy + 20 * scale,
      18 * scale,
      12 * scale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // ---- NEON UNDERGLOW ----
    const glowGrad = ctx.createLinearGradient(
      cx - 150 * scale,
      H - 40,
      cx + 150 * scale,
      H - 40,
    );
    glowGrad.addColorStop(0, "rgba(0,0,0,0)");
    glowGrad.addColorStop(0.3, `${customization.accentColor}44`);
    glowGrad.addColorStop(0.7, `${customization.accentColor}44`);
    glowGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(cx - 150 * scale, H - 50, 300 * scale, 20);
  }, [customization]);

  return (
    <canvas
      ref={canvasRef}
      width={700}
      height={320}
      className="w-full h-full"
      style={{ imageRendering: "crisp-edges" }}
    />
  );
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  style: WheelStyle,
  color: string,
  accentColor: string,
) {
  // Tire
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = r * 0.28;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();

  // Rim
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Spokes / design
  if (style === "spoke") {
    ctx.strokeStyle = color;
    ctx.lineWidth = r * 0.06;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(
        x + Math.cos(angle) * r * 0.15,
        y + Math.sin(angle) * r * 0.15,
      );
      ctx.lineTo(
        x + Math.cos(angle) * r * 0.68,
        y + Math.sin(angle) * r * 0.68,
      );
      ctx.stroke();
    }
  } else if (style === "mesh") {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = r * 0.04;
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(
        x + Math.cos(angle) * r * 0.68,
        y + Math.sin(angle) * r * 0.68,
      );
      ctx.stroke();
    }
  } else if (style === "solid") {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0a0a0f";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === "carbon") {
    ctx.strokeStyle = "#333";
    ctx.lineWidth = r * 0.05;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * r * 0.2, y + Math.sin(angle) * r * 0.2);
      ctx.lineTo(
        x + Math.cos(angle + Math.PI * 0.4) * r * 0.65,
        y + Math.sin(angle + Math.PI * 0.4) * r * 0.65,
      );
      ctx.stroke();
    }
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = r * 0.03;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Hub
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = r * 0.04;
  ctx.stroke();

  // Brake disc
  ctx.strokeStyle = "#555";
  ctx.lineWidth = r * 0.08;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 1.5);
  ctx.stroke();
}

function drawFairing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  shape: FairingShape,
  bodyColor: string,
  accentColor: string,
  decalColor: string,
) {
  const grad = ctx.createLinearGradient(
    cx - 100 * scale,
    cy - 80 * scale,
    cx + 100 * scale,
    cy + 20 * scale,
  );
  grad.addColorStop(0, lighten(bodyColor, 60));
  grad.addColorStop(0.4, bodyColor);
  grad.addColorStop(1, darken(bodyColor, 60));

  ctx.fillStyle = grad;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2 * scale;

  if (shape === "aggressive") {
    ctx.beginPath();
    ctx.moveTo(cx - 110 * scale, cy + 10 * scale);
    ctx.lineTo(cx - 80 * scale, cy - 60 * scale);
    ctx.lineTo(cx - 20 * scale, cy - 80 * scale);
    ctx.lineTo(cx + 60 * scale, cy - 70 * scale);
    ctx.lineTo(cx + 140 * scale, cy + 10 * scale);
    ctx.lineTo(cx + 80 * scale, cy + 30 * scale);
    ctx.lineTo(cx - 50 * scale, cy + 30 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Accent stripe
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 100 * scale, cy - 20 * scale);
    ctx.lineTo(cx + 120 * scale, cy - 20 * scale);
    ctx.stroke();
  } else if (shape === "standard") {
    ctx.beginPath();
    ctx.moveTo(cx - 100 * scale, cy + 15 * scale);
    ctx.quadraticCurveTo(
      cx - 90 * scale,
      cy - 70 * scale,
      cx + 50 * scale,
      cy - 65 * scale,
    );
    ctx.lineTo(cx + 130 * scale, cy + 15 * scale);
    ctx.lineTo(cx + 70 * scale, cy + 35 * scale);
    ctx.lineTo(cx - 40 * scale, cy + 35 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === "touring") {
    ctx.beginPath();
    ctx.moveTo(cx - 120 * scale, cy + 20 * scale);
    ctx.quadraticCurveTo(
      cx - 100 * scale,
      cy - 80 * scale,
      cx + 40 * scale,
      cy - 75 * scale,
    );
    ctx.quadraticCurveTo(
      cx + 120 * scale,
      cy - 60 * scale,
      cx + 140 * scale,
      cy + 20 * scale,
    );
    ctx.lineTo(cx + 80 * scale, cy + 40 * scale);
    ctx.lineTo(cx - 60 * scale, cy + 40 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === "naked") {
    ctx.beginPath();
    ctx.moveTo(cx - 60 * scale, cy + 10 * scale);
    ctx.lineTo(cx - 40 * scale, cy - 50 * scale);
    ctx.lineTo(cx + 30 * scale, cy - 55 * scale);
    ctx.lineTo(cx + 80 * scale, cy + 10 * scale);
    ctx.lineTo(cx + 40 * scale, cy + 30 * scale);
    ctx.lineTo(cx - 20 * scale, cy + 30 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Decal stripe
  ctx.strokeStyle = `${decalColor}cc`;
  ctx.lineWidth = 3 * scale;
  ctx.setLineDash([8 * scale, 4 * scale]);
  ctx.beginPath();
  ctx.moveTo(cx - 80 * scale, cy - 10 * scale);
  ctx.lineTo(cx + 100 * scale, cy - 10 * scale);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawExhaust(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  style: string,
  color: string,
) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";

  if (style === "dual") {
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(cx + 20 * scale, cy + 40 * scale);
    ctx.quadraticCurveTo(
      cx + 60 * scale,
      cy + 55 * scale,
      cx + 100 * scale,
      cy + 45 * scale,
    );
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 20 * scale, cy + 48 * scale);
    ctx.quadraticCurveTo(
      cx + 60 * scale,
      cy + 63 * scale,
      cx + 100 * scale,
      cy + 53 * scale,
    );
    ctx.stroke();
    // Exhaust tips
    ctx.fillStyle = "#333";
    ctx.beginPath();
    ctx.ellipse(
      cx + 100 * scale,
      cy + 45 * scale,
      6 * scale,
      4 * scale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      cx + 100 * scale,
      cy + 53 * scale,
      6 * scale,
      4 * scale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  } else if (style === "single") {
    ctx.lineWidth = 9 * scale;
    ctx.beginPath();
    ctx.moveTo(cx + 20 * scale, cy + 44 * scale);
    ctx.quadraticCurveTo(
      cx + 60 * scale,
      cy + 60 * scale,
      cx + 105 * scale,
      cy + 50 * scale,
    );
    ctx.stroke();
    ctx.fillStyle = "#333";
    ctx.beginPath();
    ctx.ellipse(
      cx + 105 * scale,
      cy + 50 * scale,
      8 * scale,
      5 * scale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  } else if (style === "underbelly") {
    ctx.lineWidth = 8 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 20 * scale, cy + 45 * scale);
    ctx.quadraticCurveTo(
      cx + 20 * scale,
      cy + 70 * scale,
      cx + 80 * scale,
      cy + 65 * scale,
    );
    ctx.stroke();
  } else if (style === "high-mount") {
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(cx + 20 * scale, cy + 40 * scale);
    ctx.quadraticCurveTo(
      cx + 50 * scale,
      cy + 20 * scale,
      cx + 90 * scale,
      cy + 10 * scale,
    );
    ctx.stroke();
    ctx.fillStyle = "#333";
    ctx.beginPath();
    ctx.ellipse(
      cx + 90 * scale,
      cy + 10 * scale,
      7 * scale,
      5 * scale,
      -0.3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}
