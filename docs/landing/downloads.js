import { renderDownloadChart } from "./download-chart.mjs";

const count = document.querySelector("[data-download-count]");
const source = document.querySelector("[data-download-source]");
const chart = document.querySelector("[data-download-chart]");
const chartLink = chart.closest("a");
const snapshot = chart.getAttribute("src");
const releases = "https://api.github.com/repos/emmandesu/Miruro-Android/releases?per_page=100";
const refreshInterval = 75_000;
const format = new Intl.NumberFormat(document.documentElement.lang);
let timer;
let nextRefresh = 0;
let refreshing = false;
let chartUrl;
let lastLiveChart;

function showChart(svg, total) {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  chart.src = url;
  chart.alt = `${format.format(total)} Android and Android TV APK downloads grouped by release date`;
  chartLink.href = url;
  const formattedTotal = format.format(total);
  if (count.textContent !== formattedTotal) count.textContent = formattedTotal;
  if (chartUrl) URL.revokeObjectURL(chartUrl);
  chartUrl = url;
}

async function showSavedChart() {
  if (chartUrl) return;
  const response = await fetch(snapshot, { signal: AbortSignal.timeout?.(5_000) });
  if (!response.ok) return;
  const svg = await response.text();
  const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  const savedTotal = root.getAttribute("data-total");
  if (root.localName === "svg" && /^\d+$/.test(savedTotal ?? "") && Number.isSafeInteger(Number(savedTotal))) {
    showChart(svg, Number(savedTotal));
  }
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
  const pages = [];
  let retryAt = 0;
  let requests = 0;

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
        const reset = Number(response.headers.get("X-RateLimit-Reset")) * 1000;
        retryAt = response.headers.get("X-RateLimit-Remaining") === "0" ? reset || 0 : 0;
        retryAt = Math.max(retryAt, Date.now() + (retryAfter || 300_000));
      }
      if (!response.ok) throw new Error(`GitHub releases returned ${response.status}`);
      pages.push(await response.json());
      hasNextPage = /\brel="next"/.test(response.headers.get("Link") ?? "");
    }

    const { svg, total } = renderDownloadChart(pages);
    if (!chartUrl || lastLiveChart !== svg) showChart(svg, total);
    lastLiveChart = svg;
    source.textContent = "Android & Android TV · GitHub Releases";
  } catch {
    await showSavedChart().catch(() => {});
    source.textContent = chartUrl ? "GitHub APKs · last available total" : "GitHub download total unavailable";
  } finally {
    refreshing = false;
    // Allow for pagination while staying within GitHub's public API budget.
    nextRefresh = Math.max(retryAt, Date.now() + refreshInterval * Math.max(requests, 1));
    scheduleRefresh();
  }
}

document.addEventListener("visibilitychange", scheduleRefresh);
window.addEventListener("pageshow", scheduleRefresh);
scheduleRefresh();
