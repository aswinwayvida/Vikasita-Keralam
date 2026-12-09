import {
  boot,
  ensureEnglish,
  click,
  clickRow,
  text,
  shot,
  sleep,
  waitForText,
  typeInto,
  typeReal,
} from "./drive.mjs";

const log = (...a) => console.log(...a);
const { page, shutdown } = await boot({ port: 9355 });

try {
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });
  await click(page, "Create");
  await sleep(1600);
  await typeInto(page, "10-digit", "9876543210");
  await typeInto(page, "Full Name", "Anil Kumar");
  await click(page, "Send OTP");
  await sleep(1500);
  await typeReal(page, `document.querySelectorAll('input')[0]`, "135790");
  await click(page, "Verify & Continue");
  await sleep(2200);

  await shot(page, "app-create-03-step2");
  log("prefill:", await click(page, "Prefill Data"));
  await sleep(1200);
  await shot(page, "app-create-04-prefilled");
  log(
    "selects:",
    await page.eval(`JSON.stringify([...document.querySelectorAll('select')].map(s => ({ v: s.value, opts: [...s.options].length })), null, 0)`),
  );

  log("continue:", await click(page, "Continue"));
  await sleep(2500);
  log("\n===== SCHEME SELECTION =====");
  log(await text(page, 1400));
  await shot(page, "app-create-05-scheme-select");
  log(
    "buttons:",
    await page.eval(`JSON.stringify([...document.querySelectorAll('button')]
      .map(b => (b.innerText||'').replace(/\\s+/g,' ').trim()).filter(Boolean).slice(0, 24), null, 0)`),
  );
} finally {
  await shutdown();
}
