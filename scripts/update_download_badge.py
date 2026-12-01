"""Render the cumulative chart for published APK assets from GitHub releases."""

from collections import defaultdict
from datetime import date, timedelta
from itertools import accumulate
import json
from math import ceil, floor, log10
from pathlib import Path
import sys


def downloads_by_release_date(pages):
    days = defaultdict(int)
    for releases in pages:
        for release in releases:
            if release["draft"]:
                continue
            for asset in release["assets"]:
                if not asset["name"].lower().endswith(".apk"):
                    continue
                downloads = asset["download_count"]
                if type(downloads) is not int or downloads < 0:
                    raise ValueError("Invalid GitHub download count")
                published = date.fromisoformat(release["published_at"][:10])
                days[published] += downloads
    return sorted(days.items())


def render_chart(days):
    left, right = 72, 642
    top, bottom = 96, 254
    running_totals = list(accumulate(downloads for _, downloads in days))
    total = running_totals[-1] if running_totals else 0
    target_step = max(total / 4, 1)
    magnitude = 10 ** floor(log10(target_step))
    step = next(factor * magnitude for factor in (1, 2, 5, 10) if factor * magnitude >= target_step)
    ceiling = max(step, ceil(total / step) * step)

    def y(value):
        return bottom - (bottom - top) * value / ceiling

    graph = []
    for value in range(0, ceiling + 1, step):
        graph.append(
            f'<path class="grid" d="M{left} {y(value):.1f}H{right}"/>'
            f'<text class="axis" x="{left - 10}" y="{y(value) + 5:.1f}" text-anchor="end">{value:,}</text>'
        )

    if days:
        first, last = days[0][0], days[-1][0]
        span = (last - first).days

        def x(day):
            if not span:
                return (left + right) / 2
            return left + (right - left) * (day - first).days / span

        offsets = sorted({round(span * index / 4) for index in range(5)})
        for offset in offsets:
            day = first + timedelta(days=offset)
            label = f"{day:%b} {day.day}" if first.year == last.year else f"{day:%b %y}"
            graph.append(
                f'<path class="grid" d="M{x(day):.1f} {top}V{bottom}"/>'
                f'<text class="axis" x="{x(day):.1f}" y="279" text-anchor="middle">{label}</text>'
            )

        positions = [(x(day), y(count)) for (day, _), count in zip(days, running_totals)]
        line = "M" + "L".join(f"{px:.1f} {py:.1f}" for px, py in positions)
        end_x, end_y = positions[-1]
        graph.extend([
            f'<path d="{line}V{bottom}H{positions[0][0]:.1f}Z" fill="url(#area)"/>',
            f'<path d="{line}" fill="none" stroke="#51e0ba" stroke-width="7" opacity=".13"/>',
            f'<path d="{line}" fill="none" stroke="#51e0ba" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/>',
            f'<circle cx="{end_x:.1f}" cy="{end_y:.1f}" r="4.5" fill="#a3f5df" stroke="#1b2a27" stroke-width="1.5"/>',
        ])
    else:
        graph.append('<text class="axis" x="340" y="175" text-anchor="middle">No published APK releases</text>')

    markup = "\n  ".join(graph)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="680" height="326" viewBox="0 0 680 326" role="img" aria-labelledby="title description">
  <title id="title">Total APK downloads by release date</title>
  <desc id="description">{total:,} Android and Android TV APK downloads. Cumulative totals are grouped by release publication date.</desc>
  <defs>
    <linearGradient id="area" x2="0" y2="1">
      <stop offset="0" stop-color="#51e0ba" stop-opacity=".54"/>
      <stop offset="1" stop-color="#51e0ba" stop-opacity=".025"/>
    </linearGradient>
    <style>
      text {{ font-family: system-ui, sans-serif; }}
      .axis {{ fill: #c3cecb; font-size: 15px; }}
      .grid {{ stroke: #38504b; opacity: .64; }}
    </style>
  </defs>
  <rect x=".5" y=".5" width="679" height="325" rx="17" fill="#192623" stroke="#36554c"/>
  <text x="24" y="34" fill="#f2f5f4" font-size="23" font-weight="700">Total APK downloads</text>
  <text x="24" y="60" fill="#c3cecb" font-size="15">Android &amp; Android TV · GitHub Releases</text>
  <text x="650" y="44" fill="#51e0ba" font-size="31" font-weight="750" text-anchor="end">{total:,}</text>
  {markup}
  <text class="axis" x="357" y="306" text-anchor="middle">Release date</text>
</svg>
'''


if __name__ == "__main__":
    release_pages = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    print(render_chart(downloads_by_release_date(release_pages)), end="")
