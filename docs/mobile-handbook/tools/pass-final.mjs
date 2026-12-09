import {
  boot, ensureEnglish, click, clickRow, text, shot, sleep, waitForText, typeInto, typeReal,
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

// 1) Collection form
{
  const { page, shutdown } = await boot({ port: 9357 });
  try {
    await createToEligible(page);
    await shot(page, "app-create-06-scheme-select");
    log("select scheme:", await clickRow(page, "PM Kisan Samman Nidhi"));
    await sleep(800);
    await shot(page, "app-create-07-scheme-selected");
    log("continue:", await click(page, "Continue"));
    await sleep(2800);
    log("\n===== COLLECTION =====");
    log(await text(page, 1600));
    await shot(page, "app-create-08-collection");
  } finally {
    await shutdown();
  }
}

// 2) Guest eligibility
{
  const { page, shutdown } = await boot({ port: 9358 });
  try {
    await ensureEnglish(page);
    await click(page, "User Profile");
    await click(page, "Log out");
    await waitForText(page, "Popular Schemes", { timeout: 20000 });
    await sleep(1400);
    log("\neligibility start:", await click(page, "Check Now"));
    await sleep(2000);
    log("===== ELIGIBILITY =====");
    log(await text(page, 1000));
    await shot(page, "guest-06-eligibility");
    log(
      "options:",
      await page.eval(`JSON.stringify([...document.querySelectorAll('button')]
        .map(b => (b.innerText||'').replace(/\\s+/g,' ').trim()).filter(Boolean).slice(0, 24), null, 0)`),
    );
  } finally {
    await shutdown();
  }
}
