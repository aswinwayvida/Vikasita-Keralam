// Minimal Chrome DevTools Protocol harness (no external deps besides `ws`).
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import WebSocket from "ws";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

export async function launchChrome({
  port = 9333,
  userDataDir = `${process.env.TEMP || "C:\\\\Windows\\\\Temp"}\\\\handbook-chrome-${port}`,
  windowSize = "430,932",
  headless = true,
} = {}) {
  const args = [
    ...(headless ? ["--headless=new"] : []),
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-features=Translate,MediaRouter",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    `--window-size=${windowSize}`,
    "--disable-gpu",
    "--no-sandbox",
    "about:blank",
  ];
  const proc = spawn(CHROME, args, { detached: false, stdio: ["ignore", "pipe", "pipe"] });
  let stderr = "";
  proc.stderr?.on("data", (d) => {
    stderr += d.toString();
  });
  proc.on("exit", (code) => {
    if (code) stderr += `\n[chrome exited ${code}]`;
  });
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return { proc, port };
    } catch {}
    await sleep(250);
  }
  throw new Error("Chrome did not expose the debugging port:\n" + stderr.slice(0, 2000));
}

export async function newPage(port, url = "about:blank") {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {
    method: "PUT",
  });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl, { maxPayload: 256 * 1024 * 1024 });
  await new Promise((resolve, reject) => {
    ws.once("open", resolve);
    ws.once("error", reject);
  });

  let id = 0;
  const pending = new Map();
  const events = new Map();
  ws.on("message", (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
      else resolve(msg.result);
    } else if (msg.method && events.has(msg.method)) {
      for (const fn of events.get(msg.method)) fn(msg.params);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const msgId = ++id;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });

  const on = (method, fn) => {
    if (!events.has(method)) events.set(method, []);
    events.get(method).push(fn);
  };

  const page = {
    target,
    send,
    on,
    close: () => ws.close(),
    async goto(url2, { timeout = 60000 } = {}) {
      await send("Page.navigate", { url: url2 });
      await page.waitForLoad({ timeout });
    },
    async waitForLoad({ timeout = 60000 } = {}) {
      await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error("load timeout")), timeout);
        const done = () => {
          clearTimeout(t);
          resolve();
        };
        on("Page.loadEventFired", done);
      });
      await sleep(1200);
    },
    async eval(expression, { awaitPromise = true } = {}) {
      const res = await send("Runtime.evaluate", {
        expression,
        awaitPromise,
        returnByValue: true,
        userGesture: true,
      });
      if (res.exceptionDetails) {
        throw new Error(
          `eval failed: ${res.exceptionDetails.text} ${
            res.exceptionDetails.exception?.description || ""
          }`,
        );
      }
      return res.result.value;
    },
    async shot(path, { clip } = {}) {
      const opts = { format: "png", captureBeyondViewport: false };
      if (clip) opts.clip = { ...clip, scale: 1 };
      const { data } = await send("Page.captureScreenshot", opts);
      const fs = await import("node:fs/promises");
      await fs.writeFile(path, Buffer.from(data, "base64"));
      return path;
    },
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 430,
    height: 932,
    deviceScaleFactor: 2,
    mobile: true,
  });
  return page;
}

export { sleep };

export async function closeChrome(port) {
  try {
    const vres = await fetch(`http://127.0.0.1:${port}/json/version`);
    const info = await vres.json();
    const ws = new WebSocket(info.webSocketDebuggerUrl, { maxPayload: 1024 * 1024 });
    await new Promise((resolve) => {
      ws.once("open", resolve);
      ws.once("error", resolve);
    });
    ws.send(JSON.stringify({ id: 1, method: "Browser.close" }));
    await sleep(600);
    ws.close();
  } catch {}
}
