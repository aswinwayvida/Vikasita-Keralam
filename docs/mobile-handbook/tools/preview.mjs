import { launchChrome, newPage, sleep, closeChrome } from "./cdp.mjs";

const OUT = "D:\\Vikasita-Keralam\\docs\\mobile-handbook\\shots\\_preview-";
const { proc, port } = await launchChrome({ port: 9371, headless: true, windowSize: "900,1300" });
try {
  const page = await newPage(port);
  await page.send("Emulation.setDeviceMetricsOverride", { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false });
  await page.send("Emulation.setEmulatedMedia", { media: "print" });
  await page.goto("file:///D:/Vikasita-Keralam/docs/mobile-handbook/index.html", { timeout: 120000 });
  for (let i = 0; i < 300; i++) {
    if (await page.eval("window.__ready === true")) break;
    await sleep(200);
  }
  for (const [name, sel] of [
    ["cover", "section.cover"],
    ["sitemap", "#ch4"],
    ["screens", "#scr-applicants"],
    ["create", "#ch10"],
  ]) {
    await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); el.scrollIntoView({block:'start'}); return true; })()`);
    await sleep(500);
    await page.shot(`${OUT}${name}.png`);
    console.log("shot", name);
  }
} finally {
  await closeChrome(port);
  try { proc.kill(); } catch {}
}
