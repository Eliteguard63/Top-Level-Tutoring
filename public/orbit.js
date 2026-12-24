// Tangential launch from twice Earth's radius. Public positions and velocities
// are in km and km/s. Time is in simulated seconds.
export const mu = 398600.44;
export const earthRadius = 6371;
export const launchRadius = 2 * earthRadius;
export const circularSpeed = Math.sqrt(mu / launchRadius);
export const escapeSpeed = Math.sqrt(2 * mu / launchRadius);
export const grazingSpeed = Math.sqrt(2 * mu * earthRadius / (launchRadius * (launchRadius + earthRadius)));
const timeUnit = launchRadius / circularSpeed;

// Universal anomaly u measured from launch. An ellipse uses E = u√alpha,
// a hyperbola uses H = u√(-alpha). Their parabolic limit is Barker's equation.
// Using the half angle and the series at zero avoids subtracting nearly equal values.
function state(orbit, u, out) {
  const { alpha, e, ratio } = orbit;
  const k = Math.sqrt(Math.abs(alpha));
  const angle = k * u;
  let s, c, integral;
  if (angle < .01) {
    const z = alpha * u * u;
    s = u * (1 - z / 6 + z * z / 120 - z ** 3 / 5040);
    c = u * u * (.5 - z / 24 + z * z / 720 - z ** 3 / 40320);
    integral = u ** 3 * (1 / 6 - z / 120 + z * z / 5040 - z ** 3 / 362880);
  } else {
    s = (alpha > 0 ? Math.sin(angle) : Math.sinh(angle)) / k;
    const half = (alpha > 0 ? Math.sin(angle / 2) : Math.sinh(angle / 2)) / k;
    c = 2 * half * half;
    integral = (u - s) / alpha;
  }
  const radius = 1 + e * c;
  out.x = launchRadius * (1 - c);
  out.y = launchRadius * ratio * s;
  out.vx = -circularSpeed * s / radius;
  out.vy = orbit.speed * (1 - alpha * c) / radius;
  out.time = timeUnit * (u + e * integral);
  out.dt = timeUnit * radius;
  return out;
}

export function orbitFor(speed) {
  const ratio = speed / circularSpeed;
  // e is signed because a sub-circular launch starts at apoapsis.
  const alpha = (escapeSpeed - speed) * (escapeSpeed + speed) / circularSpeed ** 2;
  const e = speed === circularSpeed ? 0 : 1 - alpha;
  const kind = speed <= grazingSpeed ? "Impact" : speed === circularSpeed ? "Circular"
    : speed < escapeSpeed ? "Elliptical" : speed === escapeSpeed ? "Parabolic" : "Hyperbolic";
  const escape = speed >= escapeSpeed;
  const closed = !escape && kind !== "Impact";
  let scale = 169, offset = 0, limit;
  if (escape) {
    scale = 106;
    offset = 165;
    // End the visible segment with space for the entire satellite icon.
    const y = 176 / (scale * ratio);
    const k = Math.sqrt(-alpha);
    limit = k ? Math.asinh(k * y) / k : y;
  } else if (!closed) {
    // First inward crossing of r = R, including the grazing case.
    limit = 2 * Math.asin(Math.sqrt(Math.min(1, -alpha / (4 * e)))) / Math.sqrt(alpha);
  } else {
    limit = 2 * Math.PI / Math.sqrt(alpha);
    if (e > 0) {
      // Fit BOTH semiaxes. Do not truncate a long ellipse at the viewport.
      scale = Math.min(171 * Math.sqrt(alpha) / ratio, 258 * alpha);
      offset = scale * e / alpha;
    }
  }
  const orbit = { speed, kind, closed, escape, ratio, alpha, e, limit, scale, offset };
  const count = closed ? 512 : 160;
  const samples = Array.from({ length: count + 1 }, (_, i) => state(orbit, limit * i / count, {}));
  const duration = samples[count].time;
  // Each path has a constant time multiplier. Limit near-Earth screen speed
  // when shortening very long periods so the satellite doesn't skip periapsis.
  const rate = closed ? Math.min(600 * launchRadius / (scale * speed),
    Math.max(timeUnit * .87, duration / 18)) : timeUnit * .87;
  return { ...orbit, samples, duration, rate };
}

export function atTime(orbit, time, out = {}) {
  const { samples, duration, limit } = orbit;
  const t = Math.max(0, Math.min(time, duration));
  let lo = 0, hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].time <= t) lo = mid;
    else hi = mid;
  }
  const fraction = (t - samples[lo].time) / (samples[hi].time - samples[lo].time);
  let u = limit * (lo + fraction) / (samples.length - 1);
  // Monotone Kepler time with dt/du proportional to the current radius.
  for (let i = 0; i < 8; i++) {
    state(orbit, u, out);
    if (Math.abs(out.time - t) < 1e-9) break;
    u -= (out.time - t) / out.dt;
  }
  out.index = lo;
  return out;
}
