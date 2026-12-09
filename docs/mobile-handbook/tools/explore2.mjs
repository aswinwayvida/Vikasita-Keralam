import { boot, ensureEnglish, click, text, shot, sleep, waitForText } from "./drive.mjs";

const log = (...a) => console.log(...a);
const { page, shutdown } = await boot({ port: 9350 });

async function gotoModule(item) {
  await page.goto("http://localhost:8080/mobile");
  await sleep(2500);
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });
  await click(page, "Open Navigation Menu");
  await sleep(900);
  const ok = await click(page, item);
  await sleep(2200);
  return ok;
}

try {
  for (const item of ["Applicants", "Users", "Schemes", "Beneficiaries", "Requests", "Settings"]) {
    const ok = await gotoModule(item);
    await sleep(600);
    log(`\n===== ${item} (opened=${ok}) =====`);
    log(await text(page, 700));
    await shot(page, `app-mod-${item.toLowerCase()}`);
    // Capture header controls available on this screen.
    log(
      await page.eval(`JSON.stringify([...document.querySelectorAll('button')]
        .map(b => ({ t: (b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,22), aria: b.getAttribute('aria-label'), title: b.getAttribute('title') }))
        .filter(x => x.aria || x.title).slice(0, 14), null, 0)`),
    );
  }
} finally {
  await shutdown();
}
