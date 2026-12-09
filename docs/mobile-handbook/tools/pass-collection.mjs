import { boot, ensureEnglish, click, text, shot, sleep, waitForText, typeInto, typeReal } from "./drive.mjs";

const log = (...a) => console.log(...a);
const { page, shutdown } = await boot({ port: 9363 });

try {
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });
  await click(page, "Create");
  await sleep(1600);
  await typeInto(page, "10-digit", "9876543210");
  await typeInto(page, "Full Name", "Anil Kumar");
  await click(page, "Send OTP");
  await sleep(1400);
  await typeReal(page, `document.querySelectorAll('input')[0]`, "135790");
  await click(page, "Verify & Continue");
  await sleep(2000);
  await click(page, "Prefill Data");
  await sleep(900);
  await click(page, "Continue");
  await sleep(2000);
  await click(page, "Save Profile");
  await sleep(2400);

  const info = await page.eval(`(() => {
    const leaf = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && (e.textContent||'').trim() === 'PM Kisan Samman Nidhi');
    if (!leaf) return null;
    const r = leaf.getBoundingClientRect();
    return JSON.stringify({ y: r.y });
  })()`);
  const y = JSON.parse(info).y + 12;
  for (const type of ["mousePressed", "mouseReleased"]) {
    await page.send("Input.dispatchMouseEvent", { type, x: 24, y, button: "left", clickCount: 1 });
  }
  await sleep(900);
  await shot(page, "app-create-07-scheme-selected");

  log("verify:", await click(page, "Verify Document"));
  await sleep(2800);
  log("\n===== COLLECTION =====");
  log(await text(page, 1800));
  await shot(page, "app-create-08-collection");
  log(
    "fields:",
    await page.eval(`JSON.stringify([...document.querySelectorAll('input,select,textarea')].map(i => ({
      ph: i.placeholder || i.name || i.getAttribute('aria-label'), type: i.type
    })).slice(0, 24), null, 0)`),
  );
} finally {
  await shutdown();
}
