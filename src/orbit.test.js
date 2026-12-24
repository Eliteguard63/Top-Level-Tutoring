import { atTime, circularSpeed, escapeSpeed, grazingSpeed, orbitFor } from "../public/orbit";
import { projectile, gravity } from "./components/lab/calculations";

const GM = 398600.44, R = 6371, r0 = 12742;
const radius = p => Math.hypot(p.x, p.y);
const speed = p => Math.hypot(p.vx, p.vy);

test("thresholds distinguish grazing, circular and zero-energy escape from nearby ellipses", () => {
  expect(circularSpeed).toBeCloseTo(5.593067833066, 11);
  expect(escapeSpeed).toBeCloseTo(7.909792384795, 11);
  expect(grazingSpeed).toBeCloseTo(4.566720762595, 11);
  for (const [v, before, exact, after] of [
    [grazingSpeed, "Impact", "Impact", "Elliptical"],
    [circularSpeed, "Elliptical", "Circular", "Elliptical"],
    [escapeSpeed, "Elliptical", "Parabolic", "Hyperbolic"],
  ]) {
    expect([v - 1e-9, v, v + 1e-9].map(s => orbitFor(s).kind)).toEqual([before, exact, after]);
  }
  const grazing = orbitFor(grazingSpeed);
  expect(radius(atTime(grazing, grazing.duration))).toBeCloseTo(R, 7);
});

test("all 601 slider positions satisfy energy, angular momentum, apsides, contact and framing", () => {
  let maxEnergyError = 0, maxMomentumError = 0, maxTimeError = 0;
  for (let n = 300; n <= 900; n++) {
    const v = n / 100;
    const orbit = orbitFor(v);
    const energy = v ** 2 / 2 - GM / r0;
    const h = r0 * v;
    const eccentricity = Math.sqrt(Math.max(0, 1 + 2 * energy * h ** 2 / GM ** 2));
    const closest = h ** 2 / (GM * (1 + eccentricity));
    expect(orbit.kind).toBe(closest <= R ? "Impact" : energy < 0 ? "Elliptical" : "Hyperbolic");
    const end = atTime(orbit, orbit.duration);
    if (orbit.closed) {
      const a = -GM / (2 * energy);
      expect(orbit.duration).toBeCloseTo(2 * Math.PI * Math.sqrt(a ** 3 / GM), 3);
      expect(radius(atTime(orbit, orbit.duration / 2))).toBeCloseTo(2 * a - r0, 4);
      expect(end.x).toBeCloseTo(r0, 6);
      expect(end.y).toBeCloseTo(0, 6);
    } else if (orbit.escape) {
      expect(radius(end)).toBeGreaterThan(r0);
    } else {
      expect(radius(end)).toBeCloseTo(R, 7);
      expect(radius(atTime(orbit, orbit.duration - .001))).toBeGreaterThan(R);
    }
    let last = -1;
    for (const p of orbit.samples) {
      if (!(p.time > last && radius(p) >= R - 1e-7 &&
        Math.abs(p.x * orbit.scale / r0 + orbit.offset) <= 310 &&
        Math.abs(p.y * orbit.scale / r0) <= 180)) throw Error("Invalid trajectory at " + v);
      last = p.time;
    }
    for (let j = 0; j <= 32; j++) {
      const t = orbit.duration * j / 32;
      const p = atTime(orbit, t);
      maxEnergyError = Math.max(maxEnergyError, Math.abs(speed(p) ** 2 / 2 - GM / radius(p) - energy));
      maxMomentumError = Math.max(maxMomentumError, Math.abs(p.x * p.vy - p.y * p.vx - h));
      maxTimeError = Math.max(maxTimeError, Math.abs(p.time - t));
    }
  }
  expect(maxEnergyError).toBeLessThan(1e-9);
  expect(maxMomentumError).toBeLessThan(1e-6);
  expect(maxTimeError).toBeLessThan(1e-6);
});

test("circular motion has constant radius and speed, and escape follows the parabolic time law", () => {
  const circle = orbitFor(circularSpeed), parabola = orbitFor(escapeSpeed);
  for (let i = 0; i <= 100; i++) {
    const p = atTime(circle, circle.duration * i / 100);
    expect(radius(p)).toBeCloseTo(r0, 7);
    expect(speed(p)).toBeCloseTo(circularSpeed, 9);
    const t = parabola.duration * i / 100;
    const q = atTime(parabola, t);
    const d = Math.tan(Math.atan2(q.y, q.x) / 2);
    expect(t).toBeCloseTo(Math.sqrt(2 * r0 ** 3 / GM) * (d + d ** 3 / 3), 7);
    expect(speed(q)).toBeCloseTo(Math.sqrt(2 * GM / radius(q)), 9);
  }
});

test.each([3.8, 4.57, 6.12, 7.9, escapeSpeed, 7.91, 9])("time propagation agrees with Newtonian acceleration at %s km/s", v => {
  const orbit = orbitFor(v);
  for (const fraction of [.05, .3, .5, .8, .99]) {
    const t = fraction * orbit.duration;
    const center = atTime(orbit, t);
    const a = atTime(orbit, t - .1), b = atTime(orbit, t + .1);
    for (const coord of ["x", "y"]) {
      expect((b[coord] - a[coord]) / .2).toBeCloseTo(center["v" + coord], 5);
      expect((b["v" + coord] - a["v" + coord]) / .2)
        .toBeCloseTo(-GM * center[coord] / radius(center) ** 3, 8);
    }
  }
});

test.each([...Object.values(gravity), 12.34])("projectile vectors conserve mechanical energy at g=%s", g => {
  const initial = { theta: 38, speed: 22, g };
  const { duration, peak, range } = projectile(initial);
  for (const fraction of [0, .25, .5, .75, 1]) {
    const { x, y, vx, vy } = projectile({ ...initial, time: duration * fraction });
    expect(x).toBeCloseTo(range * fraction, 9);
    expect(y).toBeCloseTo(4 * peak * fraction * (1 - fraction), 9);
    expect(vx ** 2 + vy ** 2 + 2 * g * y).toBeCloseTo(initial.speed ** 2, 9);
  }
});
