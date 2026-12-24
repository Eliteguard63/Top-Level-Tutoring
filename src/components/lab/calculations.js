export const functions = {
  Quadratic: { f: x => x * x / 2, d: x => x, equation: "x² / 2", derivative: "x", span: 5.8, origin: .83 },
  Cubic: { f: x => x ** 3 / 4, d: x => .75 * x * x, equation: "x³ / 4", derivative: "3x² / 4", span: 13.5, origin: .5 },
  Sinusoidal: { f: Math.sin, d: Math.cos, equation: "sin(x)", derivative: "cos(x)", span: 3.6, origin: .5 },
  Exponential: { f: x => Math.exp(x / 2), d: x => Math.exp(x / 2) / 2, equation: "exp(x/2)", derivative: "exp(x/2) / 2", span: 5.2, origin: .88 },
};

export const gravity = { Earth: 9.81, Moon: 1.62, Mars: 3.71 };
export const initialMath = { fn: "Quadratic", x: .75, h: 1, a: 1, sec: true, playing: false };
export const initialFlight = {
  world: "Earth", theta: 45, speed: 20, g: gravity.Earth,
  time: 0, slow: false, vectors: true, playing: false,
};

export function fmt(value, digits = 2) {
  // Suppress negative zero after rounding.
  return Number(value.toFixed(digits)).toFixed(digits).replace("-", "−");
}

export function slopes({ fn, x, a, h }) {
  const base = functions[fn];
  const f = t => a * base.f(t);
  const prefix = a === 1 ? "" : a + " × ";
  return {
    f, q: x + h, tangent: a * base.d(x),
    secant: h === 0 ? null : (f(x + h) - f(x)) / h,
    equation: "f(x) = " + prefix + base.equation,
    derivative: "f′(x) = " + prefix + base.derivative,
  };
}

export function projectile({ theta, speed, g, time = 0 }) {
  const angle = theta * Math.PI / 180;
  const vx = speed * Math.cos(angle);
  const initialY = speed * Math.sin(angle);
  const duration = 2 * initialY / g;
  const range = duration * vx;
  const peak = initialY * initialY / (2 * g);
  const t = Math.max(0, Math.min(time, duration));
  return {
    duration, range, peak, t, vx, vy: initialY - g * t,
    x: vx * t, y: t === duration ? 0 : t * (initialY - g * t / 2),
  };
}

export function flightScale(width, height, { range, peak }) {
  const ground = height - 163;
  const scale = Math.min((width - 95) / range, (ground - 111) / peak);
  return { ground, scale, origin: (width - range * scale) / 2 };
}

export function advanceFlight(state, dt) {
  const { duration } = projectile(state);
  const time = Math.min(duration, state.time + dt * (state.slow ? .25 : 1));
  return { ...state, time, playing: time < duration };
}

export function advanceGap(state, dt) {
  const elapsed = state.elapsed + dt;
  const gap = state.startH * Math.max(0, 1 - elapsed / 3) ** 2;
  const h = Math.round(gap * 1000) / 1000;
  return { ...state, elapsed, h, playing: h > 0 };
}
