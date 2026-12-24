(() => {
  const byId = id => document.getElementById(id);
  const cuts = [...byId("cuts").children];
  let pieces = 4;
  let highlighted = 1;

  function draw() {
    const angle = 2 * Math.PI / pieces;
    const edge = `M0 0V-118A118 118 0 0 1 ${118 * Math.sin(angle)} ${-118 * Math.cos(angle)}Z`;
    // Keep the same eight clusters of chips, regardless of the cut.
    const chips = Array.from({ length: 8 / pieces }, (_, i) => `
      <g transform="rotate(${45 * i + 22.5})">
        <circle cy="-55" r="8" fill="#673924"/>
        <circle cx="14" cy="-90" r="9" fill="#512f20"/>
        <circle cx="-16" cy="-97" r="5" fill="#93502c"/>
      </g>`).join("");
    byId("slices").innerHTML = Array.from({ length: pieces }, (_, i) => `
      <g transform="rotate(${i * 360 / pieces})" opacity="${i < highlighted ? 1 : .24}">
        <path fill="url(#bake)" stroke="#102846" stroke-width="3" d="${edge}"/>${chips}
      </g>`).join("");
    byId("desc").textContent = byId("count").textContent = `${highlighted} of ${pieces} pieces highlighted`;
    const fraction = `${highlighted} / ${pieces}`;
    byId("hint").textContent = fraction + (highlighted * 2 === pieces
      ? " = ½. Exactly half! Try another cut."
      : highlighted * 2 < pieces ? " is less than half. Add a piece." : " is more than half. Remove a piece.");
    byId("less").disabled = highlighted === 0;
    byId("more").disabled = highlighted === pieces;
    for (const button of cuts) button.setAttribute("aria-pressed", Number(button.value) === pieces);
  }

  for (const button of cuts) button.onclick = () => {
    pieces = Number(button.value);
    highlighted = 1;
    draw();
  };
  byId("less").onclick = () => { highlighted--; draw(); };
  byId("more").onclick = () => { highlighted++; draw(); };
  draw();
})();
