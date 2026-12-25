// Drawing people and animals with squash, stride and shadow, so the
// courier reads clearly at screenshot size and the valley feels alive.

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(20,40,25,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPerson(ctx, person, options = {}) {
  const {
    shirt = "#e76f51",
    skin = "#a9713f",
    hat = false,
    courier = false,
    scale = 1,
  } = options;
  const moving = person.moving || person.speedNow > 8;
  const stride = moving ? Math.sin(person.walkCycle) : 0;
  const bob = moving ? Math.abs(Math.sin(person.walkCycle)) * 3.2 : Math.sin(performance.now() / 700) * 0.8;
  const hop = person.hop || 0;
  const x = person.x;
  const y = person.y - bob - hop;
  shadow(ctx, person.x, person.y + 20 * scale, 21 * scale, 8 * scale);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const flip = Math.cos(person.facing) < -0.15 ? -1 : 1;
  ctx.scale(flip, 1);

  // Legs in stride.
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(-6 + stride * 11, 24);
  ctx.moveTo(5, 8);
  ctx.lineTo(7 - stride * 11, 24);
  ctx.stroke();
  ctx.fillStyle = "#5d4037";
  ctx.beginPath();
  ctx.ellipse(-6 + stride * 11, 26, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(7 - stride * 11, 26, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body and swinging arms.
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-15, -24, 30, 36, 11);
  ctx.fill();
  ctx.strokeStyle = skin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-13, -16);
  ctx.lineTo(-20 - stride * 7, 4);
  ctx.moveTo(13, -16);
  ctx.lineTo(20 + stride * 7, 4);
  ctx.stroke();

  if (courier) {
    // The courier satchel and its golden parcel.
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath();
    ctx.roundRect(8, -8, 24, 20, 5);
    ctx.fill();
    ctx.fillStyle = "#d9a441";
    ctx.fillRect(13, -18, 15, 13);
    ctx.strokeStyle = "#8a5a33";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(13, -18, 15, 13);
    ctx.beginPath();
    ctx.moveTo(20.5, -18);
    ctx.lineTo(20.5, -5);
    ctx.stroke();
    ctx.strokeStyle = "#5d4037";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, -22);
    ctx.lineTo(16, -2);
    ctx.stroke();
  }

  // Head, hair and a friendly face.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath();
  ctx.arc(0, -44, 15, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  ctx.fillRect(-15, -46, 30, 7);
  ctx.fillStyle = "#22301f";
  ctx.beginPath();
  ctx.arc(5, -37, 2.1, 0, Math.PI * 2);
  ctx.arc(-4, -37, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7c4a21";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1, -31, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,140,140,0.55)";
  ctx.beginPath();
  ctx.arc(-9, -32, 3.6, 0, Math.PI * 2);
  ctx.arc(11, -32, 3.6, 0, Math.PI * 2);
  ctx.fill();

  if (hat || courier) {
    ctx.fillStyle = courier ? "#ffd782" : "#e9c46a";
    ctx.beginPath();
    ctx.ellipse(0, -49, 25, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -54, 14, 9, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b5503c";
    ctx.fillRect(-14, -53, 28, 5);
  }
  ctx.restore();
}

export function drawBike(ctx, bike, rider = null, time = 0) {
  shadow(ctx, bike.x, bike.y + 18, 52, 13);
  ctx.save();
  ctx.translate(bike.x, bike.y);
  ctx.rotate(bike.angle);
  const lean = clampNumber(bike.speed / 900, 0, 0.16);
  ctx.rotate(lean);
  for (const dx of [-38, 40]) {
    ctx.fillStyle = "#22252a";
    ctx.beginPath();
    ctx.arc(dx, 10, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.arc(dx, 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const a = time * (bike.speed / 28) + i * 2.1;
      ctx.beginPath();
      ctx.moveTo(dx, 10);
      ctx.lineTo(dx + Math.cos(a) * 14, 10 + Math.sin(a) * 14);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-38, 10);
  ctx.lineTo(-6, -12);
  ctx.lineTo(28, -8);
  ctx.lineTo(40, 10);
  ctx.moveTo(28, -8);
  ctx.lineTo(42, -30);
  ctx.stroke();
  ctx.fillStyle = bike.color;
  ctx.beginPath();
  ctx.moveTo(-24, -14);
  ctx.quadraticCurveTo(4, -30, 30, -16);
  ctx.quadraticCurveTo(18, -2, -8, -3);
  ctx.quadraticCurveTo(-24, -4, -24, -14);
  ctx.fill();
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.roundRect(-34, -24, 34, 11, 6);
  ctx.fill();
  ctx.fillStyle = "#8a5a33";
  ctx.beginPath();
  ctx.roundRect(-58, -30, 26, 24, 5);
  ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.fillRect(-52, -42, 17, 14);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(42, -30);
  ctx.lineTo(52, -42);
  ctx.moveTo(40, -44);
  ctx.lineTo(58, -38);
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(48, -20, 8, 0, Math.PI * 2);
  ctx.fill();
  if (bike.speed > 260) {
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-66 - i * 16, -16 + i * 13);
      ctx.lineTo(-104 - i * 20, -16 + i * 13);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (rider) {
    drawPerson(ctx, { ...rider, x: bike.x, y: bike.y - 26, moving: true, speedNow: bike.speed }, {
      shirt: "#e76f51", courier: true, scale: 1.02,
    });
  }
}

function clampNumber(v, low, high) {
  return Math.max(low, Math.min(high, v));
}

export function drawVillagers(ctx, villagers, camera) {
  for (const person of villagers) {
    if (Math.abs(person.x - camera.x) > 760 || Math.abs(person.y - camera.y) > 470) continue;
    drawPerson(ctx, person, { shirt: person.shirt, skin: person.skin, hat: person.hat, scale: 0.94 });
    ctx.fillStyle = "rgba(255,247,230,0.92)";
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(person.name, person.x, person.y - 66);
  }
}

export function drawAnimals(ctx, animals, camera, time) {
  for (const animal of animals) {
    if (Math.abs(animal.x - camera.x) > 760 || Math.abs(animal.y - camera.y) > 470) continue;
    if (animal.kind === "goat") drawGoat(ctx, animal, time);
    else if (animal.kind === "chicken") drawChicken(ctx, animal, time);
    else if (animal.kind === "duck") drawDuck(ctx, animal, time);
    else if (animal.kind === "buffalo") drawBuffalo(ctx, animal, time);
  }
}

function drawGoat(ctx, goat, time) {
  shadow(ctx, goat.x, goat.y + 18, 34, 10);
  ctx.save();
  ctx.translate(goat.x, goat.y);
  const flip = Math.cos(goat.facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  const stride = Math.sin(goat.walkCycle);
  ctx.strokeStyle = "#d8d3c8";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-18, 6);
  ctx.lineTo(-20 + stride * 7, 22);
  ctx.moveTo(16, 6);
  ctx.lineTo(18 - stride * 7, 22);
  ctx.stroke();
  ctx.fillStyle = "#f4f1ea";
  ctx.beginPath();
  ctx.ellipse(0, -4, 34, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e7e0d2";
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(-22 + i * 9, -16 + Math.sin(i * 2.2) * 5, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f4f1ea";
  ctx.beginPath();
  ctx.ellipse(38, -18, 16, 12, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b8a88e";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(30, -32, 13, Math.PI * 0.9, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = "#22301f";
  ctx.beginPath();
  ctx.arc(44, -20, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.fillRect(24, -10, 16, 7);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(32, 2 + Math.sin(time * 6) * 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f4f1ea";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-32, -12);
  ctx.quadraticCurveTo(-46, -26, -40, -36 + Math.sin(time * 7) * 4);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "rgba(255,247,230,0.95)";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(goat.delivered ? "Kambing is home" : "Kambing", goat.x, goat.y - 58);
}

function drawChicken(ctx, chicken, time) {
  shadow(ctx, chicken.x, chicken.y + 10, 15, 5);
  ctx.save();
  ctx.translate(chicken.x, chicken.y);
  const flip = Math.cos(chicken.facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  const peck = Math.max(0, Math.sin(time * 3.4 + chicken.walkCycle)) * 5;
  ctx.strokeStyle = "#e9c46a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.lineTo(-4, 14);
  ctx.moveTo(5, 6);
  ctx.lineTo(6, 14);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 12, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(15, -8 + peck, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.arc(13, -16 + peck, 4.5, 0, Math.PI * 2);
  ctx.arc(19, -15 + peck, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4a261";
  ctx.beginPath();
  ctx.moveTo(22, -8 + peck);
  ctx.lineTo(31, -5 + peck);
  ctx.lineTo(22, -2 + peck);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e8e3d5";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-26, -16, -22, -24);
  ctx.stroke();
  ctx.restore();
}

function drawDuck(ctx, duck, time) {
  ctx.save();
  ctx.translate(duck.x, duck.y + Math.sin(time * 2.4 + duck.walkCycle) * 2);
  const flip = Math.cos(duck.facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-16, 9, 30, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(19, -11, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a9d8f";
  ctx.beginPath();
  ctx.arc(19, -13, 8, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4a261";
  ctx.beginPath();
  ctx.ellipse(30, -9, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#22301f";
  ctx.beginPath();
  ctx.arc(21, -12, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBuffalo(ctx, buffalo, time) {
  shadow(ctx, buffalo.x, buffalo.y + 30, 62, 16);
  ctx.save();
  ctx.translate(buffalo.x, buffalo.y);
  const flip = Math.cos(buffalo.facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  const stride = Math.sin(buffalo.walkCycle) * 5;
  ctx.strokeStyle = "#5b4a42";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-34, 14);
  ctx.lineTo(-36 + stride, 38);
  ctx.moveTo(34, 14);
  ctx.lineTo(36 - stride, 38);
  ctx.stroke();
  ctx.fillStyle = "#6d5a52";
  ctx.beginPath();
  ctx.ellipse(0, -4, 62, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7d6a61";
  ctx.beginPath();
  ctx.ellipse(-8, -24, 38, 20, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5b4a42";
  ctx.beginPath();
  ctx.ellipse(64, 2, 25, 20, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e8e3d5";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(52, -18, 27, Math.PI * 0.95, Math.PI * 1.75);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(76, -16, 24, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = "#22301f";
  ctx.beginPath();
  ctx.arc(72, -2, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5b4a42";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-60, -14);
  ctx.quadraticCurveTo(-76, 8, -70 + Math.sin(time * 3.2) * 7, 30);
  ctx.stroke();
  ctx.restore();
}

export function drawBirds(ctx, birds, camera) {
  ctx.strokeStyle = "rgba(34,48,31,0.78)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const bird of birds) {
    if (Math.abs(bird.x - camera.x) > 760 || Math.abs(bird.y - camera.y) > 470) continue;
    const flap = Math.sin(bird.flap) * bird.size * 0.72;
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.angle);
    ctx.beginPath();
    ctx.moveTo(-bird.size, -flap);
    ctx.quadraticCurveTo(0, bird.size * 0.42, bird.size, -flap);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawParticles(ctx, particles, camera) {
  for (const p of particles) {
    if (Math.abs(p.x - camera.x) > 760 || Math.abs(p.y - camera.y) > 470) continue;
    const alpha = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
