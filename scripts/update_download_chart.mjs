import { readFileSync } from "node:fs";
import { renderDownloadChart } from "../docs/landing/download-chart.mjs";

const pages = JSON.parse(readFileSync(process.argv[2], "utf8"));
process.stdout.write(renderDownloadChart(pages).svg);
