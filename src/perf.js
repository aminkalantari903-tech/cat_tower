// Quality tiers, adaptive resolution, frame meter and the ?debug=1 panel.
// Kept free of three.js imports so the game module stays the only owner of GPU state.

export const QUALITY_KEY = 'pishy_quality_v1';

export const TIERS = {
  low: { dpr: 1.0, aa: false, particles: 0.45 },
  mid: { dpr: 1.5, aa: true, particles: 0.7 },
  high: { dpr: 2.0, aa: true, particles: 1.0 },
};

// Order: URL override, saved choice, then device hints.
export function pickTier() {
  const q = new URLSearchParams(location.search).get('quality');
  if (q && TIERS[q]) return q;
  try {
    const saved = localStorage.getItem(QUALITY_KEY);
    if (saved && TIERS[saved]) return saved;
  } catch (e) {}
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  if (mem <= 3 || cores <= 4) return 'low';
  if (mem <= 4 || cores <= 6) return 'mid';
  return 'high';
}

// Average frames per second over a fixed window. Returns 0 until the window fills.
export function createMeter(seconds = 2) {
  let time = 0;
  let frames = 0;
  let avg = 0;
  return {
    push(dt) {
      time += dt;
      frames++;
      if (time < seconds) return 0;
      avg = frames / time;
      time = 0;
      frames = 0;
      return avg;
    },
    get last() {
      return avg;
    },
  };
}

// Resolution scale with hysteresis: drop after two slow windows, raise after six fast ones.
export function createAdaptive({ min = 0.6, max = 1, step = 0.12 } = {}) {
  let scale = 1;
  let slow = 0;
  let fast = 0;
  return {
    get scale() {
      return scale;
    },
    reset() {
      scale = 1;
      slow = 0;
      fast = 0;
    },
    sample(fps) {
      if (!isFinite(fps) || fps <= 0) return false;
      if (fps < 45) {
        slow++;
        fast = 0;
        if (slow >= 2) {
          slow = 0;
          const next = Math.max(min, scale - step);
          if (next !== scale) {
            scale = next;
            return true;
          }
        }
      } else if (fps > 58) {
        fast++;
        slow = 0;
        if (fast >= 6) {
          fast = 0;
          const next = Math.min(max, scale + step);
          if (next !== scale) {
            scale = next;
            return true;
          }
        }
      } else {
        slow = 0;
        fast = 0;
      }
      return false;
    },
  };
}

// Small readout for ?debug=1. The game pushes numbers here; nothing is drawn otherwise.
export function createDebug() {
  const on = new URLSearchParams(location.search).get('debug') === '1';
  let el = null;
  let acc = 0;
  if (on) {
    el = document.createElement('div');
    el.id = 'debugHud';
    el.style.cssText =
      'position:fixed;left:6px;bottom:6px;z-index:9999;pointer-events:none;' +
      'font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff;' +
      'background:rgba(0,0,0,.55);padding:4px 7px;border-radius:6px;direction:ltr;white-space:pre';
    document.body.appendChild(el);
  }
  return {
    get on() {
      return on;
    },
    update(dt, info) {
      if (!on) return;
      acc += dt;
      if (acc < 0.4) return;
      acc = 0;
      el.textContent =
        'fps ' + info.fps.toFixed(0) + '  dpr ' + info.dpr.toFixed(2) + '\n' +
        'tier ' + info.tier + '  calls ' + info.calls + '\n' +
        'tex ' + info.textures + '  geo ' + info.geometries;
    },
  };
}
