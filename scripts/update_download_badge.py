"""Render the README badge from paginated GitHub release data."""

import json
from pathlib import Path
import sys


def apk_download_total(pages):
    total = 0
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
                total += downloads
    return total


def render_badge(total):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="260" height="43" viewBox="0 0 260 43" role="img" aria-labelledby="title">
  <title id="title">{total:,} total Android and Android TV APK downloads</title>
  <rect x=".5" y=".5" width="259" height="42" rx="11" fill="#1b2a27" stroke="#36554c"/>
  <rect x="8" y="7" width="29" height="29" rx="7" fill="#253d37" stroke="#436b60"/>
  <path d="M22.5 13v11m-4-4 4 4 4-4m-10 7v2h12v-2" fill="none" stroke="#51e0ba" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="46" y="26" fill="#f2f5f4" font-family="Verdana, sans-serif" font-size="12" font-weight="600">Total APK downloads</text>
  <text x="248" y="27" fill="#51e0ba" font-family="Verdana, sans-serif" font-size="16" font-weight="700" text-anchor="end">{total:,}</text>
</svg>
'''


if __name__ == "__main__":
    release_pages = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    print(render_badge(apk_download_total(release_pages)), end="")
