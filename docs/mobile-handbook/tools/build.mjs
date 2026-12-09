import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { launchChrome, newPage, sleep, closeChrome } from "./cdp.mjs";

const ROOT = "D:\\Vikasita-Keralam\\docs\\mobile-handbook";
const SRC = path.join(ROOT, "src");

const parts = (await readdir(SRC)).filter((f) => /^part\d+\.html$/.test(f)).sort();
const body = (
  await Promise.all(parts.map((p) => readFile(path.join(SRC, p), "utf8")))
).join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Vikasita Keralam — Mobile Application Handbook</title>
<link rel="stylesheet" href="src/style.css" />
</head>
<body>
${body}
<script src="assets/mermaid.min.js"></script>
<script>
  window.__ready = false;
  (async () => {
    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: "base",
        themeVariables: {
          fontFamily: "Segoe UI, Arial, sans-serif",
          fontSize: "13px",
          primaryColor: "#eef2ff",
          primaryBorderColor: "#1f3a8a",
          primaryTextColor: "#101828",
          lineColor: "#5b6472",
          secondaryColor: "#fff1e8",
          tertiaryColor: "#f7f9fc",
          clusterBkg: "#ffffff",
          clusterBorder: "#c9d2e2",
          edgeLabelBackground: "#ffffff"
        },
        flowchart: { curve: "basis", nodeSpacing: 38, rankSpacing: 46, padding: 10 },
        sequence: { actorMargin: 42, messageMargin: 34 },
        er: { layoutDirection: "TB", minEntityWidth: 100 }
      });
      await mermaid.run({ querySelector: ".mermaid" });
      window.__ready = true;
    } catch (e) {
      window.__error = String(e && e.stack || e);
      window.__ready = true;
    }
  })();
</script>
</body>
</html>`;

await writeFile(path.join(ROOT, "index.html"), html, "utf8");
console.log("index.html written, parts:", parts.join(", "));

const { port, proc } = await launchChrome({ port: 9370, headless: true, windowSize: "1400,2000" });
try {
  const page = await newPage(port);
  await page.send("Emulation.setDeviceMetricsOverride", {
    width: 1240, height: 1754, deviceScaleFactor: 1, mobile: false,
  });
  await page.goto("file:///" + path.join(ROOT, "index.html").replace(/\\/g, "/"), { timeout: 120000 });
  for (let i = 0; i < 400; i++) {
    const ready = await page.eval("window.__ready === true");
    if (ready) break;
    await sleep(200);
  }
  const err = await page.eval("window.__error || null");
  if (err) console.log("MERMAID ERROR:", String(err).slice(0, 1500));
  const count = await page.eval("document.querySelectorAll('.mermaid svg').length");
  const diags = await page.eval("document.querySelectorAll('.mermaid').length");
  console.log(`diagrams rendered: ${count}/${diags}`);

  const footer = `<div style="width:100%;font-family:Segoe UI,Arial,sans-serif;font-size:7.5pt;color:#5b6472;padding:0 14mm;display:flex;justify-content:space-between;align-items:center;">
  <span>Vikasita Keralam · Mobile Application Handbook · v1.0</span>
  <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
</div>`;
  const header = `<div style="width:100%;font-family:Segoe UI,Arial,sans-serif;font-size:7pt;color:#8b94a3;padding:0 14mm;display:flex;justify-content:space-between;">
  <span>Documentation only · Read-only analysis</span><span>8 December 2026</span>
</div>`;

  const { data } = await page.send("Page.printToPDF", {
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: header,
    footerTemplate: footer,
    marginTop: 0.63,
    marginBottom: 0.75,
    marginLeft: 0.55,
    marginRight: 0.55,
    generateDocumentOutline: true,
  });
  const out = path.join("D:\\Vikasita-Keralam\\docs", "Vikasita_Keralam_Mobile_App_Handbook.pdf");
  await writeFile(out, Buffer.from(data, "base64"));
  console.log("PDF written:", out);
} finally {
  await closeChrome(port);
  try { proc.kill(); } catch {}
}
