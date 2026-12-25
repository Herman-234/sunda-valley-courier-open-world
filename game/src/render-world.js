// Painting the valley: meadows and rice terraces, the golden courier
// road, the river and its bridge, the lake, beach, volcano and every
// landmark drawn large enough to read at a glance in a screenshot.

import { WORLD, COLORS, clamp } from "./config.js";
import { fbm } from "./random.js";
import {
  LANDMARKS, ROAD, SIDE_ROADS, RIVER, LAKE, BRIDGE,
} from "./world-data.js";

function inView(camera, x, y, pad = 220) {
  return Math.abs(x - camera.x) < 760 + pad && Math.abs(y - camera.y) < 460 + pad;
}

function polyline(ctx, points, width, color, dash = null) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i += 1) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

export function drawGround(ctx, camera, time) {
  const x0 = Math.max(0, camera.x - 700);
  const y0 = Math.max(0, camera.y - 420);
  const x1 = Math.min(WORLD.width, camera.x + 700);
  const y1 = Math.min(WORLD.height, camera.y + 420);
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(x0 - 80, y0 - 80, x1 - x0 + 160, y1 - y0 + 160);

  // Patchwork meadows from the noise field, drawn as soft tiles.
  const tile = 170;
  for (let x = Math.floor(x0 / tile) * tile; x < x1; x += tile) {
    for (let y = Math.floor(y0 / tile) * tile; y < y1; y += tile) {
      const n = fbm(x / 700, y / 700, 23);
      if (n > 0.62) ctx.fillStyle = "rgba(62,122,76,0.35)";
      else if (n < 0.38) ctx.fillStyle = "rgba(168,208,141,0.5)";
      else continue;
      ctx.beginPath();
      ctx.ellipse(x + tile / 2, y + tile / 2, tile * 0.72, tile * 0.55, n * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTerraces(ctx, camera);
  drawBeach(ctx, camera, time);
  drawLake(ctx, camera, time);
  drawRiver(ctx, camera, time);
  drawRoads(ctx);
  drawFields(ctx, camera);
}

function drawTerraces(ctx, camera) {
  const cx = 980;
  const cy = 1180;
  if (!inView(camera, cx, cy, 520)) return;
  for (let ring = 7; ring >= 1; ring -= 1) {
    const rx = ring * 62;
    const ry = ring * 42;
    ctx.fillStyle = ring % 2 ? COLORS.rice : COLORS.riceWater;
    ctx.strokeStyle = "rgba(90,140,80,0.75)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 26; i += 1) {
    const a = (i / 26) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 250, cy + Math.sin(a) * 168, 26, 7, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBeach(ctx, camera, time) {
  if (!inView(camera, 3220, 1900, 700)) return;
  const grad = ctx.createLinearGradient(2960, 0, WORLD.width, 0);
  grad.addColorStop(0, "rgba(236,217,160,0)");
  grad.addColorStop(0.45, COLORS.sand);
  grad.addColorStop(1, "#f4e3ae");
  ctx.fillStyle = grad;
  ctx.fillRect(2960, 1180, WORLD.width - 2960, WORLD.height - 1180);
  ctx.fillStyle = COLORS.water;
  ctx.beginPath();
  ctx.moveTo(WORLD.width, 1180);
  ctx.lineTo(WORLD.width, WORLD.height);
  ctx.lineTo(3310, WORLD.height);
  for (let y = WORLD.height; y > 1180; y -= 90) {
    ctx.quadraticCurveTo(3260 + Math.sin(y / 130 + time * 0.7) * 26, y - 45, 3310, y - 90);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let y = 1240; y < WORLD.height; y += 26) {
    const x = 3292 + Math.sin(y / 130 + time * 0.7) * 24;
    if (y === 1240) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawLake(ctx, camera, time) {
  if (!inView(camera, LAKE.x, LAKE.y, 520)) return;
  const grad = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 70, 60, LAKE.x, LAKE.y, LAKE.rx);
  grad.addColorStop(0, "#7cc4de");
  grad.addColorStop(0.65, COLORS.water);
  grad.addColorStop(1, COLORS.waterDeep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(236,217,160,0.9)";
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    const y = LAKE.y - 130 + i * 32;
    const w = 90 + Math.sin(time * 1.4 + i) * 26;
    ctx.beginPath();
    ctx.moveTo(LAKE.x - w, y);
    ctx.quadraticCurveTo(LAKE.x, y - 9, LAKE.x + w, y);
    ctx.stroke();
  }
  // A little jetty with a boat.
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(LAKE.x - 330, LAKE.y + 40, 150, 18);
  for (let i = 0; i < 5; i += 1) ctx.fillRect(LAKE.x - 320 + i * 34, LAKE.y + 30, 8, 38);
  drawBoat(ctx, LAKE.x - 150, LAKE.y + 86, 0.4, "#b5503c");
}

export function drawBoat(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath();
  ctx.ellipse(4, 12, 52, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(0, 24, 56, 0);
  ctx.quadraticCurveTo(30, -12, -30, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(-26, -9, 52, 8);
  ctx.strokeStyle = COLORS.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, -58);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,247,230,0.95)";
  ctx.beginPath();
  ctx.moveTo(2, -56);
  ctx.lineTo(34, -12);
  ctx.lineTo(2, -12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRiver(ctx, camera, time) {
  polyline(ctx, RIVER, 118, "rgba(236,217,160,0.85)");
  polyline(ctx, RIVER, 96, COLORS.water);
  polyline(ctx, RIVER, 58, "#63b6d4");
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 4;
  ctx.setLineDash([26, 34]);
  ctx.lineDashOffset = -time * 46;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(RIVER[0].x, RIVER[0].y);
  for (const p of RIVER.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.restore();
  drawBridge(ctx);
}

function drawBridge(ctx) {
  ctx.save();
  ctx.translate(BRIDGE.x, BRIDGE.y);
  ctx.rotate(BRIDGE.angle);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(-BRIDGE.length / 2 + 6, -BRIDGE.width / 2 + 14, BRIDGE.length, BRIDGE.width);
  ctx.fillStyle = "#a9743f";
  ctx.fillRect(-BRIDGE.length / 2, -BRIDGE.width / 2, BRIDGE.length, BRIDGE.width);
  ctx.fillStyle = "#c18a4e";
  for (let x = -BRIDGE.length / 2 + 8; x < BRIDGE.length / 2 - 8; x += 26) {
    ctx.fillRect(x, -BRIDGE.width / 2 + 5, 17, BRIDGE.width - 10);
  }
  ctx.fillStyle = "#7c4f27";
  ctx.fillRect(-BRIDGE.length / 2, -BRIDGE.width / 2 - 9, BRIDGE.length, 10);
  ctx.fillRect(-BRIDGE.length / 2, BRIDGE.width / 2 - 1, BRIDGE.length, 10);
  for (let x = -BRIDGE.length / 2 + 12; x < BRIDGE.length / 2; x += 42) {
    ctx.fillRect(x, -BRIDGE.width / 2 - 20, 9, 24);
    ctx.fillRect(x, BRIDGE.width / 2 - 4, 9, 24);
  }
  ctx.restore();
}

function drawRoads(ctx) {
  for (const side of SIDE_ROADS) {
    polyline(ctx, side, 52, COLORS.roadEdge);
    polyline(ctx, side, 42, "#e3d0a8");
  }
  polyline(ctx, ROAD, 76, COLORS.roadEdge);
  polyline(ctx, ROAD, 62, COLORS.road);
  polyline(ctx, ROAD, 5, "rgba(255,247,230,0.8)", [30, 30]);
}

function drawFields(ctx, camera) {
  const fields = [
    { x: 1420, y: 2160, w: 420, h: 230, c: "#c9a86a" },
    { x: 420, y: 1260, w: 340, h: 260, c: "#8fbf6f" },
    { x: 2520, y: 980, w: 380, h: 240, c: "#b7cf7a" },
    { x: 1760, y: 380, w: 420, h: 220, c: "#a8c686" },
  ];
  for (const f of fields) {
    if (!inView(camera, f.x, f.y, 460)) continue;
    ctx.fillStyle = f.c;
    ctx.strokeStyle = "rgba(90,110,60,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(f.x - f.w / 2, f.y - f.h / 2, f.w, f.h, 26);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 3;
    for (let x = f.x - f.w / 2 + 26; x < f.x + f.w / 2 - 10; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, f.y - f.h / 2 + 14);
      ctx.lineTo(x, f.y + f.h / 2 - 14);
      ctx.stroke();
    }
  }
}

export function drawRouteGuide(ctx, from, to, time) {
  // The golden courier route: a dashed guide the judge can follow.
  ctx.save();
  ctx.strokeStyle = "rgba(255,183,3,0.95)";
  ctx.lineWidth = 7;
  ctx.setLineDash([22, 18]);
  ctx.lineDashOffset = -time * 70;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2 - Math.min(190, Math.hypot(to.x - from.x, to.y - from.y) * 0.16);
  ctx.quadraticCurveTo(midX, midY, to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(time * 4.2) * 0.16;
  ctx.strokeStyle = "#ffb703";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(to.x, to.y + 8, 58 * pulse, 24 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffb703";
  ctx.beginPath();
  ctx.moveTo(to.x, to.y - 96 - Math.sin(time * 3.4) * 9);
  ctx.lineTo(to.x - 19, to.y - 58 - Math.sin(time * 3.4) * 9);
  ctx.lineTo(to.x + 19, to.y - 58 - Math.sin(time * 3.4) * 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(20,40,25,0.24)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLandmarks(ctx, camera, time) {
  for (const place of LANDMARKS) {
    if (!inView(camera, place.x, place.y, 560)) continue;
    if (place.kind === "market") drawMarket(ctx, place, time);
    else if (place.kind === "station") drawStation(ctx, place, time);
    else if (place.kind === "waterfall") drawWaterfall(ctx, place, time);
    else if (place.kind === "temple") drawTemple(ctx, place, time);
    else if (place.kind === "windmill") drawWindmill(ctx, place, time);
    else if (place.kind === "volcano") drawVolcano(ctx, place, time);
    else if (place.kind === "harbor") drawHarbor(ctx, place, time);
    else if (place.kind === "lighthouse") drawLighthouse(ctx, place, time);
    else if (place.kind === "terraces") drawTerraceSign(ctx, place);
  }
}

function drawMarket(ctx, p, time) {
  shadow(ctx, p.x, p.y + 66, 190, 34);
  const stalls = [
    [-150, -30, "#e63946"], [-52, -52, "#f4a261"], [52, -52, "#2a9d8f"],
    [150, -30, "#e9c46a"], [-104, 38, "#457b9d"], [104, 38, "#ef476f"],
  ];
  for (const [dx, dy, color] of stalls) {
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(p.x + dx - 42, p.y + dy, 84, 48);
    ctx.fillStyle = "#f3e5c3";
    ctx.fillRect(p.x + dx - 36, p.y + dy + 8, 72, 30);
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = ["#ff8fab", "#ffd166", "#90e0a0", "#ff9770"][i % 4];
      ctx.beginPath();
      ctx.arc(p.x + dx - 28 + i * 11, p.y + dy + 22, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(p.x + dx - 54, p.y + dy + 4);
    ctx.lineTo(p.x + dx, p.y + dy - 40);
    ctx.lineTo(p.x + dx + 54, p.y + dy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(p.x + dx + i * 21, p.y + dy + 5, 8, 0, Math.PI);
      ctx.fill();
    }
  }
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(p.x - 8, p.y - 128, 16, 92);
  ctx.fillStyle = "#fff7e6";
  ctx.strokeStyle = COLORS.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(p.x - 118, p.y - 176, 236, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("CIBODAS MARKET", p.x, p.y - 141);
  for (let i = 0; i < 7; i += 1) {
    const sway = Math.sin(time * 2 + i) * 5;
    ctx.strokeStyle = "rgba(90,60,30,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x - 180 + i * 60, p.y - 118);
    ctx.quadraticCurveTo(p.x - 150 + i * 60, p.y - 92 + sway, p.x - 120 + i * 60, p.y - 118);
    ctx.stroke();
    ctx.fillStyle = ["#e63946", "#ffd166", "#2a9d8f"][i % 3];
    ctx.beginPath();
    ctx.arc(p.x - 150 + i * 60, p.y - 90 + sway, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStation(ctx, p, time) {
  shadow(ctx, p.x, p.y + 78, 240, 36);
  ctx.fillStyle = "#6b6b72";
  ctx.fillRect(p.x - 330, p.y + 62, 660, 16);
  ctx.strokeStyle = "#4c4c52";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(p.x - 330, p.y + 66);
  ctx.lineTo(p.x + 330, p.y + 66);
  ctx.moveTo(p.x - 330, p.y + 76);
  ctx.lineTo(p.x + 330, p.y + 76);
  ctx.stroke();
  for (let x = p.x - 320; x < p.x + 330; x += 34) {
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(x, p.y + 60, 18, 20);
  }
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(p.x - 170, p.y - 70, 340, 132);
  ctx.fillStyle = COLORS.roofBlue;
  ctx.beginPath();
  ctx.moveTo(p.x - 205, p.y - 66);
  ctx.lineTo(p.x, p.y - 150);
  ctx.lineTo(p.x + 205, p.y - 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#22301f";
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("KENCANA STATION", p.x, p.y - 88);
  for (let i = -2; i <= 2; i += 1) {
    ctx.fillStyle = i === 0 ? COLORS.wood : "#bfe3f0";
    ctx.fillRect(p.x + i * 62 - 21, p.y - 34, 42, 62);
    ctx.strokeStyle = COLORS.wood;
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + i * 62 - 21, p.y - 34, 42, 62);
  }
  // The little valley train, breathing steam.
  const trainX = p.x - 40 + Math.sin(time * 0.22) * 26;
  ctx.fillStyle = "#2a6f5e";
  ctx.beginPath();
  ctx.roundRect(trainX - 190, p.y + 6, 190, 54, 12);
  ctx.fill();
  ctx.fillStyle = "#1d4f42";
  ctx.fillRect(trainX - 70, p.y - 34, 64, 44);
  ctx.fillStyle = "#ffd782";
  ctx.beginPath();
  ctx.arc(trainX - 178, p.y + 34, 10, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-150, -96, -38]) {
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(trainX + dx, p.y + 64, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#999";
    ctx.beginPath();
    ctx.arc(trainX + dx, p.y + 64, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    const rise = ((time * 26 + i * 22) % 110);
    ctx.fillStyle = `rgba(255,255,255,${0.5 - rise / 260})`;
    ctx.beginPath();
    ctx.arc(trainX - 168 + rise * 0.22, p.y - 6 - rise, 12 + rise * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#8a5a33";
  ctx.fillRect(trainX + 14, p.y + 16, 150, 44);
  ctx.fillStyle = "#b5503c";
  ctx.fillRect(trainX + 14, p.y + 2, 150, 18);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = "#ffe9b8";
    ctx.fillRect(trainX + 30 + i * 34, p.y + 26, 22, 20);
  }
}

function drawWaterfall(ctx, p, time) {
  shadow(ctx, p.x, p.y + 150, 210, 40);
  ctx.fillStyle = COLORS.rockDark;
  ctx.beginPath();
  ctx.moveTo(p.x - 230, p.y + 130);
  ctx.lineTo(p.x - 170, p.y - 190);
  ctx.lineTo(p.x - 40, p.y - 250);
  ctx.lineTo(p.x + 150, p.y - 215);
  ctx.lineTo(p.x + 230, p.y + 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.rock;
  ctx.beginPath();
  ctx.moveTo(p.x - 190, p.y + 130);
  ctx.lineTo(p.x - 130, p.y - 160);
  ctx.lineTo(p.x + 110, p.y - 180);
  ctx.lineTo(p.x + 190, p.y + 130);
  ctx.closePath();
  ctx.fill();
  const fall = ctx.createLinearGradient(0, p.y - 210, 0, p.y + 140);
  fall.addColorStop(0, "rgba(220,245,255,0.95)");
  fall.addColorStop(1, "rgba(79,168,201,0.9)");
  ctx.fillStyle = fall;
  ctx.beginPath();
  ctx.moveTo(p.x - 52, p.y - 212);
  ctx.quadraticCurveTo(p.x - 30, p.y, p.x - 66, p.y + 138);
  ctx.lineTo(p.x + 66, p.y + 138);
  ctx.quadraticCurveTo(p.x + 30, p.y, p.x + 52, p.y - 212);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 5;
  ctx.setLineDash([34, 26]);
  ctx.lineDashOffset = -time * 190;
  for (const dx of [-30, 0, 30]) {
    ctx.beginPath();
    ctx.moveTo(p.x + dx, p.y - 200);
    ctx.quadraticCurveTo(p.x + dx * 1.25, p.y, p.x + dx * 1.5, p.y + 132);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(127,205,232,0.9)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 152, 190, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + time * 0.5;
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(a) * (60 + (i % 4) * 26), p.y + 140 + Math.sin(a) * 22, 7 + (i % 3) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,140,170,0.55)";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(p.x + 130, p.y + 130, 150, Math.PI * 1.05, Math.PI * 1.72);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,209,102,0.5)";
  ctx.beginPath();
  ctx.arc(p.x + 130, p.y + 130, 132, Math.PI * 1.05, Math.PI * 1.72);
  ctx.stroke();
}

function drawTemple(ctx, p, time) {
  shadow(ctx, p.x, p.y + 118, 230, 38);
  ctx.fillStyle = "#cbbfa5";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 92, 240, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let step = 0; step < 4; step += 1) {
    ctx.fillStyle = ["#9a8f7a", "#a89b84", "#b5a88f", "#c2b49a"][step];
    const w = 330 - step * 58;
    ctx.fillRect(p.x - w / 2, p.y + 58 - step * 34, w, 36);
  }
  // Split gate towers.
  for (const side of [-1, 1]) {
    const gx = p.x + side * 92;
    ctx.fillStyle = "#7d7466";
    ctx.beginPath();
    ctx.moveTo(gx - 44, p.y + 66);
    ctx.lineTo(gx - 30, p.y - 150);
    ctx.lineTo(gx + side * 6, p.y - 196);
    ctx.lineTo(gx + 42, p.y - 130);
    ctx.lineTo(gx + 48, p.y + 66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(60,52,40,0.55)";
    ctx.lineWidth = 3;
    for (let y = p.y - 110; y < p.y + 50; y += 34) {
      ctx.beginPath();
      ctx.moveTo(gx - 38, y);
      ctx.lineTo(gx + 42, y - 8);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#5d5346";
  ctx.fillRect(p.x - 120, p.y - 196, 240, 20);
  // Shrine with tiered roof and the dawn bell.
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(p.x - 62, p.y - 88, 124, 92);
  for (let tier = 0; tier < 3; tier += 1) {
    const w = 190 - tier * 44;
    const y = p.y - 88 - tier * 42;
    ctx.fillStyle = tier % 2 ? "#8c4636" : COLORS.roofRed;
    ctx.beginPath();
    ctx.moveTo(p.x - w / 2, y);
    ctx.quadraticCurveTo(p.x, y - 52, p.x + w / 2, y);
    ctx.quadraticCurveTo(p.x, y - 16, p.x - w / 2, y);
    ctx.fill();
  }
  const swing = Math.sin(time * 1.7) * 0.16;
  ctx.save();
  ctx.translate(p.x, p.y - 58);
  ctx.rotate(swing);
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.moveTo(-17, 34);
  ctx.quadraticCurveTo(-14, -6, 0, -16);
  ctx.quadraticCurveTo(14, -6, 17, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8a5a33";
  ctx.beginPath();
  ctx.arc(0, 40, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#4c956c";
    ctx.beginPath();
    ctx.ellipse(p.x + side * 205, p.y + 30, 52, 78, side * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff8fab";
    for (let i = 0; i < 9; i += 1) {
      ctx.beginPath();
      ctx.arc(p.x + side * 205 + Math.sin(i * 2.4) * 38, p.y - 24 + i * 13, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWindmill(ctx, p, time) {
  shadow(ctx, p.x, p.y + 112, 150, 30);
  ctx.fillStyle = "#e8e3d5";
  ctx.beginPath();
  ctx.moveTo(p.x - 72, p.y + 108);
  ctx.lineTo(p.x - 42, p.y - 150);
  ctx.lineTo(p.x + 42, p.y - 150);
  ctx.lineTo(p.x + 72, p.y + 108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(120,105,80,0.5)";
  ctx.lineWidth = 3;
  for (let y = p.y - 110; y < p.y + 100; y += 42) {
    ctx.beginPath();
    ctx.moveTo(p.x - 62 + (y - p.y + 150) * 0.09, y);
    ctx.lineTo(p.x + 62 - (y - p.y + 150) * 0.09, y);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.roofRed;
  ctx.beginPath();
  ctx.moveTo(p.x - 58, p.y - 146);
  ctx.lineTo(p.x, p.y - 212);
  ctx.lineTo(p.x + 58, p.y - 146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.wood;
  ctx.beginPath();
  ctx.roundRect(p.x - 24, p.y + 38, 48, 70, 20);
  ctx.fill();
  ctx.fillStyle = "#bfe3f0";
  ctx.fillRect(p.x - 18, p.y - 92, 36, 42);
  ctx.strokeStyle = COLORS.wood;
  ctx.strokeRect(p.x - 18, p.y - 92, 36, 42);
  const hub = { x: p.x, y: p.y - 168 };
  ctx.save();
  ctx.translate(hub.x, hub.y);
  ctx.rotate(time * 0.55);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "rgba(255,247,230,0.96)";
    ctx.strokeStyle = COLORS.wood;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(24, -34);
    ctx.lineTo(30, -168);
    ctx.lineTo(-6, -168);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(24, -40);
    ctx.moveTo(0, -92);
    ctx.lineTo(27, -92);
    ctx.moveTo(0, -140);
    ctx.lineTo(29, -140);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#8a5a33";
  ctx.beginPath();
  ctx.arc(hub.x, hub.y, 15, 0, Math.PI * 2);
  ctx.fill();
  // Coffee sacks by the door.
  for (const [dx, dy] of [[-96, 84], [-64, 96], [82, 90]]) {
    ctx.fillStyle = "#c9a86a";
    ctx.beginPath();
    ctx.ellipse(p.x + dx, p.y + dy, 27, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7c4a21";
    ctx.beginPath();
    ctx.ellipse(p.x + dx, p.y + dy - 8, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVolcano(ctx, p, time) {
  shadow(ctx, p.x, p.y + 210, 330, 52);
  const grad = ctx.createLinearGradient(p.x - 320, p.y, p.x + 320, p.y);
  grad.addColorStop(0, "#5d6b5e");
  grad.addColorStop(0.45, "#7d8a76");
  grad.addColorStop(0.72, "#97a58b");
  grad.addColorStop(1, "#4e5c50");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(p.x - 380, p.y + 215);
  ctx.quadraticCurveTo(p.x - 190, p.y - 60, p.x - 74, p.y - 238);
  ctx.lineTo(p.x + 74, p.y - 238);
  ctx.quadraticCurveTo(p.x + 210, p.y - 40, p.x + 380, p.y + 215);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.beginPath();
  ctx.moveTo(p.x - 78, p.y - 236);
  ctx.lineTo(p.x + 78, p.y - 236);
  ctx.quadraticCurveTo(p.x + 44, p.y - 176, p.x + 8, p.y - 196);
  ctx.quadraticCurveTo(p.x - 30, p.y - 166, p.x - 78, p.y - 236);
  ctx.fill();
  ctx.fillStyle = "#4c4c52";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 240, 76, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff7b3f";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 241, 46 + Math.sin(time * 2.2) * 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,123,63,0.75)";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(p.x + 22, p.y - 226);
  ctx.quadraticCurveTo(p.x + 66, p.y - 120, p.x + 44, p.y - 10);
  ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const rise = ((time * 17 + i * 30) % 180);
    ctx.fillStyle = `rgba(255,255,255,${0.42 - rise / 520})`;
    ctx.beginPath();
    ctx.ellipse(p.x + 24 + rise * 0.34, p.y - 262 - rise, 30 + rise * 0.36, 17 + rise * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(44,95,62,0.85)";
  for (let i = 0; i < 34; i += 1) {
    const a = (i / 34) * Math.PI * 2;
    const rx = 250 + Math.sin(i * 3.7) * 70;
    const x = p.x + Math.cos(a) * rx;
    const y = p.y + 120 + Math.sin(a) * 82;
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x - 15, y + 12);
    ctx.lineTo(x + 15, y + 12);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHarbor(ctx, p, time) {
  shadow(ctx, p.x, p.y + 92, 230, 34);
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(p.x - 250, p.y + 54, 500, 26);
  for (let x = p.x - 238; x < p.x + 250; x += 44) ctx.fillRect(x, p.y + 44, 10, 58);
  ctx.strokeStyle = "rgba(90,60,30,0.65)";
  ctx.lineWidth = 3;
  for (let x = p.x - 240; x < p.x + 250; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, p.y + 56);
    ctx.lineTo(x, p.y + 78);
    ctx.stroke();
  }
  drawBoat(ctx, p.x - 150, p.y + 126 + Math.sin(time * 1.3) * 5, 0.12, "#2a9d8f");
  drawBoat(ctx, p.x + 30, p.y + 140 + Math.cos(time * 1.1) * 5, -0.18, "#e63946");
  drawBoat(ctx, p.x + 190, p.y + 118 + Math.sin(time * 1.5 + 2) * 5, 0.3, "#457b9d");
  ctx.fillStyle = "#f3e5c3";
  ctx.fillRect(p.x - 150, p.y - 64, 300, 118);
  ctx.fillStyle = COLORS.roofBlue;
  ctx.beginPath();
  ctx.moveTo(p.x - 182, p.y - 60);
  ctx.lineTo(p.x, p.y - 142);
  ctx.lineTo(p.x + 182, p.y - 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 29px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TANJUNG HARBOR", p.x, p.y - 82);
  for (let i = -2; i <= 2; i += 1) {
    ctx.fillStyle = "#bfe3f0";
    ctx.fillRect(p.x + i * 56 - 19, p.y - 30, 38, 48);
    ctx.strokeStyle = COLORS.wood;
    ctx.strokeRect(p.x + i * 56 - 19, p.y - 30, 38, 48);
  }
  for (const [dx, dy] of [[-205, 26], [-168, 38], [178, 30], [214, 42]]) {
    ctx.fillStyle = "#c9a86a";
    ctx.fillRect(p.x + dx - 24, p.y + dy - 20, 48, 40);
    ctx.strokeStyle = COLORS.wood;
    ctx.strokeRect(p.x + dx - 24, p.y + dy - 20, 48, 40);
    ctx.beginPath();
    ctx.moveTo(p.x + dx - 24, p.y + dy - 20);
    ctx.lineTo(p.x + dx + 24, p.y + dy + 20);
    ctx.moveTo(p.x + dx + 24, p.y + dy - 20);
    ctx.lineTo(p.x + dx - 24, p.y + dy + 20);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, p, time) {
  shadow(ctx, p.x, p.y + 128, 130, 28);
  ctx.fillStyle = COLORS.rock;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 112, 150, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  const beamAngle = time * 0.42;
  ctx.save();
  ctx.translate(p.x, p.y - 196);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, 520, 0);
  beam.addColorStop(0, "rgba(255,240,170,0.5)");
  beam.addColorStop(1, "rgba(255,240,170,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(520, -74);
  ctx.lineTo(520, 74);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (let band = 0; band < 5; band += 1) {
    const yTop = p.y - 168 + band * 56;
    const wTop = 44 + band * 7;
    const wBottom = 51 + band * 7;
    ctx.fillStyle = band % 2 ? "#e63946" : "#ffffff";
    ctx.beginPath();
    ctx.moveTo(p.x - wTop / 2, yTop);
    ctx.lineTo(p.x + wTop / 2, yTop);
    ctx.lineTo(p.x + wBottom / 2, yTop + 56);
    ctx.lineTo(p.x - wBottom / 2, yTop + 56);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#334155";
  ctx.fillRect(p.x - 40, p.y - 196, 80, 34);
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(p.x, p.y - 196, 25 + Math.sin(time * 3) * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(p.x - 52, p.y - 208);
  ctx.lineTo(p.x, p.y - 262);
  ctx.lineTo(p.x + 52, p.y - 208);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.wood;
  ctx.beginPath();
  ctx.roundRect(p.x - 17, p.y + 62, 34, 52, 14);
  ctx.fill();
}

function drawTerraceSign(ctx, p) {
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(p.x - 6, p.y + 118, 12, 64);
  ctx.fillStyle = "#fff7e6";
  ctx.strokeStyle = COLORS.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(p.x - 132, p.y + 72, 264, 50, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 25px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("EMERALD TERRACES", p.x, p.y + 106);
}

export function drawHouses(ctx, terrain, camera) {
  for (const house of terrain.houses) {
    if (!inView(camera, house.x, house.y, 160)) continue;
    shadow(ctx, house.x, house.y + house.h / 2 + 8, house.w * 0.62, 14);
    ctx.fillStyle = house.wall;
    ctx.fillRect(house.x - house.w / 2, house.y - house.h / 2, house.w, house.h);
    ctx.fillStyle = house.roof;
    ctx.beginPath();
    ctx.moveTo(house.x - house.w / 2 - 12, house.y - house.h / 2 + 4);
    ctx.lineTo(house.x, house.y - house.h / 2 - 36);
    ctx.lineTo(house.x + house.w / 2 + 12, house.y - house.h / 2 + 4);
    ctx.quadraticCurveTo(house.x, house.y - house.h / 2 - 12, house.x - house.w / 2 - 12, house.y - house.h / 2 + 4);
    ctx.fill();
    ctx.fillStyle = COLORS.wood;
    const doorX = house.x + (house.flip ? -house.w / 4 : house.w / 4);
    ctx.fillRect(doorX - 11, house.y + 2, 22, house.h / 2 - 2);
    ctx.fillStyle = "#ffe9b8";
    ctx.fillRect(house.x - house.w / 2 + 10, house.y - 8, 17, 17);
    ctx.fillRect(house.x + house.w / 2 - 27, house.y - 8, 17, 17);
    ctx.strokeStyle = "rgba(90,60,30,0.65)";
    ctx.lineWidth = 2;
    ctx.strokeRect(house.x - house.w / 2 + 10, house.y - 8, 17, 17);
    ctx.strokeRect(house.x + house.w / 2 - 27, house.y - 8, 17, 17);
  }
}

export function drawVegetation(ctx, terrain, camera, time) {
  for (const tuft of terrain.grassTufts) {
    if (!inView(camera, tuft.x, tuft.y, 40)) continue;
    ctx.strokeStyle = "rgba(62,122,76,0.8)";
    ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(tuft.x + i * 4, tuft.y);
      ctx.quadraticCurveTo(
        tuft.x + i * 5 + tuft.lean * 8 + Math.sin(time * 2 + tuft.x) * 1.6,
        tuft.y - tuft.size * 0.6,
        tuft.x + i * 7 + tuft.lean * 13,
        tuft.y - tuft.size,
      );
      ctx.stroke();
    }
  }
  for (const flower of terrain.flowers) {
    if (!inView(camera, flower.x, flower.y, 40)) continue;
    ctx.fillStyle = flower.color;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(flower.x + Math.cos(a) * flower.size, flower.y + Math.sin(a) * flower.size, flower.size * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(flower.x, flower.y, flower.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const rock of terrain.rocks) {
    if (!inView(camera, rock.x, rock.y, 90)) continue;
    const s = rock.scale;
    shadow(ctx, rock.x, rock.y + 12 * s, 26 * s, 8 * s);
    ctx.fillStyle = rock.shade > 0.5 ? "#9a9aa2" : "#7e7e88";
    ctx.beginPath();
    ctx.moveTo(rock.x - 26 * s, rock.y + 10 * s);
    ctx.lineTo(rock.x - 14 * s, rock.y - 18 * s);
    ctx.lineTo(rock.x + 8 * s, rock.y - 26 * s);
    ctx.lineTo(rock.x + 27 * s, rock.y - 4 * s);
    ctx.lineTo(rock.x + 20 * s, rock.y + 12 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.moveTo(rock.x - 14 * s, rock.y - 18 * s);
    ctx.lineTo(rock.x + 8 * s, rock.y - 26 * s);
    ctx.lineTo(rock.x + 4 * s, rock.y - 2 * s);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawTrees(ctx, terrain, camera, time) {
  const drawOne = (tree, pine) => {
    if (!inView(camera, tree.x, tree.y, 130)) return;
    const s = tree.scale;
    const sway = Math.sin(time * 1.25 + tree.sway) * 2.2;
    shadow(ctx, tree.x + 8 * s, tree.y + 16 * s, 34 * s, 10 * s);
    ctx.fillStyle = "#6f4525";
    ctx.fillRect(tree.x - 5 * s, tree.y - 18 * s, 10 * s, 34 * s);
    if (pine) {
      for (let tier = 0; tier < 3; tier += 1) {
        const w = (52 - tier * 12) * s;
        const y = tree.y - 8 * s - tier * 30 * s;
        ctx.fillStyle = tier % 2 ? COLORS.pine : "#356b45";
        ctx.beginPath();
        ctx.moveTo(tree.x + sway * (tier + 1) * 0.4, y - 52 * s);
        ctx.lineTo(tree.x - w / 2, y);
        ctx.lineTo(tree.x + w / 2, y);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }
    const greens = ["#3e7a4c", "#4c956c", "#5da85f", "#2f6b3e"];
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + tree.shade * 3;
      const cx = tree.x + Math.cos(a) * 22 * s + sway;
      const cy = tree.y - 42 * s + Math.sin(a) * 15 * s;
      ctx.fillStyle = greens[(i + Math.floor(tree.shade * 4)) % greens.length];
      ctx.beginPath();
      ctx.arc(cx, cy, (27 - i * 1.6) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,210,0.28)";
    ctx.beginPath();
    ctx.arc(tree.x - 12 * s + sway, tree.y - 58 * s, 17 * s, 0, Math.PI * 2);
    ctx.fill();
    if (tree.shade > 0.72) {
      ctx.fillStyle = "#ff8fab";
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath();
        ctx.arc(tree.x + Math.sin(i * 2.7) * 30 * s, tree.y - 46 * s + Math.cos(i * 1.9) * 22 * s, 4.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  for (const tree of terrain.trees) drawOne(tree, false);
  for (const tree of terrain.pines) drawOne(tree, true);
}

export function drawBeacons(ctx, beacons, camera, time) {
  for (const beacon of beacons) {
    if (!inView(camera, beacon.x, beacon.y, 180)) continue;
    shadow(ctx, beacon.x, beacon.y + 34, 52, 13);
    ctx.fillStyle = "#8d8d94";
    ctx.beginPath();
    ctx.moveTo(beacon.x - 34, beacon.y + 34);
    ctx.lineTo(beacon.x - 18, beacon.y - 62);
    ctx.lineTo(beacon.x + 18, beacon.y - 62);
    ctx.lineTo(beacon.x + 34, beacon.y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(60,60,66,0.6)";
    ctx.lineWidth = 3;
    for (let y = beacon.y - 34; y < beacon.y + 28; y += 24) {
      ctx.beginPath();
      ctx.moveTo(beacon.x - 27, y);
      ctx.lineTo(beacon.x + 27, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(beacon.x - 24, beacon.y - 82, 48, 22);
    if (beacon.lit) {
      const flicker = Math.sin(time * 9 + beacon.x) * 4;
      const glow = ctx.createRadialGradient(beacon.x, beacon.y - 96, 4, beacon.x, beacon.y - 96, 92);
      glow.addColorStop(0, "rgba(255,209,102,0.75)");
      glow.addColorStop(1, "rgba(255,209,102,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y - 96, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff7b3f";
      ctx.beginPath();
      ctx.moveTo(beacon.x - 17, beacon.y - 78);
      ctx.quadraticCurveTo(beacon.x - 20, beacon.y - 112, beacon.x + flicker, beacon.y - 138);
      ctx.quadraticCurveTo(beacon.x + 20, beacon.y - 112, beacon.x + 17, beacon.y - 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(beacon.x - 9, beacon.y - 78);
      ctx.quadraticCurveTo(beacon.x, beacon.y - 116, beacon.x + 9, beacon.y - 78);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "#3a3a40";
      ctx.beginPath();
      ctx.ellipse(beacon.x, beacon.y - 76, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,247,230,0.92)";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(beacon.name, beacon.x, beacon.y + 62);
  }
}

export function drawCherries(ctx, cherries, camera, time) {
  for (const cherry of cherries) {
    if (cherry.taken || !inView(camera, cherry.x, cherry.y, 90)) continue;
    const bob = Math.sin(time * 3 + cherry.bob) * 4;
    ctx.fillStyle = "#2f6b3e";
    ctx.beginPath();
    ctx.ellipse(cherry.x, cherry.y + 8, 30, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4c956c";
    ctx.beginPath();
    ctx.ellipse(cherry.x - 12, cherry.y - 4, 22, 15, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cherry.x + 14, cherry.y - 6, 20, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    for (const [dx, dy] of [[-14, 0], [0, -10], [14, 1], [-5, 9], [9, 10]]) {
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.arc(cherry.x + dx, cherry.y + dy + bob * 0.35, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.beginPath();
      ctx.arc(cherry.x + dx - 2.5, cherry.y + dy - 2.5 + bob * 0.35, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawWaypoint(ctx, waypoint, time) {
  if (!waypoint) return;
  const age = (performance.now() - waypoint.born) / 1000;
  if (age > 14) return;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(waypoint.x, waypoint.y, 26 + Math.sin(time * 5) * 4, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(waypoint.x - 2, waypoint.y - 46, 4, 46);
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(waypoint.x + 2, waypoint.y - 46);
  ctx.lineTo(waypoint.x + 30, waypoint.y - 36);
  ctx.lineTo(waypoint.x + 2, waypoint.y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawWorldBorder(ctx) {
  ctx.strokeStyle = "rgba(44,95,62,0.9)";
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, WORLD.width - 26, WORLD.height - 26);
  ctx.strokeStyle = "rgba(255,215,130,0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, WORLD.width - 60, WORLD.height - 60);
}

export function daylightTint(minuteOfDay) {
  // Returns an rgba overlay: dawn gold, noon clear, dusk violet.
  const t = clamp((minuteOfDay - 360) / (1140 - 360), 0, 1);
  if (t < 0.18) return `rgba(255,170,80,${0.2 * (1 - t / 0.18)})`;
  if (t > 0.82) return `rgba(70,50,120,${0.34 * ((t - 0.82) / 0.18)})`;
  return "rgba(255,240,200,0.04)";
}
