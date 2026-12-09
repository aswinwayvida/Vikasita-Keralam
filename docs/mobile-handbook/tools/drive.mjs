import { launchChrome, newPage, sleep, closeChrome } from "./cdp.mjs";

export const SHOTS = "D:\\Vikasita-Keralam\\docs\\mobile-handbook\\shots\\";

export async function boot({ port = 9340, url = "http://localhost:8080/mobile" } = {}) {
  const { proc, port: p } = await launchChrome({ port });
  const page = await newPage(p);
  await page.goto(url);
  await sleep(2200);
  return { proc, page, port: p, shutdown: () => closeChrome(p) };
}

export async function ensureEnglish(page) {
  // App mounts asynchronously; wait for the language control to exist.
  for (let i = 0; i < 60; i++) {
    const ready = await page.eval(
      `!!document.querySelector('button[aria-label="Switch Language"]')`,
    );
    if (ready) break;
    await sleep(300);
  }
  await page.eval(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'Switch Language');
    if (b && (b.innerText||'').includes('മല')) b.click();
    return true;
  })()`);
  await sleep(1100);
}

export async function click(page, label, { selector = "button,[role='button'],a" } = {}) {
  const ok = await page.eval(`(() => {
    const m = ${JSON.stringify(label)};
    const all = [...document.querySelectorAll(${JSON.stringify(selector)})];
    const b = all.find(x => {
      const t = (x.innerText || '').replace(/\\s+/g,' ').trim();
      const a = x.getAttribute('aria-label') || '';
      const ti = x.getAttribute('title') || '';
      return t === m || a === m || ti === m;
    });
    if (!b) return false;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return true;
  })()`);
  await sleep(1100);
  return ok;
}

export async function waitFor(page, predicate, { timeout = 15000, interval = 250 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const ok = await page.eval(`(() => { try { return !!(${predicate}); } catch { return false; } })()`);
    if (ok) return true;
    await sleep(interval);
  }
  throw new Error(`waitFor timed out: ${predicate}`);
}

export async function waitForText(page, needle, { timeout = 15000 } = {}) {
  return waitFor(page, `(document.body.innerText||'').includes(${JSON.stringify(needle)})`, { timeout });
}

export async function settle(page, ms = 700) {
  await sleep(ms);
}

export async function clickContains(page, label, { selector = "button,[role='button'],a" } = {}) {
  const ok = await page.eval(`(() => {
    const m = ${JSON.stringify(label)};
    const all = [...document.querySelectorAll(${JSON.stringify(selector)})];
    const b = all.find(x => {
      const t = (x.innerText || '').replace(/\\s+/g,' ').trim();
      const a = x.getAttribute('aria-label') || '';
      return t.includes(m) || a.includes(m);
    });
    if (!b) return false;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return true;
  })()`);
  await sleep(1100);
  return ok;
}

// Click the nearest clickable ancestor of an element whose text matches exactly.
export async function clickRow(page, label) {
  const ok = await page.eval(`(() => {
    const m = ${JSON.stringify(label)};
    const all = [...document.querySelectorAll('*')];
    const leaf = all.find(e => e.children.length === 0 && (e.textContent||'').replace(/\\s+/g,' ').trim() === m);
    if (!leaf) return false;
    let el = leaf;
    for (let i = 0; i < 8 && el; i++) {
      const cls = (el.className || '').toString();
      if (el.tagName === 'BUTTON' || el.tagName === 'A' || cls.includes('cursor-pointer') || el.getAttribute('role') === 'button') {
        el.scrollIntoView({ block: 'center' });
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        return true;
      }
      el = el.parentElement;
    }
    leaf.scrollIntoView({ block: 'center' });
    leaf.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    return true;
  })()`);
  await sleep(1300);
  return ok;
}

export async function text(page, n = 1400) {
  return page.eval(
    `JSON.stringify(document.body.innerText.replace(/\\n{2,}/g, '\\n').slice(0, ${n}), null, 1)`,
  );
}

export async function shot(page, name) {
  await page.shot(`${SHOTS}${name}.png`);
  return name;
}

export async function scrollTop(page) {
  await page.eval(`(() => {
    for (const el of document.querySelectorAll('*')) {
      if (el.scrollHeight > el.clientHeight + 40 && getComputedStyle(el).overflowY !== 'visible') {
        el.scrollTop = 0;
      }
    }
    return true;
  })()`);
  await sleep(300);
}

export async function typeInto(page, matcher, value) {
  const ok = await page.eval(`(() => {
    const m = ${JSON.stringify(matcher)};
    const els = [...document.querySelectorAll('input,textarea')];
    const el = els.find(i => (i.placeholder||'').includes(m) || (i.getAttribute('aria-label')||'').includes(m) || i.name === m);
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value')?.set || Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    el.focus();
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  await sleep(350);
  return ok;
}

// Type using real key events so React's controlled inputs update.
export async function typeReal(page, focusExpr, value) {
  await page.eval(`(() => { const el = ${focusExpr}; if (!el) return false; el.focus(); el.click?.(); return true; })()`);
  for (const ch of value) {
    await page.send("Input.dispatchKeyEvent", { type: "keyDown", text: ch, key: ch, code: `Digit${ch}` });
    await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: ch, code: `Digit${ch}` });
    await sleep(120);
  }
  await sleep(300);
}

export { sleep };
