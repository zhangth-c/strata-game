import type { LithStyle } from '../data/types.ts';
import type { Lang } from '../i18n/paleoZh.ts';
import { randomFor } from './bigintRNG.ts';
import type { ShelfTier } from './packs.ts';

export type FieldToolId = 'hammer' | 'chisel' | 'brush';

export type BedrockVariationKind =
  | 'bedding_seam'
  | 'mineral_veins'
  | 'concretion_rind'
  | 'conchoidal_flint'
  | 'amber_window'
  | 'crystal_vug';

export type BedrockSfxKind =
  | 'hammer'
  | 'chiselCrit'
  | 'rindSpall'
  | 'flintPing'
  | 'brushScrub'
  | 'vugChime';

export interface VeinNode {
  xNorm: number; // 0..1 inside nodule canvas
  yNorm: number; // 0..1 inside nodule canvas
  popped: boolean;
}

export interface BedrockProfile {
  seed: number;
  style: LithStyle | 'geode';
  variation: BedrockVariationKind;
  seamAngleRad: number; // bedding parting angle (-0.48 .. +0.48 rad)
  nodes: VeinNode[];
  rindBroken: boolean;
  vugStage: number;
  bestTool: FieldToolId;
}

export interface BedrockHitInput {
  tool: FieldToolId;
  action: 'tap' | 'drag' | 'key';
  normX: number; // 0..1
  normY: number; // 0..1
  dragDx?: number;
  dragDy?: number;
  pulsePhase: number; // 0..1 (1 = tightest bullseye contraction)
  currentProgress: number;
  comboStreak: number;
}

export interface BedrockHitOutcome {
  delta: number;
  crit: boolean;
  calloutEn: string;
  calloutZh: string;
  sfxKind: BedrockSfxKind;
  vugStep: number;
}

export function getFieldToolMeta(
  tool: FieldToolId,
  lang: Lang
): { name: string; short: string; keyHint: string; desc: string } {
  const zh = lang === 'zh';
  switch (tool) {
    case 'hammer':
      return {
        name: zh ? '地质重锤' : 'Rock Hammer',
        short: zh ? '重锤' : 'Hammer',
        keyHint: '1',
        desc: zh
          ? '重击震落铁质结核风化壳，触发燧石贝壳状脆裂'
          : 'Heavy impact; spalls concretion rinds & shatters flint',
      };
    case 'chisel':
      return {
        name: zh ? '顺层扁凿' : 'Splitting Chisel',
        short: zh ? '扁凿' : 'Chisel',
        keyHint: '2',
        desc: zh
          ? '精准点凿晶脉弱点 (◈) 与顺层页理，触发高倍暴击顺劈'
          : 'Pinpoint 2× critical strikes on mineral veins (◈) & bedding seams',
      };
    case 'brush':
      return {
        name: zh ? '清修刻刷' : 'Prep Scribe & Brush',
        short: zh ? '刻刷' : 'Scribe',
        keyHint: '3',
        desc: zh
          ? '按住往复擦拭飞速打磨琥珀原石开窗与软质页岩，提前透视内藏光泽'
          : 'Hold & scrub to polish amber windows, trace seams & reveal inner glow early',
      };
  }
}

export function getBedrockVariationMeta(
  variation: BedrockVariationKind,
  lang: Lang
): { badge: string; tip: string; accentHex: string } {
  const zh = lang === 'zh';
  switch (variation) {
    case 'bedding_seam':
      return {
        badge: zh ? '顺层页理岩板' : 'Bedding-Plane Slab',
        tip: zh
          ? '沿高亮层理线滑动顺劈，或用【扁凿】精准楔击层理缝！'
          : 'Swipe along the dashed bedding seam or wedge it with the Chisel!',
        accentHex: '#38bdf8',
      };
    case 'mineral_veins':
      return {
        badge: zh ? '方解石晶脉靶核' : 'Mineral Vein Weak-Points',
        tip: zh
          ? '点击岩面闪烁的【◈ 晶脉节点】触发暴击连环破壁！'
          : 'Strike the glowing ◈ mineral vein nodes for instant critical fractures!',
        accentHex: '#f59e0b',
      };
    case 'concretion_rind':
      return {
        badge: zh ? '铁质同心壳结核' : 'Concretion Cortex Shell',
        tip: zh
          ? '先用【重锤】震落外层风化硬壳，再一击敲开裸露化石核芯！'
          : 'Spall off the outer weathered crust with the Hammer, then pop the exposed core!',
        accentHex: '#fb923c',
      };
    case 'conchoidal_flint':
      return {
        badge: zh ? '硅质贝壳状断口' : 'Conchoidal Flint Cone',
        tip: zh
          ? '抓准金色冲击环收缩至靶心的瞬间重锤敲击，触发一击完美脆裂！'
          : 'Strike the bullseye as the golden ring contracts for a 1-hit conchoidal shatter!',
        accentHex: '#22d3ee',
      };
    case 'amber_window':
      return {
        badge: zh ? '琥珀原石开窗' : 'Frosted Amber Window',
        tip: zh
          ? '按住并往复擦拭打磨风化皮壳（推荐【刻刷】），开窗透视三维包体！'
          : 'Hold & scrub across the frosted resin rind (best with Scribe) to polish a clear window!',
        accentHex: '#fbbf24',
      };
    case 'crystal_vug':
      return {
        badge: zh ? '紫晶晶簇放射洞' : 'Drusy Crystal Starburst',
        tip: zh
          ? '连续敲击中心晶腔激起五道放射状共鸣裂隙，释放高阶光晕！'
          : 'Strike the central crystal vug to radiate 5 harmonic starburst fractures!',
        accentHex: '#c084fc',
      };
  }
}

export function createBedrockProfile(
  seed: number,
  style: LithStyle | 'geode',
  shelf: ShelfTier = 'normal'
): BedrockProfile {
  const rng = randomFor(seed, 0x55c19e);
  const u = rng();

  let variation: BedrockVariationKind;
  if (style === 'amber') {
    variation = u < 0.82 ? 'amber_window' : 'crystal_vug';
  } else if (style === 'geode') {
    variation = u < 0.72 ? 'crystal_vug' : 'mineral_veins';
  } else if (style === 'chert') {
    variation = u < 0.68 ? 'conchoidal_flint' : 'mineral_veins';
  } else if (style === 'siderite' || style === 'sandstone' || style === 'asphalt') {
    variation = u < 0.50 ? 'concretion_rind' : u < 0.76 ? 'bedding_seam' : 'mineral_veins';
  } else if (style === 'blackShale' || style === 'coal' || style === 'chalk') {
    variation = u < 0.54 ? 'bedding_seam' : u < 0.84 ? 'mineral_veins' : 'crystal_vug';
  } else {
    // Limestone & general Field Talus rotate across all 5 rocky variations for maximum variety!
    if (shelf === 'gold' && u < 0.45) variation = 'crystal_vug';
    else if (u < 0.27) variation = 'bedding_seam';
    else if (u < 0.53) variation = 'mineral_veins';
    else if (u < 0.74) variation = 'concretion_rind';
    else if (u < 0.88) variation = 'conchoidal_flint';
    else variation = 'crystal_vug';
  }

  // Bedding angle between -26 deg and +26 deg (measured along horizontal/diagonal parting plane)
  const seamAngleRad = (rng() - 0.5) * 0.92;

  const nodes: VeinNode[] = [];
  if (variation === 'mineral_veins') {
    const count = rng() < 0.55 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const baseX = count === 2 ? (i === 0 ? 0.36 : 0.64) : [0.33, 0.51, 0.68][i];
      const baseY = count === 2 ? (i === 0 ? 0.38 : 0.62) : [0.36, 0.64, 0.41][i];
      nodes.push({
        xNorm: Math.max(0.26, Math.min(0.74, baseX + (rng() - 0.5) * 0.08)),
        yNorm: Math.max(0.26, Math.min(0.74, baseY + (rng() - 0.5) * 0.10)),
        popped: false,
      });
    }
  } else if (variation === 'concretion_rind') {
    // Hidden inner core weak-spot revealed once outer rind is spalled
    nodes.push({
      xNorm: 0.44 + rng() * 0.12,
      yNorm: 0.44 + rng() * 0.12,
      popped: false,
    });
  } else if (variation === 'conchoidal_flint') {
    // Hertzian percussion cone target
    nodes.push({
      xNorm: 0.38 + rng() * 0.24,
      yNorm: 0.34 + rng() * 0.22,
      popped: false,
    });
  }

  const bestTool: FieldToolId =
    variation === 'amber_window'
      ? 'brush'
      : variation === 'bedding_seam' || variation === 'mineral_veins'
      ? 'chisel'
      : 'hammer';

  return {
    seed,
    style,
    variation,
    seamAngleRad,
    nodes,
    rindBroken: false,
    vugStage: 0,
    bestTool,
  };
}

export function evaluateBedrockHit(
  profile: BedrockProfile,
  input: BedrockHitInput
): BedrockHitOutcome {
  const { tool, action, normX, normY, pulsePhase, currentProgress, comboStreak } = input;
  const comboMult = 1 + Math.min(4, Math.max(0, comboStreak)) * 0.05; // up to 1.20x

  switch (profile.variation) {
    case 'mineral_veins': {
      // Check proximity to any unpopped mineral vein node
      const hitRadius = tool === 'chisel' ? 0.21 : 0.17;
      let hitNode: VeinNode | null = null;
      for (const n of profile.nodes) {
        if (n.popped) continue;
        const d = Math.hypot(normX - n.xNorm, normY - n.yNorm);
        if (d <= hitRadius || (action === 'key' && tool === 'chisel')) {
          hitNode = n;
          break;
        }
      }
      if (hitNode) {
        hitNode.popped = true;
        const allPopped = profile.nodes.every(n => n.popped);
        const base = allPopped ? 1.0 : (tool === 'chisel' ? 0.58 : 0.48) * comboMult;
        return {
          delta: base,
          crit: true,
          calloutEn: allPopped ? '◈ VEIN SHATTER!' : '◈ VEIN CRIT!',
          calloutZh: allPopped ? '◈ 晶脉全贯通!' : '◈ 晶脉暴击!',
          sfxKind: 'chiselCrit',
          vugStep: 0,
        };
      }
      const normalDelta = (action === 'drag' ? (tool === 'brush' ? 0.24 : 0.18) : 0.30) * comboMult;
      return {
        delta: normalDelta,
        crit: false,
        calloutEn: '',
        calloutZh: '',
        sfxKind: tool === 'brush' ? 'brushScrub' : 'hammer',
        vugStep: 0,
      };
    }

    case 'bedding_seam': {
      // Seam passes through (0.5, 0.5) at direction (cos(a), sin(a))
      const ca = Math.cos(profile.seamAngleRad);
      const sa = Math.sin(profile.seamAngleRad);
      const perpDist = Math.abs(-(normX - 0.5) * sa + (normY - 0.5) * ca);

      if (action === 'drag') {
        const dx = input.dragDx ?? 0;
        const dy = input.dragDy ?? 0;
        const mag = Math.hypot(dx, dy) || 1;
        const align = Math.abs((dx / mag) * ca + (dy / mag) * sa);
        if (align >= 0.72 && perpDist <= 0.24) {
          const mult = tool === 'chisel' || tool === 'brush' ? 1.35 : 1.0;
          return {
            delta: 0.56 * mult * comboMult,
            crit: true,
            calloutEn: '⚡ CLEAN BEDDING SPLIT!',
            calloutZh: '⚡ 顺层利落劈裂!',
            sfxKind: 'chiselCrit',
            vugStep: 0,
          };
        }
        return {
          delta: (tool === 'brush' ? 0.26 : 0.20) * comboMult,
          crit: false,
          calloutEn: '',
          calloutZh: '',
          sfxKind: tool === 'brush' ? 'brushScrub' : 'hammer',
          vugStep: 0,
        };
      }

      if (perpDist <= (tool === 'chisel' ? 0.16 : 0.11)) {
        const base = tool === 'chisel' ? 0.64 : 0.46;
        return {
          delta: base * comboMult,
          crit: true,
          calloutEn: '🗡 SEAM WEDGE!',
          calloutZh: '🗡 顺层楔击!',
          sfxKind: 'chiselCrit',
          vugStep: 0,
        };
      }
      return {
        delta: (tool === 'hammer' ? 0.35 : 0.30) * comboMult,
        crit: false,
        calloutEn: '',
        calloutZh: '',
        sfxKind: 'hammer',
        vugStep: 0,
      };
    }

    case 'concretion_rind': {
      if (!profile.rindBroken) {
        const delta = (tool === 'hammer' ? 0.48 : action === 'drag' ? 0.22 : 0.34) * comboMult;
        if (currentProgress + delta >= 0.38) {
          profile.rindBroken = true;
          return {
            delta: Math.max(delta, 0.44),
            crit: true,
            calloutEn: '💥 CORTEX SPALLED!',
            calloutZh: '💥 风化外壳剥落!',
            sfxKind: 'rindSpall',
            vugStep: 0,
          };
        }
        return {
          delta,
          crit: false,
          calloutEn: '',
          calloutZh: '',
          sfxKind: 'hammer',
          vugStep: 0,
        };
      }
      // Rind already spalled: exposed inner core weak-spot!
      const core = profile.nodes[0];
      const hitCore = core && Math.hypot(normX - core.xNorm, normY - core.yNorm) <= 0.22;
      if (hitCore || tool === 'chisel' || tool === 'hammer') {
        if (core) core.popped = true;
        return {
          delta: (hitCore ? 0.66 : 0.52) * comboMult,
          crit: hitCore,
          calloutEn: hitCore ? '⚡ CORE CLEAVED!' : '⛏ CORE STRIKE!',
          calloutZh: hitCore ? '⚡ 核芯一击破壁!' : '⛏ 直击核芯!',
          sfxKind: hitCore ? 'chiselCrit' : 'hammer',
          vugStep: 0,
        };
      }
      return {
        delta: 0.34 * comboMult,
        crit: false,
        calloutEn: '',
        calloutZh: '',
        sfxKind: 'brushScrub',
        vugStep: 0,
      };
    }

    case 'conchoidal_flint': {
      const target = profile.nodes[0];
      const dist = target ? Math.hypot(normX - target.xNorm, normY - target.yNorm) : 0.3;
      const inTimingSweetSpot = pulsePhase >= 0.70;
      const onCone = dist <= 0.20;
      if (action !== 'drag' && ((inTimingSweetSpot && onCone) || (inTimingSweetSpot && tool === 'hammer'))) {
        if (target) target.popped = true;
        return {
          delta: 1.0,
          crit: true,
          calloutEn: '✦ CONCHOIDAL SHATTER!',
          calloutZh: '✦ 贝壳状完美脆裂!',
          sfxKind: 'flintPing',
          vugStep: 0,
        };
      }
      if (onCone && action !== 'drag') {
        return {
          delta: (tool === 'hammer' ? 0.52 : 0.44) * comboMult,
          crit: true,
          calloutEn: '✦ HERTZIAN CONE!',
          calloutZh: '✦ 赫兹锥裂!',
          sfxKind: 'flintPing',
          vugStep: 0,
        };
      }
      return {
        delta: (action === 'drag' ? 0.20 : 0.34) * comboMult,
        crit: false,
        calloutEn: '',
        calloutZh: '',
        sfxKind: 'hammer',
        vugStep: 0,
      };
    }

    case 'amber_window': {
      if (action === 'drag') {
        const mult = tool === 'brush' ? 1.65 : 1.15;
        const delta = 0.24 * mult * comboMult;
        const nextP = currentProgress + delta;
        const justRevealed = currentProgress < 0.45 && nextP >= 0.45;
        return {
          delta,
          crit: justRevealed || tool === 'brush',
          calloutEn: justRevealed ? '✦ BIOINCLUSION GLINT!' : tool === 'brush' ? '✦ POLISHING...' : '',
          calloutZh: justRevealed ? '✦ 琥珀包体显影!' : tool === 'brush' ? '✦ 开窗抛光!' : '',
          sfxKind: 'brushScrub',
          vugStep: 0,
        };
      }
      const tapDelta = (tool === 'brush' ? 0.46 : tool === 'chisel' ? 0.42 : 0.36) * comboMult;
      return {
        delta: tapDelta,
        crit: currentProgress < 0.45 && currentProgress + tapDelta >= 0.45,
        calloutEn: currentProgress < 0.45 && currentProgress + tapDelta >= 0.45 ? '✦ RESIN WINDOW!' : '',
        calloutZh: currentProgress < 0.45 && currentProgress + tapDelta >= 0.45 ? '✦ 琥珀开窗透光!' : '',
        sfxKind: tool === 'brush' ? 'brushScrub' : 'flintPing',
        vugStep: 0,
      };
    }

    case 'crystal_vug': {
      profile.vugStage = Math.min(5, profile.vugStage + 1);
      const centerDist = Math.hypot(normX - 0.5, normY - 0.5);
      const isCenter = centerDist <= 0.22;
      const base = action === 'drag'
        ? (tool === 'brush' ? 0.26 : 0.20)
        : (isCenter ? 0.48 : 0.36) * (tool === 'chisel' ? 1.18 : 1.0);
      return {
        delta: base * comboMult,
        crit: isCenter && action !== 'drag',
        calloutEn: isCenter && action !== 'drag' ? `◈ VUG HARMONIC ×${profile.vugStage}!` : '',
        calloutZh: isCenter && action !== 'drag' ? `◈ 晶簇共鸣 ×${profile.vugStage}!` : '',
        sfxKind: 'vugChime',
        vugStep: profile.vugStage,
      };
    }
  }
}
