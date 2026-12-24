import { advanceFlight, advanceGap, flightScale, functions, gravity, initialFlight, initialMath, projectile, slopes } from "./calculations";

test.each(Object.keys(functions))("%s derivatives and secants across the slider ranges", fn => {
  let derivativeError = 0, convergenceError = 0, secantError = 0;
  for (let i = -170; i <= 170; i++) {
    for (const a of [.25, .95, 1, 1.25, 2]) {
      const x = i / 100;
      const { f, tangent } = slopes({ fn, a, x, h: 0 });
      const numerical = (f(x + .00001) - f(x - .00001)) / .00002;
      derivativeError = Math.max(derivativeError, Math.abs(numerical - tangent));
      const near = slopes({ fn, a, x, h: .001 });
      convergenceError = Math.max(convergenceError, Math.abs(near.secant - tangent));
    }
  }
  for (let j = 1; j <= 1200; j++) {
    const h = j / 1000, a = (5 + j % 36) / 20;
    const x = (j % 341 - 170) / 100;
    const expected = {
      Quadratic: x + h / 2,
      Cubic: (3 * x * x + 3 * x * h + h * h) / 4,
      Sinusoidal: 2 * Math.cos(x + h / 2) * Math.sin(h / 2) / h,
      Exponential: Math.exp(x / 2) * Math.expm1(h / 2) / h,
    };
    secantError = Math.max(secantError, Math.abs(slopes({ fn, x, a, h }).secant - a * expected[fn]));
  }
  expect(derivativeError).toBeLessThan(1e-8);
  expect(convergenceError).toBeLessThan(.003);
  expect(secantError).toBeLessThan(1e-10);
  const zero = slopes({ ...initialMath, fn, h: 0 });
  expect(zero.secant).toBeNull();
  expect(Number.isFinite(zero.tangent)).toBe(true);
});

test("gap animation approaches from the right and stops at zero", () => {
  const start = { ...initialMath, playing: true, startH: 1, elapsed: 0 };
  const mid = advanceGap(start, 1.5);
  expect(mid.h).toBe(.25);
  expect(advanceGap(mid, 1.5)).toMatchObject({ h: 0, playing: false });
});

test("gravity presets and analytic trajectories through launch, peak and landing", () => {
  expect(gravity).toEqual({ Earth: 9.81, Moon: 1.62, Mars: 3.71 });
  for (const g of [1, ...Object.values(gravity), 7.43, 20]) {
    for (const theta of [5, 30, 45, 60, 85]) {
      for (const speed of [5, 20, 50]) {
        const state = { theta, speed, g };
        const rad = theta * Math.PI / 180;
        const { range, peak, duration } = projectile(state);
        expect(range).toBeCloseTo(speed ** 2 * Math.sin(2 * rad) / g, 9);
        expect(peak).toBeCloseTo(speed ** 2 * Math.sin(rad) ** 2 / (2 * g), 9);
        expect(duration).toBeCloseTo(2 * speed * Math.sin(rad) / g, 9);
        expect(projectile({ ...state, theta: 90 - theta }).range).toBeCloseTo(range, 9);
        const top = projectile({ ...state, time: duration / 2 });
        expect(top.x).toBeCloseTo(range / 2, 9);
        expect(top.y).toBeCloseTo(peak, 9);
        expect(top.vy).toBeCloseTo(0, 9);
        const end = projectile({ ...state, time: duration });
        expect(end.x).toBeCloseTo(range, 9);
        expect(end.y).toBe(0);
        expect(end.vy).toBeCloseTo(-projectile(state).vy, 9);
        const { origin, scale, ground } = flightScale(286, 412, end);
        expect((286 - 2 * origin) / range).toBeCloseTo(scale, 9);
        expect(ground - peak * scale).toBeGreaterThanOrEqual(110.9999);
      }
    }
  }
});

test("quarter speed advances simulated time and stops at impact", () => {
  const state = { ...initialFlight, playing: true, slow: true };
  expect(advanceFlight(state, 1).time).toBe(.25);
  expect(advanceFlight(state, 20)).toMatchObject({ time: projectile(state).duration, playing: false });
});
