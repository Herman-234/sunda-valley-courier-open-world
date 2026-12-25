// Heads-up display: the golden task card, coins and clock, stamina
// and fuel, compass to the objective, toasts, and the title card.

import { VIEW, COLORS, clamp, formatClock } from "./config.js";

function card(ctx, x, y, w, h, radius = 16) {
  ctx.save();
  ctx.shadowColor = "rgba(20,40,25,0.32)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "rgba(255,247,230,0.94)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(124,74,33,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawHud(ctx, game) {
  const { player, objective, minuteOfDay, summary } = game;
  // Task card, top-left.
  card(ctx, 18, 18, 430, 132);
  ctx.fillStyle = "#b5503c";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("★ COURIER TASK", 38, 46);
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText(objective.title, 38, 78);
  ctx.font = "17px Georgia, serif";
  ctx.fillStyle = "#4a5a44";
  const lines = wrap(ctx, objective.detail, 392).slice(0, 2);
  lines.forEach((line, i) => ctx.fillText(line, 38, 104 + i * 21));

  // Coins, clock and progress, below the task card.
  card(ctx, 18, 162, 430, 58);
  ctx.fillStyle = "#b7791f";
  ctx.beginPath();
  ctx.arc(46, 191, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(46, 191, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText(String(player.coins), 70, 200);
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(`☀ ${formatClock(minuteOfDay)}`, 168, 200);
  ctx.font = "14px Georgia, serif";
  ctx.fillStyle = "#4a5a44";
  ctx.fillText(summary, 254, 200);

  drawBars(ctx, player, game.bike);
  drawCompass(ctx, player, objective);
  if (game.prompt) drawPrompt(ctx, game.prompt);
  if (game.toast) drawToast(ctx, game.toast);
  if (player.carrying) {
    card(ctx, VIEW.width / 2 - 170, 18, 340, 46, 23);
    ctx.fillStyle = COLORS.ink;
    ctx.font = "bold 18px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`🎒 Carrying: ${player.carrying}`, VIEW.width / 2, 48);
  }
}

function drawBars(ctx, player, bike) {
  const x = 18;
  const y = VIEW.height - 74;
  card(ctx, x, y, 300, 56);
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(player.onBike ? "⛽ Fuel" : "⚡ Stamina", x + 16, y + 24);
  const value = player.onBike ? (bike ? bike.fuel : 100) : player.stamina;
  ctx.fillStyle = "rgba(34,48,31,0.16)";
  ctx.beginPath();
  ctx.roundRect(x + 104, y + 12, 178, 15, 8);
  ctx.fill();
  ctx.fillStyle = value > 30 ? "#4c956c" : "#e63946";
  ctx.beginPath();
  ctx.roundRect(x + 104, y + 12, 178 * clamp(value / 100, 0, 1), 15, 8);
  ctx.fill();
  ctx.fillStyle = "#4a5a44";
  ctx.font = "14px Georgia, serif";
  ctx.fillText(
    player.onBike ? "Shift boost · E park" : "Shift run · Space hop",
    x + 16, y + 46,
  );
}

function drawCompass(ctx, player, objective) {
  const cx = VIEW.width - 78;
  const cy = VIEW.height - 78;
  ctx.save();
  ctx.shadowColor = "rgba(20,40,25,0.32)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "rgba(255,247,230,0.94)";
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(124,74,33,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("N", cx, cy - 32);
  const angle = Math.atan2(objective.y - player.y, objective.x - player.x);
  const dist = Math.round(Math.hypot(objective.x - player.x, objective.y - player.y) / 10);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = "#ffb703";
  ctx.strokeStyle = "#b7791f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(8, -10);
  ctx.lineTo(14, 0);
  ctx.lineTo(8, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`${dist} m`, cx, cy + 38);
}

function drawPrompt(ctx, prompt) {
  ctx.font = "bold 21px Georgia, serif";
  const w = ctx.measureText(prompt).width + 52;
  card(ctx, VIEW.width / 2 - w / 2, VIEW.height - 92, w, 52, 26);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.fillText(prompt, VIEW.width / 2, VIEW.height - 58);
}

function drawToast(ctx, toast) {
  ctx.font = "19px Georgia, serif";
  const lines = wrap(ctx, toast, 640).slice(0, 2);
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 56;
  const h = 34 + lines.length * 25;
  card(ctx, VIEW.width / 2 - w / 2, VIEW.height - 176, w, h, 16);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, VIEW.height - 176 + 36 + i * 25);
  });
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = "rgba(18,32,22,0.42)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  card(ctx, VIEW.width / 2 - 430, 120, 860, 400, 26);
  ctx.textAlign = "center";
  ctx.fillStyle = "#b5503c";
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText("A N  O P E N - W O R L D  C O U R I E R  A D V E N T U R E", VIEW.width / 2, 176);
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 72px Georgia, serif";
  ctx.fillText("Sunda Valley Courier", VIEW.width / 2, 252);
  ctx.font = "22px Georgia, serif";
  ctx.fillStyle = "#4a5a44";
  const lines = wrap(
    ctx,
    "Cross one living valley on foot and by motorbike: market to station, terraces to temple, windmill to lighthouse. Deliver five parcels, gather coffee, light four beacons, and bring the lost goat home before dusk.",
    760,
  );
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 300 + i * 30));
  ctx.fillStyle = "#e76f51";
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 190, 428, 380, 58, 29);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText("Press E or click to ride", VIEW.width / 2, 465);
  ctx.fillStyle = "#4a5a44";
  ctx.font = "16px Georgia, serif";
  ctx.fillText("WASD move · Shift run/boost · E interact · M map · click waypoint", VIEW.width / 2, 512);
  void game;
}

export function drawDayEnd(ctx, game) {
  ctx.fillStyle = "rgba(24,20,52,0.55)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  card(ctx, VIEW.width / 2 - 390, 150, 780, 360, 26);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText(game.finished ? "Courier of the Day!" : "Dusk over the valley", VIEW.width / 2, 232);
  ctx.font = "22px Georgia, serif";
  ctx.fillStyle = "#4a5a44";
  ctx.fillText(game.summary, VIEW.width / 2, 282);
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillStyle = "#b7791f";
  ctx.fillText(`🪙 ${game.player.coins} coins · ${game.player.discoveries.size}/9 landmarks found`, VIEW.width / 2, 338);
  ctx.fillStyle = "#4a5a44";
  ctx.font = "19px Georgia, serif";
  const lines = wrap(ctx, game.log.length ? game.log.join(" · ") : "The road will still be there tomorrow.", 680);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 384 + i * 27));
  ctx.fillStyle = "#e76f51";
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 170, 448, 340, 52, 26);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("Press R for a new day", VIEW.width / 2, 482);
}
