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
const { page, shutdown } = await boot({ port: 9354 });

try {
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });
  await click(page, "Create");
  await sleep(1600);
  await typeInto(page, "10-digit", "9876543210");
  await typeInto(page, "Full Name", "Anil Kumar");
  await click(page, "Send OTP");
  await sleep(1500);

  const boxCount = await page.eval(
    `JSON.stringify([...document.querySelectorAll('input')].map(i => ({ type: i.type, max: i.maxLength, v: i.value })))`,
  );
  log("boxes:", boxCount);

  await typeReal(page, `document.querySelectorAll('input')[0]`, "135790");
  log("values:", await page.eval(`JSON.stringify([...document.querySelectorAll('input')].map(i => i.value))`));
  await shot(page, "app-create-02-otp");

  log("verify:", await click(page, "Verify & Continue"));
  await sleep(2200);
  log("===== AFTER VERIFY =====");
  log(await text(page, 1200));
  await shot(page, "app-create-03-step2");
} finally {
  await shutdown();
}
