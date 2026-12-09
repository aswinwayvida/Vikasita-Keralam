import { launchChrome, newPage, sleep } from "./cdp.mjs";

const SHOTS = "D:\\Vikasita-Keralam\\docs\\mobile-handbook\\shots\\";
const { proc, port } = await launchChrome({ port: 9335 });

const clickByText = (text, tag = "button") => `(() => {
  const els = [...document.querySelectorAll('${tag}')];
  const b = els.find(x => (x.innerText || '').replace(/\\s+/g, ' ').trim() === ${JSON.stringify(text)});
  if (!b) return false;
  b.click();
  return true;
})()`;

const headings = `(() => {
  const h = [...document.querySelectorAll('h1,h2,h3,[class*="text-\\[18px\\]"],[class*="text-\\[17px\\]"]')]
    .map(e => (e.innerText||'').replace(/\\s+/g,' ').trim()).filter(Boolean);
  return JSON.stringify({ headings: [...new Set(h)].slice(0, 12), text: document.body.innerText.slice(0, 700) }, null, 1);
})()`;

try {
  const page = await newPage(port);
  await page.goto("http://localhost:8080/mobile");
  await sleep(2500);
  await page.eval(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'Switch Language');
    if (b && (b.innerText||'').includes('മല')) b.click();
    return true;
  })()`);
  await sleep(1200);

  for (const tab of ["Home", "Applications", "Create", "Schemes", "Requests"]) {
    const ok = await page.eval(clickByText(tab));
    await sleep(1800);
    console.log(`\n===== TAB ${tab} clicked=${ok} =====`);
    console.log(await page.eval(headings));
    await page.shot(`${SHOTS}tab-${tab.toLowerCase()}.png`);
  }
} finally {
  proc.kill();
}
