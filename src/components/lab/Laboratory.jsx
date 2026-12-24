import { useState } from "react";
import { bases, sequence, elements, pairAt, inspectAtom } from "./models";
import { molecules } from "./molecules";
import { drawHelix, drawMolecule } from "./render";
import Viewer from "./Viewer";
import "./lab.css";

function Legend({ entries }) {
  return <div className="legend">{entries.map(([name, color]) =>
    <span key={name}><i style={{ background: color }} />{name}</span>)}</div>;
}

function Base({ letter }) {
  const [name, color] = bases[letter];
  return <div className="base"><span style={{ background: color }}>{letter}</span>{name}</div>;
}

function Biology() {
  const [index, setIndex] = useState(7);
  const [opened, setOpened] = useState(0);
  const { first, second, bonds, closedBonds } = pairAt(index, opened);
  const length = sequence.length;
  return <>
    <div className="lab">
      <Viewer label="B-DNA" draw={drawHelix} model={{ index, opened }} onSelect={setIndex}
        onReset={() => { setIndex(7); setOpened(0); }} />
      <div className="panel">
        <small>01 &nbsp; / &nbsp; DNA structure</small>
        <h3>Inside the double helix</h3>
        <div aria-live="polite" aria-atomic="true">
          <div className="row divider"><b>Pair {index + 1} / {length}</b>
            <span>{bonds ? bonds + " H-bonds" : "Separated"}</span></div>
          <div className="pair">
            <Base letter={first} />
            <div className="lines">{Array.from({ length: bonds }, (_, i) => <i key={i} />)}</div>
            <Base letter={second} />
          </div>
        </div>
        <div className="row"><label htmlFor="zip">Unzip strands</label><b>{opened} / {length} open</b></div>
        <input id="zip" type="range" min="0" max={length} value={opened}
          aria-valuetext={opened + " of " + length + " pairs open"}
          onChange={e => setOpened(e.target.valueAsNumber)} />
        <div className="row desc"><span>5′ → 3′ &nbsp; First strand</span><span>Select a pair</span></div>
        <div className="seq">{[...sequence].map((letter, i) =>
          <button key={i} style={{ color: bases[letter][1] }} aria-pressed={i === index}
            aria-label={`Pair ${i + 1}, ${bases[letter][0]}`} onClick={() => setIndex(i)}>{letter}</button>
        )}</div>
        <p className="prompt">{!bonds
          ? `This pair has separated. The backbones stay intact. Close the strands to restore the ${closedBonds} hydrogen bonds.`
          : bonds === 2
            ? "A pairs with T through two hydrogen bonds. Select a G or C to see how the bonding changes."
            : "G pairs with C through three hydrogen bonds. Select an A or T to compare."}</p>
      </div>
    </div>
    <Legend entries={Object.values(bases)} />
    <details><summary>How to read these models</summary>
      <p>The right-handed B-DNA schematic has 21 illustrative base pairs, about 10.5 pairs per turn and a rise of 0.34 nm per pair. The first strand runs 5′ to 3′ and its partner runs 3′ to 5′. The colored rails simplify the sugar–phosphate backbones. Unzipping illustrates loss of pairing. Enzyme motion is omitted. Each white link represents the hydrogen bonds counted in the inspector.</p>
    </details>
  </>;
}

function Chemistry({ standalone }) {
  const [name, setName] = useState("Water");
  const [space, setSpace] = useState(false);
  const [selected, setSelected] = useState(molecules.Water.initialAtom);
  const molecule = molecules[name];
  const { atoms, formula, fact } = molecule;
  const legend = Object.entries(elements).filter(([symbol]) => atoms.some(([e]) => e === symbol));
  const label = formula.replace(/\d/g, digit => "₀₁₂₃₄₅₆₇₈₉"[digit]);
  function choose(e) {
    setName(e.target.value);
    setSelected(molecules[e.target.value].initialAtom);
  }
  return <>
    <div className="lab">
      <Viewer label={label} draw={drawMolecule} model={{ molecule, space, selected }} onSelect={setSelected}
        onReset={() => { setSelected(molecule.initialAtom); setSpace(false); }} />
      <div className="panel">
        <small>02 &nbsp; / &nbsp; Molecular geometry</small>
        <h3>{name === "CO₂" ? "Carbon dioxide" : name}</h3>
        <label htmlFor="choose">Choose a molecule</label>
        <select id="choose" value={name} onChange={choose}>
          {Object.keys(molecules).map(n => <option key={n}>{n}</option>)}
        </select>
        <div className="tog">
          <button aria-pressed={!space} onClick={() => setSpace(false)}>Ball &amp; stick</button>
          <button aria-pressed={space} onClick={() => setSpace(true)}>Space filling</button>
        </div>
        <Legend entries={legend.map(([, item]) => item)} />
        <div className="divider row"><label htmlFor="atom">Inspect an atom</label>
          <b>{elements[atoms[selected][0]][0]}</b></div>
        <select id="atom" value={selected} onChange={e => setSelected(Number(e.target.value))}>
          {atoms.map(([e], i) => <option key={i} value={i}>{e}{i + 1} · {elements[e][0]}</option>)}
        </select>
        <div className="desc" role="status">{inspectAtom(molecule, selected)}</div>
        <p className="prompt">{fact}</p>
      </div>
    </div>
    <details><summary>{standalone ? "About the models" : "How to read these models"}</summary>
      {standalone && <p>The benzene glow illustrates delocalized π density above and below the ring. It is a schematic illustration, not a quantitative orbital calculation.</p>}
      <p>Each molecule shows one RDKit MMFF model. Angles use the coordinates of the three labeled atoms. They can differ from measurements. For example, water measures about 104.5° experimentally and 104.0° in this model. Use CO₂ to study its linear shape only. Its modeled bonds are too long.</p>
      <p>Space-filling spheres approximate van der Waals radii. Shading and colors are illustrative. A dashed line alongside a solid bond marks aromatic bonding.</p>
    </details>
  </>;
}

export default function Laboratory({ subject, standalone }) {
  return <div className="stem-lab">
    {subject === "Biology" ? <Biology /> : <Chemistry standalone={standalone} />}
  </div>;
}
