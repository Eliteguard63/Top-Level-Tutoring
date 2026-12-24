import { act } from "react";
import { createRoot } from "react-dom/client";
import { models } from "./molecules";
import MoleculeViewer from "./MoleculeViewer";

test("each hydrogen has one bond and each carbon has four", () => {
  for (const model of models) {
    const degrees = model.atoms.map(() => 0);
    for (const [a, b] of model.bonds) {
      degrees[a]++;
      degrees[b]++;
    }
    expect(degrees).toEqual(model.atoms.map(([e]) => ({ C: 4, O: 2, H: 1 })[e]));
  }
});

test("methane and water bond angles agree with their captions", () => {
  for (const [model, expected] of [[models[0], 109.5], [models[1], 104.5]]) {
    const [origin, a, b] = model.atoms.map(atom => atom.slice(1));
    const u = a.map((x,i) => x - origin[i]);
    const v = b.map((x,i) => x - origin[i]);
    const dot = u.reduce((sum, x, i) => sum + x * v[i], 0);
    const angle = Math.acos(dot / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI;
    expect(angle).toBeCloseTo(expected, 1);
  }
});

test("reduced motion starts paused and keyboard rotation pauses playback", () => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  const removeEventListener = jest.fn();
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener });
  const host = document.createElement("div");
  const root = createRoot(host);
  act(() => root.render(<MoleculeViewer />));
  const pause = host.querySelector("#pause");
  expect(pause.textContent).toBe("Play");
  act(() => host.querySelectorAll("button")[1].click());
  expect(host.querySelector("figcaption").textContent).toContain("H₂O");
  act(() => pause.click());
  expect(pause.textContent).toBe("Pause");
  act(() => host.querySelector("canvas").dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true })
  ));
  expect(pause.textContent).toBe("Play");
  act(() => root.unmount());
  expect(removeEventListener).toHaveBeenCalled();
});
