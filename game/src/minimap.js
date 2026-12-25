// Minimap and the full valley map. Both draw the real road, river,
// lake and landmark positions, scaled from the same world data, so
// the map is a true picture of the open world the courier crosses.

import { WORLD, VIEW, COLORS } from "./config.js";
import { LANDMARKS, ROAD, SIDE_ROADS, RIVER, LAKE } from "./world-data.js";

function scaler(rect) {
  return {
    x: (wx) => rect.x + (wx / WORLD.width) * rect.w,
    y: (wy) => rect.y + (wy / WORLD.height) * rect.h,
    sx: rect.w / WORLD.width,
    sy: rect.h / WORLD.height,
  };
}

function trace(ctx, points, scale) {
  ctx.beginPath();
  ctx.moveTo(scale.x(points[0].x), scale.y(points[0].y));
  for (const p of points.slice(1)) ctx.lineTo(scale.x(p.x), scale.y(p.y));
  ctx.stroke();
}

function paintMapBase(ctx, rect, scale) {
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, "#9ccb86");
  grad.addColorStop(0.55, "#7fb069");
  grad.addColorStop(1, "#6a9a58");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 16);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 16);
  ctx.clip();
  // Terraces and fields as patches.
  ctx.fillStyle = "#b7e4a8";
  ctx.beginPath();
  ctx.ellipse(scale.x(980), scale.y(1180), 430 * scale.sx, 300 * scale.sy, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9c27a";
  ctx.fillRect(scale.x(1210), scale.y(2045), 420 * scale.sx, 230 * scale.sy);
  ctx.fillRect(scale.x(2330), scale.y(860), 380 * scale.sx, 240 * scale.sy);
  // Volcano cone.
  ctx.fillStyle = "#8a9a7d";
  ctx.beginPath();
  ctx.arc(scale.x(2860), scale.y(420), 330 * scale.sx, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(scale.x(2860), scale.y(420), 90 * scale.sx, 0, Math.PI * 2);
  ctx.fill();
  // Beach and sea edge.
  ctx.fillStyle = COLORS.sand;
  ctx.fillRect(scale.x(3050), scale.y(1180), rect.x + rect.w - scale.x(3050), rect.y + rect.h - scale.y(1180));
  ctx.fillStyle = COLORS.water;
  ctx.fillRect(scale.x(3300), scale.y(1180), rect.x + rect.w - scale.x(3300), rect.y + rect.h - scale.y(1180));
  // Lake and river.
  ctx.fillStyle = COLORS.water;
  ctx.beginPath();
  ctx.ellipse(scale.x(LAKE.x), scale.y(LAKE.y), LAKE.rx * scale.sx, LAKE.ry * scale.sy, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.water;
  ctx.lineWidth = Math.max(3, 92 * scale.sx);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  trace(ctx, RIVER, scale);
  // Roads.
  ctx.strokeStyle = "#e3d0a8";
  ctx.lineWidth = Math.max(2, 42 * scale.sx);
  for (const side of SIDE_ROADS) trace(ctx, side, scale);
  ctx.strokeStyle = COLORS.road;
  ctx.lineWidth = Math.max(3, 62 * scale.sx);
  trace(ctx, ROAD, scale);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,247,230,0.95)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 16);
  ctx.stroke();
}

function drawMarkers(ctx, rect, scale, player, objective, beacons, labels) {
  for (const beacon of beacons) {
    ctx.fillStyle = beacon.lit ? "#ffb703" : "#64748b";
    ctx.beginPath();
    ctx.arc(scale.x(beacon.x), scale.y(beacon.y), labels ? 8 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const place of LANDMARKS) {
    const x = scale.x(place.x);
    const y = scale.y(place.y);
    ctx.fillStyle = "#fff7e6";
    ctx.strokeStyle = "#7c4a21";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, labels ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#b5503c";
    ctx.beginPath();
    ctx.arc(x, y, labels ? 3.6 : 2.4, 0, Math.PI * 2);
    ctx.fill();
    if (labels) {
      ctx.font = "bold 17px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,247,230,0.88)";
      const w = ctx.measureText(place.name).width + 14;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - 38, w, 24, 8);
      ctx.fill();
      ctx.fillStyle = COLORS.ink;
      ctx.fillText(place.name, x, y - 20);
    }
  }
  if (objective) {
    const ox = scale.x(objective.x);
    const oy = scale.y(objective.y);
    ctx.strokeStyle = "#ffb703";
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(scale.x(player.x), scale.y(player.y));
    ctx.lineTo(ox, oy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffb703";
    ctx.beginPath();
    ctx.moveTo(ox, oy - (labels ? 24 : 15));
    ctx.lineTo(ox - (labels ? 11 : 7), oy - 2);
    ctx.lineTo(ox + (labels ? 11 : 7), oy - 2);
    ctx.closePath();
    ctx.fill();
  }
  // The courier arrow.
  const px = scale.x(player.x);
  const py = scale.y(player.y);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(player.facing);
  ctx.fillStyle = "#e76f51";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const r = labels ? 13 : 9;
  ctx.moveTo(r, 0);
  ctx.lineTo(-r * 0.75, -r * 0.62);
  ctx.lineTo(-r * 0.4, 0);
  ctx.lineTo(-r * 0.75, r * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawMinimap(ctx, player, objective, beacons) {
  const rect = { x: VIEW.width - 258, y: 18, w: 240, h: 176 };
  ctx.save();
  ctx.shadowColor = "rgba(20,40,25,0.35)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  const scale = scaler(rect);
  paintMapBase(ctx, rect, scale);
  ctx.restore();
  drawMarkers(ctx, rect, scale, player, objective, beacons, false);
  ctx.fillStyle = "rgba(34,48,31,0.85)";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("SUNDA VALLEY · M map", rect.x + 10, rect.y + rect.h - 10);
}

export function drawFullMap(ctx, player, objective, beacons, summary) {
  ctx.fillStyle = "rgba(18,32,22,0.72)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const rect = { x: 130, y: 74, w: VIEW.width - 260, h: VIEW.height - 176 };
  const scale = scaler(rect);
  paintMapBase(ctx, rect, scale);
  drawMarkers(ctx, rect, scale, player, objective, beacons, true);
  ctx.fillStyle = "#fff7e6";
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Sunda Valley — courier map", VIEW.width / 2, 52);
  ctx.font = "19px Georgia, serif";
  ctx.fillText(summary, VIEW.width / 2, VIEW.height - 58);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "rgba(255,247,230,0.85)";
  ctx.fillText("Golden dashed line: your route · red dots: landmarks · M or E to close", VIEW.width / 2, VIEW.height - 30);
}
