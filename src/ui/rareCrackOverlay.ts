import type { LithStyle, SpecimenCard } from '../data/types.ts';
import { localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelNodule } from '../visuals/pixelNodule.ts';
import { paintPixelSpecimen } from '../visuals/pixelSpecimen.ts';

export interface RareCrackSequenceOpts {
  card: SpecimenCard; // Must be tier 3 (SSR) or tier 4 (UR)
  noduleStyle: LithStyle | 'geode';
  seed: number;
  lang: Lang;
}

interface ShardParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  kind: 'rock' | 'spark' | 'cross';
  life: number;
  decay: number;
}

interface ShockRing {
  r: number;
  maxR: number;
  speed: number;
  color: string;
  pxSize: number;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function playRareCrackSequence(opts: RareCrackSequenceOpts): Promise<void> {
  const { card, noduleStyle, seed, lang } = opts;
  const tier = (card.tier >= 4 ? 4 : 3) as 3 | 4;
  const isUR = tier === 4;
  const zh = lang === 'zh';
  const loc = localizeSpecimen(card, lang);

  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = `rare-crack-backdrop ${isUR ? 'is-ur' : 'is-ssr'}`;

    const anomalyKicker = isUR
      ? zh
        ? '✦ 正模级深时奇点 · HOLOTYPE SINGULARITY ✦'
        : '✦ HOLOTYPE SINGULARITY DETECTED ✦'
      : zh
      ? '⚡ 特异埋藏层位异动 · KONSERVAT ANOMALY ⚡'
      : '⚡ KONSERVAT-LAGERSTÄTTE ANOMALY ⚡';

    const skipHint = zh ? '点击屏幕加速破壁 / 展开图版' : 'Tap or press Space to cleave / continue';

    backdrop.innerHTML = `
      <canvas class="rare-crack-fx-canvas" data-role="fx"></canvas>
      <div class="rare-impact-flash" data-role="flash"></div>

      <div class="rare-crack-stage">
        <div class="rare-anomaly-banner" data-role="kicker">${escapeHtml(anomalyKicker)}</div>

        <div class="rare-center-arena">
          <canvas class="pixel-canvas rare-nodule-whole" data-role="whole"></canvas>
          <canvas class="pixel-canvas rare-nodule-half left" data-role="half-left"></canvas>
          <canvas class="pixel-canvas rare-nodule-half right" data-role="half-right"></canvas>

          <div class="rare-specimen-reveal" data-role="reveal-box">
            <div class="rare-slab-frame ${isUR ? 'ur-frame' : 'ssr-frame'}">
              <canvas class="pixel-canvas rare-specimen-canvas" data-role="spec-canvas"></canvas>
            </div>
            <div class="rare-reveal-caption">
              <div class="rare-badge-line">
                <span class="tier-badge tier-${tier}">${escapeHtml(card.tierKey)} · ${card.score}</span>
                <span class="rare-period-pill" style="border-left:4px solid ${escapeHtml(card.icsColor)};">
                  ${escapeHtml(loc.period)} · ${card.fadMa} Ma
                </span>
              </div>
              <div class="rare-binomial-title">${card.extinct ? '† ' : ''}${escapeHtml(card.binomial)}</div>
              ${
                zh && loc.commonName
                  ? `<div class="rare-common-sub">${escapeHtml(loc.commonName)} · ${escapeHtml(loc.modernOutcrop)}</div>`
                  : `<div class="rare-common-sub">${escapeHtml(loc.modernOutcrop)}</div>`
              }
            </div>
          </div>
        </div>

        <div class="rare-skip-hint">${escapeHtml(skipHint)}</div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const fxCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="fx"]')!;
    const flashEl = backdrop.querySelector<HTMLElement>('[data-role="flash"]')!;
    const wholeCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="whole"]')!;
    const leftCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="half-left"]')!;
    const rightCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="half-right"]')!;
    const revealBox = backdrop.querySelector<HTMLElement>('[data-role="reveal-box"]')!;
    const specCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="spec-canvas"]')!;

    // Pre-paint split halves and specimen canvas so shatter frame is zero-latency!
    paintPixelNodule(leftCanvas, noduleStyle, seed, 1, tier, 2, 'left');
    paintPixelNodule(rightCanvas, noduleStyle, seed, 1, tier, 2, 'right');
    paintPixelSpecimen(specCanvas, card, 0);

    sfx.rareCrackBuildup(tier);

    const buildupFrames = isUR ? 56 : 44;
    const holdAfterShatterFrames = isUR ? 76 : 62;
    let frame = 0;
    let shattered = false;
    let shatterFrame = 0;
    let rafId = 0;
    let finished = false;

    // Physics state for flying rock halves
    let halfOffsetX = 0;
    let halfOffsetY = 0;
    let halfVy = -4.6;
    let halfRot = 0;
    let halfOpacity = 1;

    const particles: ShardParticle[] = [];
    const rings: ShockRing[] = [];

    const sparkColors = isUR
      ? ['#fde047', '#f472b6', '#22d3ee', '#c084fc', '#fb923c', '#ffffff']
      : ['#fde047', '#f59e0b', '#fb923c', '#fef08a', '#ffffff'];
    const rockShades = ['#94a3b8', '#64748b', '#475569', '#cbd5e1'];

    const triggerShatterNow = () => {
      if (shattered) return;
      shattered = true;
      shatterFrame = frame;
      sfx.rareCrackShatter(tier, noduleStyle);

      // Trigger crisp impact flash
      flashEl.classList.add('active');
      window.setTimeout(() => flashEl.classList.remove('active'), 160);

      wholeCanvas.style.display = 'none';
      leftCanvas.style.display = 'block';
      rightCanvas.style.display = 'block';
      revealBox.classList.add('visible');

      const W = window.innerWidth;
      const H = window.innerHeight;
      const cx = W / 2;
      const cy = H * 0.44;
      const maxSpan = Math.max(W, H);

      rings.push({
        r: 18,
        maxR: maxSpan * 0.58,
        speed: isUR ? 14 : 11,
        color: isUR ? '#f472b6' : '#fde047',
        pxSize: 5,
      });
      rings.push({
        r: 6,
        maxR: maxSpan * 0.42,
        speed: isUR ? 10 : 8,
        color: isUR ? '#22d3ee' : '#f59e0b',
        pxSize: 4,
      });
      if (isUR) {
        rings.push({
          r: 2,
          maxR: maxSpan * 0.30,
          speed: 6.5,
          color: '#fde047',
          pxSize: 4,
        });
      }

      const burstCount = isUR ? 104 : 72;
      for (let i = 0; i < burstCount; i++) {
        const ang = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.3;
        const isRock = i % 3 === 0;
        const spd = isRock ? 3.5 + Math.random() * 7.5 : 2.5 + Math.random() * 9.5;
        particles.push({
          x: cx + (Math.random() - 0.5) * 28,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isRock ? 3.2 : 1.8),
          size: isRock ? 6 + Math.floor(Math.random() * 5) : i % 5 === 0 ? 5 : 4,
          color: isRock ? rockShades[i % rockShades.length] : sparkColors[i % sparkColors.length],
          kind: isRock ? 'rock' : i % 4 === 0 ? 'cross' : 'spark',
          life: 1.0,
          decay: isRock ? 0.018 + Math.random() * 0.012 : 0.011 + Math.random() * 0.013,
        });
      }
    };

    const finishSequence = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey, true);
      backdrop.classList.add('fade-out');
      window.setTimeout(() => {
        backdrop.remove();
        resolve();
      }, 130);
    };

    const step = () => {
      if (finished) return;
      frame += 1;

      const W = (fxCanvas.width = window.innerWidth);
      const H = (fxCanvas.height = window.innerHeight);
      const cx = W / 2;
      const cy = H * 0.44;
      const g = fxCanvas.getContext('2d');

      if (!shattered) {
        const prog = Math.min(1, frame / buildupFrames);
        const crackAmt = 0.16 + prog * 0.78;
        paintPixelNodule(wholeCanvas, noduleStyle, seed, crackAmt, tier, Math.floor(frame / 2), 'both');

        // Accelerating tectonic tremor on the rock nodule
        const shakeAmp = 1.5 + prog * prog * (isUR ? 13 : 9.5);
        const jx = (Math.random() - 0.5) * 2 * shakeAmp;
        const jy = (Math.random() - 0.5) * 2 * shakeAmp;
        const rot = (Math.random() - 0.5) * prog * 7;
        const scale = 1 + prog * 0.08;
        wholeCanvas.style.transform = `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        // Spawn rising tectonic sparks leaking from seam during buildup
        if (frame % 2 === 0) {
          const leakCount = isUR ? 3 : 2;
          for (let k = 0; k < leakCount; k++) {
            particles.push({
              x: cx + (Math.random() - 0.5) * 68,
              y: cy + (Math.random() - 0.5) * 68,
              vx: (Math.random() - 0.5) * 2.6,
              vy: -1.8 - Math.random() * 3.0,
              size: 4,
              color: sparkColors[(frame + k) % sparkColors.length],
              kind: k === 0 && isUR ? 'cross' : 'spark',
              life: 0.85,
              decay: 0.028,
            });
          }
        }

        if (frame >= buildupFrames) {
          triggerShatterNow();
        }
      } else {
        const postFrames = frame - shatterFrame;

        // Animate flying rock halves tumbling apart
        halfOffsetX += isUR ? 7.8 : 6.4;
        halfOffsetY += halfVy;
        halfVy += 0.42;
        halfRot += 2.1;
        halfOpacity = Math.max(0, 1 - postFrames / 28);

        if (halfOpacity > 0) {
          leftCanvas.style.opacity = halfOpacity.toFixed(2);
          rightCanvas.style.opacity = halfOpacity.toFixed(2);
          leftCanvas.style.transform = `translate(${(-halfOffsetX).toFixed(1)}px, ${halfOffsetY.toFixed(1)}px) rotate(${(-halfRot).toFixed(1)}deg)`;
          rightCanvas.style.transform = `translate(${halfOffsetX.toFixed(1)}px, ${halfOffsetY.toFixed(1)}px) rotate(${halfRot.toFixed(1)}deg)`;
        } else {
          leftCanvas.style.display = 'none';
          rightCanvas.style.display = 'none';
        }

        // Shimmer specimen canvas animation ticks
        if (postFrames % 10 === 0) {
          paintPixelSpecimen(specCanvas, card, Math.floor(postFrames / 10));
        }

        // Gentle celebratory embers during showcase
        if (postFrames % 3 === 0 && particles.length < 140) {
          particles.push({
            x: cx + (Math.random() - 0.5) * 340,
            y: cy + 90 + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -1.6 - Math.random() * 2.2,
            size: 4,
            color: sparkColors[postFrames % sparkColors.length],
            kind: postFrames % 6 === 0 ? 'cross' : 'spark',
            life: 0.9,
            decay: 0.018,
          });
        }

        if (postFrames >= holdAfterShatterFrames) {
          finishSequence();
          return;
        }
      }

      // Draw volumetric light beams, orbiting runes, shockwaves & pixel shards
      if (g) {
        g.clearRect(0, 0, W, H);

        const beamIntensity = !shattered
          ? Math.pow(Math.min(1, frame / buildupFrames), 1.6) * 0.26
          : Math.max(0.08, 0.28 - (frame - shatterFrame) * 0.0025);

        // Volumetric God-Rays
        g.save();
        g.globalAlpha = beamIntensity;
        const rayCount = isUR ? 14 : 8;
        const rayWidth = !shattered ? 0.03 + (frame / buildupFrames) * 0.09 : 0.11;
        for (let b = 0; b < rayCount; b++) {
          const baseAng = (b * Math.PI * 2) / rayCount + frame * (isUR ? 0.012 : 0.007);
          g.fillStyle = isUR
            ? b % 3 === 0
              ? '#f472b6'
              : b % 3 === 1
              ? '#fde047'
              : '#22d3ee'
            : b % 2 === 0
            ? '#fde047'
            : '#f59e0b';
          g.beginPath();
          g.moveTo(cx, cy);
          g.arc(cx, cy, Math.max(W, H) * 0.72, baseAng, baseAng + rayWidth);
          g.closePath();
          g.fill();
        }
        g.restore();

        // Orbiting pixel crystal runes during UR buildup!
        if (isUR && !shattered) {
          const prog = Math.min(1, frame / buildupFrames);
          const orbitR = 128 - prog * 26;
          g.globalAlpha = 0.55 + prog * 0.45;
          for (let rIdx = 0; rIdx < 6; rIdx++) {
            const oa = frame * 0.065 + (rIdx * Math.PI * 2) / 6;
            const rx = Math.round((cx + Math.cos(oa) * orbitR) / 3) * 3;
            const ry = Math.round((cy + Math.sin(oa) * orbitR * 0.82) / 3) * 3;
            g.fillStyle = sparkColors[rIdx % sparkColors.length];
            g.fillRect(rx - 6, ry, 15, 3);
            g.fillRect(rx, ry - 6, 3, 15);
          }
          g.globalAlpha = 1;
        }

        // Stepped Pixel Shockwave Rings
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i];
          rg.r += rg.speed;
          if (rg.r >= rg.maxR) {
            rings.splice(i, 1);
            continue;
          }
          const alpha = Math.max(0, 1 - rg.r / rg.maxR);
          g.globalAlpha = alpha * 0.78;
          g.fillStyle = rg.color;
          const dots = 56;
          for (let s = 0; s < dots; s++) {
            const a = (s * Math.PI * 2) / dots;
            const px = Math.round((cx + Math.cos(a) * rg.r) / 4) * 4;
            const py = Math.round((cy + Math.sin(a) * rg.r) / 4) * 4;
            g.fillRect(px, py, rg.pxSize, rg.pxSize);
          }
        }

        // Shards & Sparks
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.kind === 'rock' ? 0.34 : 0.12;
          p.life -= p.decay;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          g.globalAlpha = Math.max(0, p.life);
          g.fillStyle = p.color;
          const qx = Math.round(p.x / 2) * 2;
          const qy = Math.round(p.y / 2) * 2;
          if (p.kind === 'cross') {
            g.fillRect(qx - p.size, qy, p.size * 3, p.size);
            g.fillRect(qx, qy - p.size, p.size, p.size * 3);
          } else {
            g.fillRect(qx, qy, p.size, p.size);
          }
        }
        g.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    // Interactive skip/advance (with 240ms guard so the final hammer click doesn't skip Phase 1!)
    const handleAdvance = () => {
      if (frame < 15) return;
      if (!shattered) {
        triggerShatterNow();
      } else if (frame - shatterFrame >= 10) {
        sfx.nav();
        finishSequence();
      }
    };

    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        handleAdvance();
      }
    };

    backdrop.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      handleAdvance();
    });
    window.addEventListener('keydown', onKey, true);
  });
}
