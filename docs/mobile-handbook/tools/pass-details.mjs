import { boot, ensureEnglish, click, clickRow, text, shot, sleep, waitForText } from "./drive.mjs";

const log = (...a) => console.log(...a);
const { page, shutdown } = await boot({ port: 9351 });

async function fresh(module, { waitFor = "My View" } = {}) {
  await page.goto("http://localhost:8080/mobile");
  await sleep(2600);
  await ensureEnglish(page);
  await waitForText(page, waitFor, { timeout: 20000 });
  if (module) {
    await click(page, "Open Navigation Menu");
    await sleep(900);
    await click(page, module);
    await sleep(2200);
  }
  await sleep(600);
}

try {
  // --- Scheme detail from Schemes module ---
  await fresh("Schemes");
  log("scheme open:", await clickRow(page, "PM Kisan Samman Nidhi"));
  await sleep(1500);
  log("\n===== SCHEME DETAIL =====");
  log(await text(page, 1200));
  await shot(page, "app-scheme-detail");

  // --- Applicants list + detail ---
  await fresh("Applicants");
  log("\napplicant open:", await clickRow(page, "Abhijith G"));
  await sleep(1600);
  log("\n===== APPLICANT DETAIL =====");
  log(await text(page, 1200));
  await shot(page, "app-applicant-detail");

  // --- Requests detail ---
  await fresh("Requests");
  log("\nrequest open:", await clickRow(page, "Aswin Sasi"));
  await sleep(1600);
  log("\n===== REQUEST DETAIL =====");
  log(await text(page, 1400));
  await shot(page, "app-request-detail");

  // --- Users detail ---
  await fresh("Users");
  log("\nuser open:", await clickRow(page, "Abdul Kareem"));
  await sleep(1600);
  log("\n===== USER DETAIL =====");
  log(await text(page, 1400));
  await shot(page, "app-user-detail");
} finally {
  await shutdown();
}
