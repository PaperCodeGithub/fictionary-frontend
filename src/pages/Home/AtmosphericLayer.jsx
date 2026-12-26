import { useEffect, useRef } from "react";

/**
 * mode: "ember" | "lantern" | "glass"
 */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* =====================================================================
   LANTERN  — verlet iron chain + sprung rigid lantern body,
   rendered as a soft shadow silhouette with a flickering light pool.
===================================================================== */
const createLantern = (ctx, getSize, mouse) => {
  // ---- physics constants --------------------------------------------
  const N = 16; // chain points
  const STEP = 1 / 120; // fixed physics step (frame-rate independent)
  const G = 2400; // px / s²
  const DAMP = 0.9993; // per-step velocity retention
  const ITER = 10; // constraint iterations
  const SPRING_K = 70; // lantern body ↔ chain stiffness
  const SPRING_C = 5.5; // lantern body damping (under-damped → wobble)

  // inverse masses: pinned top, light chain, heavy lantern at the end
  const im = Array.from({ length: N }, (_, i) =>
    i === 0 ? 0 : i === N - 1 ? 0.14 : 1
  );
  const pts = [];

  let inited = false;
  let last = performance.now();
  let acc = 0;
  let time = 0;

  let body = 0; // lantern rotation (canvas radians)
  let bodyV = 0;
  let lean = 0; // flame lean from acceleration
  let flick = 1;
  let flickNoise = 0;
  let prevVx = 0;
  let accelX = 0;

  const wisps = [];

  const layout = () => {
    const { width, height } = getSize();
    const S = clamp(height / 860, 0.78, 1.25);
    const chainLen = Math.min(height * 0.5, 380);
    return {
      S,
      width,
      height,
      pivotX: width * 0.88,
      pivotY: -30,
      rest: chainLen / (N - 1),
    };
  };

  const init = (L) => {
    pts.length = 0;
    const a = 0.12;
    for (let i = 0; i < N; i++) {
      const x = L.pivotX + Math.sin(a) * L.rest * i;
      const y = L.pivotY + Math.cos(a) * L.rest * i;
      pts.push({ x, y, ox: x - 0.35, oy: y });
    }
    inited = true;
  };

  const theta = () => {
    const A = pts[N - 1];
    const B = pts[N - 2];
    return Math.atan2(A.x - B.x, A.y - B.y);
  };

  const step = (L) => {
    time += STEP;

    // slow, layered wind so the lantern never fully rests
    const wind =
      Math.sin(time * 0.37) * 52 +
      Math.sin(time * 0.83 + 1.1) * 30 +
      Math.sin(time * 1.9 + 0.4) * 10;

    for (let i = 1; i < N; i++) {
      const p = pts[i];
      const vx = (p.x - p.ox) * DAMP;
      const vy = (p.y - p.oy) * DAMP;
      p.ox = p.x;
      p.oy = p.y;
      const w = (i / (N - 1)) * 0.9 + 0.1;
      p.x += vx + wind * w * STEP * STEP;
      p.y += vy + G * STEP * STEP;
    }

    // chain length constraints (mass-weighted)
    for (let k = 0; k < ITER; k++) {
      pts[0].x = L.pivotX;
      pts[0].y = L.pivotY;
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - L.rest) / d;
        const wa = im[i] / (im[i] + im[i + 1]);
        const wb = im[i + 1] / (im[i] + im[i + 1]);
        a.x += dx * diff * wa;
        a.y += dy * diff * wa;
        b.x -= dx * diff * wb;
        b.y -= dy * diff * wb;
      }
    }

    // lantern body hangs from the last link on a damped spring
    const target = -theta();
    bodyV += (-SPRING_K * (body - target) - SPRING_C * bodyV) * STEP;
    body += bodyV * STEP;
  };

  /* ------------------------------ drawing ---------------------------- */
  // Everything is a soft, out-of-focus dark silhouette, like a shadow
  // cast on the wall. The lantern is pre-rendered once as a sprite.

  const buildSprite = () => {
    const R = 3;
    const c = document.createElement("canvas");
    c.width = 96 * R;
    c.height = 160 * R;
    const x = c.getContext("2d");
    x.scale(R, R);
    x.translate(48, 8);

    // glass panes: light passes through, so a fainter shadow
    x.fillStyle = "rgba(6,5,8,0.4)";
    x.beginPath();
    x.moveTo(-23.8, 43);
    x.lineTo(23.8, 43);
    x.lineTo(20.8, 118);
    x.lineTo(-20.8, 118);
    x.closePath();
    x.fill();

    const solid = "rgb(6,5,8)";
    x.fillStyle = solid;
    x.strokeStyle = solid;

    // hanging ring + neck
    x.lineWidth = 2.4;
    x.beginPath();
    x.ellipse(0, 4, 5, 7, 0, 0, TAU);
    x.stroke();
    x.fillRect(-3.5, 9, 7, 6);

    // roof + finial
    x.beginPath();
    x.moveTo(-5, 14);
    x.quadraticCurveTo(-10, 28, -36, 38);
    x.lineTo(36, 38);
    x.quadraticCurveTo(10, 28, 5, 14);
    x.closePath();
    x.fill();
    x.beginPath();
    x.arc(0, 11, 4.4, 0, TAU);
    x.fill();

    // gallery band
    x.fillRect(-38, 38, 76, 5);

    // four posts
    const topX = [-26, -8.7, 8.7, 26];
    const botX = [-23, -7.7, 7.7, 23];
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.moveTo(topX[i] - 2.3, 43);
      x.lineTo(topX[i] + 2.3, 43);
      x.lineTo(botX[i] + 2.1, 118);
      x.lineTo(botX[i] - 2.1, 118);
      x.closePath();
      x.fill();
    }

    // base + knob
    x.beginPath();
    x.moveTo(-24, 118);
    x.lineTo(24, 118);
    x.lineTo(29, 128);
    x.quadraticCurveTo(16, 138, 0, 138);
    x.quadraticCurveTo(-16, 138, -29, 128);
    x.closePath();
    x.fill();
    x.beginPath();
    x.ellipse(0, 142, 5.5, 5, 0, 0, TAU);
    x.fill();

    return c;
  };

  let sprite = null;

  const drawChain = (L) => {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 10;

    const path = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
    };

    ctx.strokeStyle = "rgba(5, 5, 7, 0.35)";
    ctx.lineWidth = 2.5 * L.S;
    path();
    ctx.stroke();

    // faint bead pattern so it still reads as links
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(5, 5, 7, 0.18)";
    ctx.lineWidth = 3.6 * L.S;
    ctx.setLineDash([L.rest * 0.35, L.rest * 0.25]);
    path();
    ctx.stroke();
    ctx.restore();
  };

  const drawLantern = (L) => {
    if (!sprite) sprite = buildSprite();
    const A = pts[N - 1];
    ctx.save();
    ctx.translate(A.x, A.y);
    ctx.rotate(body);
    ctx.scale(L.S, L.S);
    ctx.globalAlpha = 0.5;
    ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
    ctx.shadowBlur = 8;
    ctx.drawImage(sprite, -48, -8, 96, 160);
    ctx.restore();
  };

  /* ------------------------------ frame ------------------------------ */

  const tick = (now) => {
    const L = layout();
    if (!L.width || !L.height) return;
    if (!inited) init(L);

    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;

    // cursor sweeps nudge the lantern, strongest near it
    const A0 = pts[N - 1];
    if (mouse.active) {
      const cx = A0.x;
      const cy = A0.y + 70 * L.S;
      const dist = Math.hypot(mouse.x - cx, mouse.y - cy);
      const reach = 170 * L.S;
      if (dist < reach && (Math.abs(mouse.vx) > 0.5 || Math.abs(mouse.vy) > 0.5)) {
        const f = 1 - dist / reach;
        for (let i = N - 4; i < N; i++) {
          const w = (i - (N - 5)) / 4;
          pts[i].x += mouse.vx * 0.04 * f * w;
          pts[i].y += mouse.vy * 0.015 * f * w;
        }
      }
    }
    mouse.vx *= 0.8;
    mouse.vy *= 0.8;

    while (acc >= STEP) {
      step(L);
      acc -= STEP;
    }

    // attach-point acceleration → flame lean
    const A = pts[N - 1];
    const vx = (A.x - A.ox) / STEP;
    accelX += ((vx - prevVx) / STEP - accelX) * 0.1;
    prevVx = vx;
    lean += (clamp(-accelX * 0.0008, -0.35, 0.35) - lean) * 0.12;

    // layered flame flicker
    flickNoise += ((Math.random() - 0.5) * 0.5 - flickNoise) * 0.25;
    flick = clamp(
      0.9 +
        0.055 * Math.sin(time * 10.7) +
        0.035 * Math.sin(time * 17.3 + 1.7) +
        0.03 * Math.sin(time * 29 + 0.4) +
        flickNoise * 0.12,
      0.7,
      1.15
    );
    // flame position in world space (for the light pool)
    const fy = 94 * L.S;
    const fxW = A.x - Math.sin(body) * fy;
    const fyW = A.y + Math.cos(body) * fy;

    ctx.clearRect(0, 0, L.width, L.height);

    // wide warm pool of light on the scene
    const pool = ctx.createRadialGradient(fxW, fyW, 0, fxW, fyW, Math.max(L.width, L.height) * 0.5);
    pool.addColorStop(0, `rgba(235,145,72,${0.14 * flick})`);
    pool.addColorStop(0.22, `rgba(175,78,52,${0.08 * flick})`);
    pool.addColorStop(0.6, `rgba(60,20,26,${0.03 * flick})`);
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, L.width, L.height);

    drawChain(L);
    drawLantern(L);

    // incense smoke leaving the roof vent
    const ventX = A.x - Math.sin(body) * 12 * L.S;
    const ventY = A.y + Math.cos(body) * 12 * L.S;
    if (Math.random() < 0.14) {
      wisps.push({
        x: ventX + (Math.random() - 0.5) * 6,
        y: ventY,
        vx: (Math.random() - 0.5) * 0.25 + lean * 0.8,
        vy: -0.35 - Math.random() * 0.5,
        r: 7 + Math.random() * 12,
        life: 1,
        decay: 0.004 + Math.random() * 0.003,
      });
    }
    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i];
      w.x += w.vx + Math.sin(time * 1.2 + i) * 0.15;
      w.y += w.vy;
      w.r += 0.25;
      w.life -= w.decay;
      if (w.life <= 0) {
        wisps.splice(i, 1);
        continue;
      }
      const wg = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r);
      wg.addColorStop(0, `rgba(210,195,185,${w.life * 0.07})`);
      wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, TAU);
      ctx.fill();
    }

  };

  return tick;
};

/* =====================================================================
   COMPONENT
===================================================================== */
const AtmosphericLayer = ({ mode = "lantern", className = "" }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the layer is hidden on phones/touch (see CSS) — don't burn battery
    if (window.matchMedia("(max-width: 900px), (pointer: coarse)").matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    let rafId = null;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const mouse = {
      x: width * 0.3,
      y: height * 0.4,
      vx: 0,
      vy: 0,
      active: false,
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (mouse.active) {
        mouse.vx = nx - mouse.x;
        mouse.vy = ny - mouse.y;
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.active = true;
    };

    const onLeave = () => {
      mouse.active = false;
      mouse.vx = 0;
      mouse.vy = 0;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);

    // =================================================================
    // MODE 1: SMOLDERING EMBER / INK BURN TRAIL
    // =================================================================
    if (mode === "ember") {
      const embers = [];
      let lastX = 0;
      let lastY = 0;

      const tick = () => {
        // Slowly cool/fade previous strokes into dark ash
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgba(0, 0, 0, 0.045)";
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";

        if (mouse.active) {
          const dist = Math.hypot(mouse.x - lastX, mouse.y - lastY);
          if (dist > 3) {
            const steps = Math.min(6, Math.ceil(dist / 10));
            for (let i = 0; i < steps; i++) {
              const t = i / steps;
              const px = lastX + (mouse.x - lastX) * t;
              const py = lastY + (mouse.y - lastY) * t;

              // Scorched crimson halo
              const g = ctx.createRadialGradient(px, py, 0, px, py, 16);
              g.addColorStop(0, "rgba(255, 110, 64, 0.35)");
              g.addColorStop(0.45, "rgba(169, 44, 52, 0.16)");
              g.addColorStop(1, "rgba(0, 0, 0, 0)");
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(px, py, 16, 0, TAU);
              ctx.fill();

              // Occasional rising ash/spark
              if (Math.random() < 0.38) {
                embers.push({
                  x: px + (Math.random() - 0.5) * 10,
                  y: py + (Math.random() - 0.5) * 10,
                  vx: (Math.random() - 0.5) * 0.6 + mouse.vx * 0.03,
                  vy: -0.5 - Math.random() * 1.4,
                  life: 1,
                  decay: 0.01 + Math.random() * 0.015,
                  size: 1 + Math.random() * 2.2,
                  smoke: Math.random() < 0.45,
                });
              }
            }
            lastX = mouse.x;
            lastY = mouse.y;
          }
        }

        for (let i = embers.length - 1; i >= 0; i--) {
          const p = embers[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx += (Math.random() - 0.5) * 0.04;
          p.life -= p.decay;
          if (p.life <= 0) {
            embers.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          if (p.smoke) {
            ctx.fillStyle = `rgba(180, 155, 145, ${p.life * 0.08})`;
            ctx.arc(p.x, p.y, p.size * (3.5 - p.life * 2), 0, TAU);
          } else {
            ctx.fillStyle = `rgba(255, ${Math.floor(90 + 130 * p.life)}, 65, ${p.life})`;
            ctx.arc(p.x, p.y, p.size * p.life, 0, TAU);
          }
          ctx.fill();
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }

    // =================================================================
    // MODE 2: HANGING IRON LANTERN (chain physics, shadow silhouette)
    // =================================================================
    if (mode === "lantern") {
      const lanternTick = createLantern(ctx, () => ({ width, height }), mouse);

      const tick = (now) => {
        lanternTick(now);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }

    // =================================================================
    // MODE 3: FROSTED CONDENSATION WIPE
    // =================================================================
    if (mode === "glass") {
      // Seed condensation fog
      const fillFog = () => {
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(18, 20, 24, 0.58)";
        ctx.fillRect(0, 0, width, height);
        // Subtle fine mist speckles
        for (let i = 0; i < 160; i++) {
          ctx.fillStyle = `rgba(220, 215, 210, ${Math.random() * 0.05})`;
          ctx.beginPath();
          ctx.arc(Math.random() * width, Math.random() * height, 1 + Math.random() * 3, 0, TAU);
          ctx.fill();
        }
      };

      fillFog();

      const tick = () => {
        // Slowly fog back over cleared areas
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(14, 16, 20, 0.012)";
        ctx.fillRect(0, 0, width, height);

        // Wipe condensation where the cursor moves
        if (mouse.active) {
          ctx.globalCompositeOperation = "destination-out";
          const radius = 92;
          const wipe = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, radius);
          wipe.addColorStop(0, "rgba(0, 0, 0, 0.55)");
          wipe.addColorStop(0.6, "rgba(0, 0, 0, 0.22)");
          wipe.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = wipe;
          ctx.beginPath();
          ctx.arc(mouse.x, mouse.y, radius, 0, TAU);
          ctx.fill();
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className={`fic-home__atmo ${mode === "glass" ? "fic-home__atmo--glass" : ""} ${className}`}
      aria-hidden="true"
    />
  );
};

export default AtmosphericLayer;