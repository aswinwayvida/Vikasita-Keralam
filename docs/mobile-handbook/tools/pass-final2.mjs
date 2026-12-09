import {
  boot, ensureEnglish, click, text, shot, sleep, waitForText, typeInto, typeReal,
} from "./drive.mjs";

const log = (...a) => console.log(...a);

async function createToEligible(page) {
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
}

{
  const { page, shutdown } = await boot({ port: 9361 });
  try {
    await createToEligible(page);
    // Toggle the first scheme card by clicking its checkbox region.
    const info = await page.eval(`(() => {
      const leaf = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && (e.textContent||'').trim() === 'PM Kisan Samman Nidhi');
      if (!leaf) return 'no leaf';
      const r = leaf.getBoundingClientRect();
      return JSON.stringify({ x: r.x, y: r.y, w: r.width, h: r.height });
    })()`);
    log("title rect:", info);
    const rect = JSON.parse(info);
    // Click the card's left edge (checkbox), vertically centred on the title.
    await page.send("Input.dispatchMouseEvent", { type: "mousePressed", x: 24, y: rect.y + 12, button: "left", clickCount: 1 });
    await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 24, y: rect.y + 12, button: "left", clickCount: 1 });
    await sleep(900);
    log("after toggle:", await text(page, 300));
    await shot(page, "app-create-07-scheme-selected");

    const cont = await page.eval(`(() => {
      const b = [...document.querySelectorAll('button')].find(x => (x.innerText||'').trim() === 'Continue');
      if (!b) return 'no continue';
      b.click(); return 'clicked';
    })()`);
    log("continue:", cont);
    await sleep(2800);
    log("\n===== COLLECTION =====");
    log(await text(page, 1600));
    await shot(page, "app-create-08-collection");
  } finally {
    await shutdown();
  }
}

{
  const { page, shutdown } = await boot({ port: 9362 });
  try {
    await ensureEnglish(page);
    await click(page, "User Profile");
    await click(page, "Log out");
    await waitForText(page, "Popular Schemes", { timeout: 20000 });
    await sleep(1400);
    const r = await page.eval(`(() => {
      const el = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /Check Now/.test(e.textContent||''));
      if (!el) return 'none';
      el.scrollIntoView({ block: 'center' });
      const b = el.getBoundingClientRect();
      return JSON.stringify({ x: b.x + b.width/2, y: b.y + b.height/2 });
    })()`);
    log("checknow:", r);
    if (r !== "none") {
      const c = JSON.parse(r);
      await page.send("Input.dispatchMouseEvent", { type: "mousePressed", x: c.x, y: c.y, button: "left", clickCount: 1 });
      await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: c.x, y: c.y, button: "left", clickCount: 1 });
      await sleep(2000);
      log("===== ELIGIBILITY =====");
      log(await text(page, 1100));
      await shot(page, "guest-06-eligibility");
    }
  } finally {
    await shutdown();
  }
}
