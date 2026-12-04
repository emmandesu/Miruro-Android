const count = document.querySelector("[data-download-count]");
const status = document.querySelector("[data-download-status]");
const releases = "https://api.github.com/repos/emmandesu/Miruro-Android/releases?per_page=100";
const cacheKey = "miruro-android-release-downloads";
const refreshInterval = 75_000;
const format = new Intl.NumberFormat(document.documentElement.lang);
let timer;
let nextRefresh = 0;
let refreshing = false;
let hasTotal = false;

function showTotal(total) {
  count.textContent = format.format(total);
  hasTotal = true;
}

function showStatus(message) {
  status.textContent = message;
  status.hidden = !message;
}

function showCachedTotal() {
  try {
    const saved = localStorage.getItem(cacheKey);
    if (saved !== null && /^\d+$/.test(saved) && Number.isSafeInteger(Number(saved))) {
      showTotal(Number(saved));
    }
  } catch {
    // Live totals still work if the browser disables storage.
  }
}

function countApks(releaseList) {
  if (!Array.isArray(releaseList)) throw new Error("Invalid GitHub release list");

  let total = 0;
  for (const release of releaseList) {
    if (release.draft) continue;
    for (const asset of release.assets) {
      if (!asset.name.toLowerCase().endsWith(".apk")) continue;
      if (!Number.isSafeInteger(asset.download_count) || asset.download_count < 0) {
        throw new Error("Invalid APK download count");
      }
      total += asset.download_count;
    }
  }
  return total;
}

function scheduleRefresh() {
  clearTimeout(timer);
  if (!document.hidden && !refreshing) {
    timer = setTimeout(refresh, Math.max(0, nextRefresh - Date.now()));
  }
}

async function refresh() {
  if (document.hidden || refreshing) return;
  refreshing = true;
  let requests = 0;
  let retryAt = 0;
  let total = 0;

  try {
    let hasNextPage = true;
    while (hasNextPage) {
      requests += 1;
      const response = await fetch(`${releases}&page=${requests}`, {
        cache: "no-cache",
        signal: AbortSignal.timeout?.(12_000),
      });
      if (response.status === 403 || response.status === 429) {
        const retryAfter = Number(response.headers.get("Retry-After")) * 1000;
        retryAt = Date.now() + (retryAfter || 300_000);
        if (response.headers.get("X-RateLimit-Remaining") === "0") {
          const reset = Number(response.headers.get("X-RateLimit-Reset")) * 1000;
          retryAt = Math.max(retryAt, reset || 0);
        }
      }
      if (!response.ok) throw new Error(`GitHub releases returned ${response.status}`);
      total += countApks(await response.json());
      hasNextPage = /\brel="next"/.test(response.headers.get("Link") ?? "");
    }

    showTotal(total);
    showStatus("");
    try {
      localStorage.setItem(cacheKey, String(total));
    } catch {
      // Caching is optional.
    }
  } catch {
    showStatus(hasTotal ? "Last available total" : "Download total temporarily unavailable");
  } finally {
    refreshing = false;
    nextRefresh = Math.max(retryAt, Date.now() + refreshInterval * Math.max(requests, 1));
    scheduleRefresh();
  }
}

showCachedTotal();
if (hasTotal) showStatus("Last available total");
document.addEventListener("visibilitychange", scheduleRefresh);
window.addEventListener("pageshow", scheduleRefresh);
scheduleRefresh();

async function setUpApkLink(link) {
  const tv = link.dataset.downloadChannel === "tv";
  const feed = tv ? "tv/update.json" : "update.json";
  const packageName = tv ? "com.emflo.miruro.tv" : "com.emflo.miruro";
  const suffix = tv ? "_tv" : "";

  try {
    const response = await fetch(`https://raw.githubusercontent.com/emmandesu/Miruro-Android/main/${feed}`, {
      cache: "no-cache",
      signal: AbortSignal.timeout?.(8_000),
    });
    if (!response.ok) return;

    const release = await response.json();
    if (release.packageName !== packageName || !/^\d+\.\d+\.\d+$/.test(release.versionName)) return;
    const version = release.versionName + suffix;
    const expectedUrl = `https://github.com/emmandesu/Miruro-Android/releases/download/v${version}/Miruro-${version}.apk`;
    if (release.apkUrl === expectedUrl) link.href = expectedUrl;
  } catch {
    // The original release link remains usable without the update feed.
  }
}

document.querySelectorAll("[data-download-channel]").forEach(setUpApkLink);
