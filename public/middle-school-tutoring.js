(() => {
  const byId = id => document.getElementById(id);
  const slider = byId("x");
  const equations = [[2, 3, 11], [3, 2, 20], [2, 5, 21]];
  const presets = [...byId("presets").children];
  let selected = 0;

  function pan(cx, y, items, color, total) {
    const blocks = items.map((item, i) => `
      <g transform="translate(${(i - (items.length - 1) / 2) * 32} 67)">
        <rect x="-15" y="-18" width="30" height="36" rx="6" fill="${item === "x" ? color : "#ffcc77"}"/>
        <text y="6" fill="#061326" font-size="18" font-weight="bold">${item}</text>
      </g>`).join("");
    return `<g transform="translate(${cx} ${y})">
      <path d="M-72 88L0 0 72 88" fill="none" stroke="#90bad3" stroke-width="2"/>
      <rect x="-76" y="86" width="152" height="8" rx="4" fill="${color}"/>
      ${blocks}<text y="117" fill="${color}" font-size="18">${total}</text>
    </g>`;
  }

  function draw() {
    const [a, b, target] = equations[selected];
    const x = slider.valueAsNumber;
    const left = a * x + b;
    const diff = left - target;
    const offset = 38 * Math.tanh(diff / 6);
    byId("value").textContent = x;
    byId("plot").innerHTML = `
      <path d="M181 213L210 72 239 213Z" fill="#325777"/>
      <path d="M158 215H262" stroke="#92aec5" stroke-width="7" stroke-linecap="round"/>
      <path d="M94 ${72 + offset}L326 ${72 - offset}" stroke="#eff7ff" stroke-width="7" stroke-linecap="round"/>
      <circle cx="210" cy="72" r="10" fill="#ffcc77"/>
      ${pan(94, 72 + offset, [...Array(a).fill("x"), b], "#57f3dc", left)}
      ${pan(326, 72 - offset, [target], "#ffcc77", target)}`;
    byId("formula").textContent = `${a}x + ${b} = ${target}`;
    byId("hint").textContent = diff === 0
      ? `Balanced! ${a} × ${x} + ${b} = ${target}. Try another equation.`
      : diff < 0 ? `${left} < ${target} · Increase x to lift the right side.`
        : `${left} > ${target} · Decrease x to lift the left side.`;
    byId("desc").textContent = `Left side weighs ${left}, right side weighs ${target}. ` +
      (diff === 0 ? "Balanced." : diff < 0 ? "Right side lower." : "Left side lower.");
    presets.forEach((button, i) => button.setAttribute("aria-pressed", selected === i));
  }
  slider.oninput = draw;
  presets.forEach((button, i) => {
    button.onclick = () => { selected = i; slider.value = 2; draw(); };
  });
  draw();
})();
