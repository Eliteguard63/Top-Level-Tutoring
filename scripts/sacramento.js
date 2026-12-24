// Map coordinates in the approved 1150-unit SVG frame. Each entry contains
// the place name, marker x/y, text x/y and the label's text-anchor.
const communities = require("../pages/sacramento-communities.json");
const { formats } = require("../src/company.json");
const names = communities.map(([name]) => name);

function marker([name, x, y, tx, ty, anchor]) {
  return `<g class="pin" tabindex="0" role="button" aria-pressed="false"
      aria-label="${name}" data-name="${name}" data-x="${x}">
    <line x1="${x}" y1="${y}" x2="${tx}" y2="${ty - 6}"/>
    <text x="${tx}" y="${ty}" text-anchor="${anchor}">${name}</text>
    <g transform="translate(${x} ${y})">
      <circle r="24" fill="transparent"/>
      <circle r="15" fill="currentColor" filter="url(#blur)" opacity=".55"/>
      <circle r="12" class="pulse" fill="currentColor" opacity=".35"/>
      <circle r="11" fill="#052239" stroke="currentColor" stroke-width="2" class="ring"/>
      <circle r="6" fill="currentColor"/>
    </g>
  </g>`;
}

function fields(read) {
  const scheduler = read("public/schedule-session.html");
  return {
    water: read("pages/sacramento-water.path").trim(),
    markers: communities.map(marker).join("\n"),
    towns: names.map(name => `<option>${name}</option>`).join("\n"),
    communityList: names.join(", "),
    action: scheduler.match(/<form[^>]*action="([^"]+)"/)[1],
    levels: scheduler.match(/<select id="level"[^>]*>([\s\S]+?)<\/select>/)[1],
    contact: scheduler.match(/<!-- contact fields -->([\s\S]+?)<!-- end contact fields -->/)[1],
    formats: formats.map(format => `<option>${format}</option>`).join(""),
  };
}

const credits = `<div class="credits">
  <a href="https://www.census.gov/cgi-bin/geo/shapefiles/index.php?layergroup=Water&amp;year=2024">U.S. Census Bureau · 2024 TIGER/Line water</a>
  <a href="https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_gaz_place_06.txt">2024 Gazetteer places</a>
  <a href="https://registry.opendata.aws/terrain-tiles/">Terrain · Mapzen / AWS</a>
  <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">U.S. terrain courtesy of the U.S. Geological Survey · Global relief by NOAA</a>
</div>`;

module.exports = { names, fields, credits };
