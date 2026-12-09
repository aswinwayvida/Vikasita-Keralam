import { boot, ensureEnglish, click, text, shot, sleep, waitForText } from "./drive.mjs";

const log = (...a) => console.log(...a);
const { proc, page } = await boot({ port: 9348 });

async function drawer(item) {
  await click(page, "Open Navigation Menu");
  await sleep(700);
  const ok = await click(page, item);
  await sleep(1500);
  return ok;
}

try {
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });

  await shot(page, "app-01-dashboard");

  log("--- back button aria labels ---");
  log(
    await page.eval(`JSON.stringify([...document.querySelectorAll('button')]
      .map(b => ({ t: (b.innerText||'').trim().slice(0,16), aria: b.getAttribute('aria-label'), title: b.getAttribute('title') }))
      .filter(x => x.aria || x.title).slice(0, 20), null, 1)`),
  );

  for (const item of ["Applicants", "Users", "Schemes", "Applications", "Beneficiaries", "Requests", "Settings"]) {
    const ok = await drawer(item);
    await sleep(800);
    log(`\n===== ${item} (opened=${ok}) =====`);
    log(await text(page, 800));
    await shot(page, `app-mod-${item.toLowerCase()}`);
  }
} finally {
  proc.kill();
}
