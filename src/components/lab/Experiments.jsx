import { useRef, useState } from "react";
import { advanceFlight, advanceGap, fmt, functions, gravity, initialFlight, initialMath, projectile, slopes } from "./calculations";
import { drawFlight, drawGraph } from "./plots";
import usePlot from "./usePlot";
import "./lab.css";
import "./experiments.css";

function Slider({ id, title, readout, value, min, max, step = 1, onChange }) {
  return <>
    <div className="row"><label htmlFor={id}>{title}</label><output htmlFor={id} aria-live="off">{readout}</output></div>
    <input type="range" {...{ id, value, min, max, step }} aria-valuetext={readout}
      onChange={e => onChange(e.target.valueAsNumber)} />
  </>;
}

function Experiment({ children, status, hint, controls, reset, legend, notes, panel }) {
  return <div className="stem-lab experiment">
    <div className="lab">
      <figure>
        {children}
        <figcaption className="top row"><b>{status}</b><span>{hint}</span></figcaption>
        <div className="controls">
          {controls}
          <button className="reset" aria-label="Reset this experiment" onClick={reset}>↺<span> Reset</span></button>
        </div>
      </figure>
      <div className="panel">{panel}</div>
    </div>
    <div className="legend">{legend.map(name =>
      <span key={name}><i className={name.toLowerCase()} />{name}</span>)}</div>
    <details><summary>How the models work</summary><p>{notes}</p></details>
  </div>;
}

function arrows(e, move) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  move(e.key === "ArrowRight" ? 1 : -1);
}

function Calculus() {
  const [state, setState] = useState(initialMath);
  const { fn, x, h, a, sec, playing } = state;
  const values = slopes(state);
  const { tangent, secant, equation, derivative, f } = values;
  const canvas = usePlot(drawGraph, state, values, advanceGap, setState);
  const pointer = useRef(null);
  const change = patch => setState(s => ({ ...s, ...patch, playing: false }));
  const setX = value => change({ x: Math.max(-1.7, Math.min(1.7, Math.round(value * 100) / 100)) });
  function approach() {
    if (playing) return change({});
    const startH = h || 1;
    setState({ ...state, playing: true, h: startH, startH, elapsed: 0, sec: true });
  }
  function move(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    setX((e.clientX - rect.left - rect.width / 2) * 6.4 / (rect.width - 40));
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (e.pointerType !== "touch") move(e);
  }
  function drag(e) {
    const p = pointer.current;
    if (p?.id !== e.pointerId) return;
    if (e.pointerType === "touch" && Math.abs(e.clientX - p.x) <= Math.abs(e.clientY - p.y)) return;
    move(e);
  }
  function release(e) {
    if (pointer.current?.id !== e.pointerId) return;
    pointer.current = null;
    if (e.type === "pointerup") move(e);
  }
  const prompt = !sec ? "Move P left and right. The tangent line shows how fast the function changes at P."
    : h ? "The gold line joins P and Q. Shrink h to see its slope approach the tangent slope at P."
    : `P and Q coincide. The secant would divide by zero, but its limiting slope is ${fmt(tangent, 3)}.`;

  return <Experiment status="Live slope" hint="Drag along the curve" reset={() => setState(initialMath)}
    legend={sec ? ["Function", "Tangent", "Secant"] : ["Function", "Tangent"]}
    notes="P = (x, f(x)) and Q = (x + h, f(x + h)). The secant slope is [f(x + h) − f(x)] / h. Its limit as h approaches zero gives f′(x) for these functions. The animation approaches from the right. Sine uses radians. Vertical grid spacing adapts to the function and scale. Values are rounded for display."
    controls={<>
      <button className="primary" onClick={approach}>{playing ? "Ⅱ Pause" : h ? "Animate h → 0" : "↻ Replay"}</button>
      <button aria-pressed={sec} onClick={() => change({ sec: !sec })}>Secant</button>
    </>}
    panel={<>
      <small>01 &nbsp; / &nbsp; Calculus</small>
      <h3>What’s the slope here?</h3>
      <label htmlFor="fn" className="desc">Choose a function</label>
      <select id="fn" value={fn} onChange={e => change({ fn: e.target.value })}>
        {Object.keys(functions).map(name => <option key={name}>{name}</option>)}
      </select>
      <div className="eq"><div>{equation}</div><b>{derivative}</b></div>
      <div className="stats">
        <div>Tangent slope<b>{fmt(tangent, 3)}</b></div>
        <div>Secant slope<b className="gold">{secant === null ? "Undefined" : sec ? fmt(secant, 3) : "Hidden"}</b></div>
      </div>
      <Slider id="x" title="Point P · x" readout={fmt(x)} min={-1.7} max={1.7} step={.01} value={x} onChange={setX} />
      <Slider id="h" title="Horizontal gap · h" readout={fmt(h, 3)} min={0} max={1.2} step={.001} value={h}
        onChange={h => change({ h, sec: true })} />
      <Slider id="a" title="Vertical scale · a" readout={fmt(a)} min={.25} max={2} step={.05} value={a}
        onChange={a => change({ a })} />
      <p className="prompt">{prompt}</p>
    </>}>
    <canvas ref={canvas} tabIndex={0} aria-label={`Function graph. P = (${fmt(x)}, ${fmt(f(x))}). Drag or use left and right arrows to move P.`}
      onPointerDown={start} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onKeyDown={e => arrows(e, n => setX(x + n * .05))} />
  </Experiment>;
}

function Physics() {
  const [state, setState] = useState(initialFlight);
  const { world, theta, speed, g, slow, vectors, playing } = state;
  const flight = projectile(state);
  const { duration, t, range, peak, x, y, vx, vy } = flight;
  const canvas = usePlot(drawFlight, state, flight, advanceFlight, setState);
  const landed = t >= duration;
  const custom = g !== gravity[world];
  const update = patch => setState(s => ({ ...s, ...patch }));
  const configure = patch => update({ time: 0, playing: false, ...patch });
  const seek = time => configure({ time: Math.max(0, Math.min(duration, time)) });
  const action = playing ? "Ⅱ Pause" : landed ? "↻ Replay" : t ? "▶ Resume" : "Launch";
  const hint = landed ? "Landed" : playing ? "In flight" : t ? "Paused" : "Ready to launch";
  const clock = `Time  ${fmt(t)} / ${fmt(duration)} s`;

  return <Experiment status={custom ? "Custom gravity" : world} hint={hint} reset={() => setState(initialFlight)}
    legend={vectors ? ["Flight path", "Velocity", "Acceleration"] : ["Flight path"]}
    notes="The projectile starts and lands at the same height. Gravity is constant and air resistance is ignored. With horizontal and vertical launch speeds u and w, x = ut and y = wt − gt²/2. The view fits each flight using equal distance scales. Compare the numbers when switching planets. The arrows show direction. Velocity length is relative to launch speed and gravity uses a separate illustrative scale."
    controls={<>
      <button className="primary" onClick={() => update({ time: landed ? 0 : t, playing: !playing })}>{action}</button>
      <button aria-pressed={slow} onClick={() => update({ slow: !slow })}>¼ speed</button>
      <button aria-pressed={vectors} onClick={() => update({ vectors: !vectors })}>Vectors</button>
    </>}
    panel={<>
      <small>02 &nbsp; / &nbsp; Projectile motion</small>
      <h3>How far will it fly?</h3>
      <div className="tog">{Object.entries(gravity).map(([name, value]) =>
        <button key={name} aria-pressed={!custom && name === world} onClick={() => configure({ world: name, g: value })}>{name}</button>)}</div>
      <div className="stats flight-stats">
        <div>Range<b>{fmt(range, 1)} m</b></div>
        <div>Peak height<b>{fmt(peak, 1)} m</b></div>
        <div>Flight time<b>{fmt(duration)} s</b></div>
      </div>
      <Slider id="theta" title="Launch angle" readout={theta + "°"} min={5} max={85} value={theta} onChange={theta => configure({ theta })} />
      <Slider id="speed" title="Initial speed" readout={speed + " m/s"} min={5} max={50} value={speed} onChange={speed => configure({ speed })} />
      <Slider id="gravity" title="Gravity" readout={fmt(g) + " m/s²"} min={1} max={20} step={.01} value={g} onChange={g => configure({ g })} />
      <div className="eq">
        <div>x = {fmt(x, 1)} m &nbsp; y = {fmt(y, 1)} m</div>
        <b>v = ({fmt(vx, 1)}, {fmt(vy, 1)}) m/s</b>
      </div>
      <p className="prompt">{Math.abs(vy) < .01
        ? "At the peak, vertical speed is zero. Gravity still accelerates the projectile downward."
        : "Try 30° and 60° at the same speed. Both shots land at the same distance. Which stays in the air longer?"}</p>
    </>}>
    <canvas ref={canvas} className="flight" tabIndex={0} aria-label="Projectile path. Use the time slider or arrow keys to inspect flight."
      onKeyDown={e => arrows(e, n => seek(t + n * duration / 100))} />
    <div className="timeline"><label htmlFor="flight">{clock}</label>
      <input id="flight" type="range" min="0" max="1000" value={Math.round(t / duration * 1000)}
        aria-valuetext={clock} onChange={e => seek(duration * (e.target.valueAsNumber / 1000))} />
    </div>
  </Experiment>;
}

export default function Experiments({ subject }) {
  return subject === "Math" ? <Calculus /> : <Physics />;
}
