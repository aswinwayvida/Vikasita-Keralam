import { launchChrome, newPage, sleep, closeChrome } from "./cdp.mjs";

const OUT = "C:\\Users\\aswin\\AppData\\Local\\Temp\\";
const { proc, port } = await launchChrome({ port: 9398, headless: true, windowSize: "1500,1000" });
const openFilter = `(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Filter\\b/.test((x.innerText||'').replace(/\\s+/g,' ').trim()));
  if (!b) return false; b.click(); return true;
})()`;
const clickText = (t) => `(() => {
  const m = ${JSON.stringify(t)};
  const el = [...document.querySelectorAll('button,[role="button"],a,label,li')].find(x => (x.innerText||'').replace(/\\s+/g,' ').trim() === m);
  if (!el) return false; el.click(); return true;
})()`;

try {
  const page = await newPage(port);
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false });
  await page.goto("http://localhost:8080/auth/login", { timeout: 120000 });
  await sleep(2400);
  await page.eval(`(() => {
    const set = (sel, v) => { const el = document.querySelector(sel); if (!el) return; const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el, v); el.dispatchEvent(new Event('input',{bubbles:true})); };
    set('input[autocomplete="username"]', 'admin@xyz.com'); set('input[autocomplete="current-password"]', 'Admin');
    const b = [...document.querySelectorAll('button')].find(x => /sign in|log in/i.test(x.innerText||'')); if (b) b.click();
  })()`);
  await sleep(3000);
  await page.goto("http://localhost:8080/admin/beneficiaries", { timeout: 120000 });
  await sleep(3500);
  await page.eval(`(() => { const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim()==='English'); if(b) b.click(); })()`);
  await sleep(1000);
  console.log("filter:", await page.eval(openFilter));
  await sleep(1300);
  console.log("sort tab:", await page.eval(clickText("Sort")));
  await sleep(800);
  console.log("open select:", await page.eval(`(() => {
    const leaves=[...document.querySelectorAll('*')].filter(e=>e.children.length===0 && (e.textContent||'').trim()==='No Grouping');
    for (const l of leaves){ const b=l.closest('button'); if(b){ b.click(); return 'opened'; } }
    return 'not found';
  })()`));
  await sleep(700);
  console.log("pick:", await page.eval(`(() => {
    const hits=[...document.querySelectorAll('*')].filter(e=>(e.textContent||'').trim()==='Organisational District');
    const el=hits.sort((a,b)=>a.children.length-b.children.length)[0];
    if(!el) return 'missing';
    const t=el.closest('button,li,[role="option"]')||el;
    t.dispatchEvent(new MouseEvent('mousedown',{bubbles:true})); t.click(); return 'ok';
  })()`));
  await sleep(600);
  await page.eval(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/^Apply Filter/.test((x.innerText||').replace(/\\s+/g,' ').trim())); if(b){b.click();return true;} return false; })()`);
  await sleep(2200);
  console.log("rows:", await page.eval(`JSON.stringify([...document.querySelectorAll('tbody tr')].slice(0,4).map(r=>(r.innerText||'').replace(/\\s+/g,' ').trim().slice(0,60)))`));
  await page.shot(`${OUT}applicants-group.png`);
} finally {
  await closeChrome(port);
  try { proc.kill(); } catch {}
}
