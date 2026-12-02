const dayLength = 86_400_000;
const numberFormat = new Intl.NumberFormat("en-US");

export function renderDownloadChart(releasePages) {
  const byDate = new Map();
  for (const releases of releasePages) {
    if (!Array.isArray(releases)) throw new Error("Invalid GitHub release list");
    for (const release of releases) {
      if (release.draft) continue;
      for (const asset of release.assets) {
        if (!asset.name.toLowerCase().endsWith(".apk")) continue;
        const downloads = asset.download_count;
        const day = Date.parse(release.published_at?.slice(0, 10));
        if (!Number.isFinite(day) || !Number.isSafeInteger(downloads) || downloads < 0) {
          throw new Error("Invalid GitHub APK release data");
        }
        byDate.set(day, (byDate.get(day) ?? 0) + downloads);
      }
    }
  }

  let total = 0;
  const points = [...byDate].sort(([left], [right]) => left - right)
    .map(([day, downloads]) => [day, total += downloads]);
  const left = 72;
  const right = 642;
  const top = 96;
  const bottom = 254;
  const targetStep = Math.max(total / 4, 1);
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((value) => value >= targetStep);
  const ceiling = Math.max(step, Math.ceil(total / step) * step);
  const y = (value) => bottom - (bottom - top) * value / ceiling;
  const fixed = (value) => value.toFixed(1);
  const graph = [];

  for (let value = 0; value <= ceiling; value += step) {
    graph.push(`<path class="grid" d="M${left} ${fixed(y(value))}H${right}"/><text class="axis" x="${left - 10}" y="${fixed(y(value) + 5)}" text-anchor="end">${numberFormat.format(value)}</text>`);
  }

  if (points.length) {
    const first = points[0][0];
    const last = points.at(-1)[0];
    const span = (last - first) / dayLength;
    const x = (day) => span ? left + (right - left) * (day - first) / (last - first) : (left + right) / 2;
    const dateFormat = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      ...(new Date(first).getUTCFullYear() === new Date(last).getUTCFullYear() ? { day: "numeric" } : { year: "2-digit" }),
    });
    const ticks = new Set(Array.from({ length: 5 }, (_, index) => first + Math.round(span * index / 4) * dayLength));
    for (const day of ticks) {
      graph.push(`<path class="grid" d="M${fixed(x(day))} ${top}V${bottom}"/><text class="axis" x="${fixed(x(day))}" y="279" text-anchor="middle">${dateFormat.format(day)}</text>`);
    }

    const line = "M" + points.map(([day, count]) => `${fixed(x(day))} ${fixed(y(count))}`).join("L");
    graph.push(
      `<path d="${line}V${bottom}H${fixed(x(first))}Z" fill="url(#area)"/>`,
      `<path d="${line}" fill="none" stroke="#51e0ba" stroke-width="7" opacity=".13"/>`,
      `<path d="${line}" fill="none" stroke="#51e0ba" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/>`,
      `<circle cx="${fixed(x(last))}" cy="${fixed(y(total))}" r="4.5" fill="#a3f5df" stroke="#1b2a27" stroke-width="1.5"/>`,
    );
  } else {
    graph.push('<text class="axis" x="340" y="175" text-anchor="middle">No published APK releases</text>');
  }

  const formattedTotal = numberFormat.format(total);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="326" viewBox="0 0 680 326" role="img" aria-labelledby="title description" data-total="${total}">
  <title id="title">Total APK downloads by release date</title>
  <desc id="description">${formattedTotal} Android and Android TV APK downloads. Cumulative totals are grouped by release publication date.</desc>
  <defs>
    <linearGradient id="area" x2="0" y2="1">
      <stop offset="0" stop-color="#51e0ba" stop-opacity=".54"/>
      <stop offset="1" stop-color="#51e0ba" stop-opacity=".025"/>
    </linearGradient>
    <style>
      text { font-family: system-ui, sans-serif; }
      .axis { fill: #c3cecb; font-size: 15px; }
      .grid { stroke: #38504b; opacity: .64; }
    </style>
  </defs>
  <rect x=".5" y=".5" width="679" height="325" rx="17" fill="#192623" stroke="#36554c"/>
  <text x="24" y="34" fill="#f2f5f4" font-size="23" font-weight="700">Total APK downloads</text>
  <text x="24" y="60" fill="#c3cecb" font-size="15">Android &amp; Android TV · GitHub Releases</text>
  <text x="650" y="44" fill="#51e0ba" font-size="31" font-weight="750" text-anchor="end">${formattedTotal}</text>
  ${graph.join("\n  ")}
  <text class="axis" x="357" y="306" text-anchor="middle">Release date</text>
</svg>
`;
  return { total, svg };
}
