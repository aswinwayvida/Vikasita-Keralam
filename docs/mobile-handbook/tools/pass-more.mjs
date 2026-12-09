import { boot, ensureEnglish, click, clickRow, text, shot, sleep, waitForText } from "./drive.mjs";

const log = (...a) => console.log(...a);
const { page, shutdown } = await boot({ port: 9352 });

async function fresh(module) {
  await page.goto("http://localhost:8080/mobile");
  await sleep(2600);
  await ensureEnglish(page);
  await waitForText(page, "My View", { timeout: 20000 });
  if (module) {
    await click(page, "Open Navigation Menu");
    await sleep(900);
    await click(page, module);
    await sleep(2200);
  }
  await sleep(600);
}

try {
  // Applications tab -> scheme -> application list -> detail
  await fresh(null);
  await click(page, "Applications");
  await sleep(1800);
  log("\napplications tab buttons:");
  log(
    await page.eval(`JSON.stringify([...document.querySelectorAll('button')]
      .map(b => (b.innerText||'').replace(/\\s+/g,' ').trim()).filter(Boolean).slice(0, 18), null, 0)`),
  );
  await clickRow(page, "PM Surya Ghar: Muft Bijli Yojana");
  await sleep(1800);
  log("\n===== SCHEME APPLICATIONS LIST =====");
  log(await text(page, 900));
  await shot(page, "app-scheme-applications-list");

  const rows = await page.eval(`JSON.stringify([...document.querySelectorAll('*')]
    .filter(e => e.children.length === 0 && /^[A-Z][a-z]+ [A-Z]/.test((e.textContent||'').trim()) && (e.textContent||'').trim().length < 26)
    .map(e => (e.textContent||'').trim()).slice(0, 10), null, 0)`);
  log("candidate rows:", rows);

  const firstName = JSON.parse(rows)[0];
  if (firstName) {
    log("open app:", await clickRow(page, firstName));
    await sleep(1800);
    log("\n===== APPLICATION DETAIL =====");
    log(await text(page, 1500));
    await shot(page, "app-application-detail");
    log(
      "\ndetail tabs/buttons:",
      await page.eval(`JSON.stringify([...document.querySelectorAll('button,[role="tab"]')]
        .map(b => (b.innerText||'').replace(/\\s+/g,' ').trim()).filter(Boolean).slice(0, 20), null, 0)`),
    );
  }

  // Filter & Sort sheet on Applicants
  await fresh("Applicants");
  const filterOpened = await page.eval(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('title') === 'Filter & Sort');
    if (!b) return false;
    b.click(); return true;
  })()`);
  await sleep(1500);
  log("\nfilter opened:", filterOpened);
  log("===== FILTER SHEET =====");
  log(await text(page, 1200));
  await shot(page, "app-filter-sheet");

  // Notifications
  await fresh(null);
  log("\nnotifications:", await click(page, "Notifications"));
  await sleep(1600);
  log("===== NOTIFICATIONS =====");
  log(await text(page, 900));
  await shot(page, "app-notifications");

  // Settings -> profile
  await fresh("Settings");
  log("\nprofile:", await click(page, "View user profile"));
  await sleep(1600);
  log("===== PROFILE =====");
  log(await text(page, 1200));
  await shot(page, "app-profile");
} finally {
  await shutdown();
}
