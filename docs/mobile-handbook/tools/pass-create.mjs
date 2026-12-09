import { boot, ensureEnglish, click, clickRow, text, shot, sleep, waitForText, typeInto } from "./drive.mjs";

const log = (...a) => console.log(...a);
const { page, shutdown } = await boot({ port: 9353 });

try {
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });
  await click(page, "Create");
  await sleep(1800);

  log("===== CREATE STEP 1 =====");
  log(await text(page, 500));
  log(
    "inputs:",
    await page.eval(`JSON.stringify([...document.querySelectorAll('input')].map(i => ({
      ph: i.placeholder, aria: i.getAttribute('aria-label'), type: i.type, max: i.maxLength
    })), null, 0)`),
  );
  await shot(page, "app-create-01");

  log("mobile:", await typeInto(page, "10-digit", "9876543210"));
  log("name:", await typeInto(page, "Full Name", "Anil Kumar"));
  await sleep(400);
  log("sendOtp:", await click(page, "Send OTP"));
  await sleep(1600);
  await shot(page, "app-create-02-otp");
  log("===== OTP =====");
  log(await text(page, 400));

  // Fill the 6 OTP boxes.
  for (let i = 0; i < 6; i++) {
    await page.eval(`(() => {
      const boxes = [...document.querySelectorAll('input')].filter(i => (i.maxLength === 1));
      const b = boxes[${i}];
      if (!b) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      b.focus(); setter.call(b, '${i + 1}');
      b.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`);
    await sleep(200);
  }
  await sleep(600);
  log("verify:", await click(page, "Verify & Continue"));
  await sleep(2000);
  log("===== CREATE STEP 2 =====");
  log(await text(page, 1100));
  await shot(page, "app-create-03-step2");
  log(
    "step2 inputs:",
    await page.eval(`JSON.stringify([...document.querySelectorAll('input,select,textarea')].map(i => ({
      ph: i.placeholder || i.name, aria: i.getAttribute('aria-label'), type: i.type
    })), null, 0)`),
  );
} finally {
  await shutdown();
}
