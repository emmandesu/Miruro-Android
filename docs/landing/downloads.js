(() => {
  const count = document.querySelector("[data-download-count]");
  const source = document.querySelector("[data-download-source]");
  const chart = document.querySelector("[data-download-chart]");
  const releases = "https://api.github.com/repos/emmandesu/Miruro-Android/releases?per_page=100";
  const refreshInterval = 75_000;
  const format = new Intl.NumberFormat(document.documentElement.lang);
  let timer;
  let nextRefresh = 0;
  let refreshing = false;
  let chartWindow = -1;

  function refreshChart() {
    const windowNumber = Math.floor(Date.now() / 300_000);
    if (chartWindow === windowNumber) return;
    chartWindow = windowNumber;

    const image = new Image();
    image.onload = () => {
      if (chartWindow === windowNumber) chart.src = image.src;
    };
    const url = new URL(chart.closest("a").href);
    url.searchParams.set("refresh", String(windowNumber));
    image.src = url.href;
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

    try {
      let total = 0;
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

        const page = await response.json();
        if (!Array.isArray(page)) throw new Error("Invalid GitHub release list");
        for (const release of page) {
          if (release.draft) continue;
          for (const asset of release.assets) {
            if (!asset.name.toLowerCase().endsWith(".apk")) continue;
            if (!Number.isSafeInteger(asset.download_count) || asset.download_count < 0) {
              throw new Error("Invalid GitHub APK download count");
            }
            total += asset.download_count;
          }
        }
        hasNextPage = /\brel="next"/.test(response.headers.get("Link") ?? "");
      }

      const value = format.format(total);
      if (count.textContent !== value) count.textContent = value;
      source.textContent = "Android & Android TV · GitHub Releases";
      refreshChart();
    } catch {
      source.textContent = "GitHub APKs · last available total";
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
})();
