// Captures a static poster frame of every effect for the /components gallery
// (plan §8.6: cards show a poster until hovered). Drives headless Chrome over
// the DevTools protocol with Node's built-in WebSocket, so there are no extra
// dependencies.
//
// Usage (with the dev server running):
//   pnpm --filter site posters                 # every effect
//   pnpm --filter site posters aurora fluid    # just these
// Env: SITE_URL (default http://localhost:4321), CHROME (path to Chrome).
//
// Frames come from each component page's live preview, so they use the same
// site presets as the gallery cards. Output: public/posters/<slug>.webp.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = process.env.SITE_URL ?? "http://localhost:4321";
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../public/posters");
const PORT = 9400 + Math.floor(Math.random() * 400);
const WIDTH = 960; // card art is 16:10; ~2x its on-screen width
const HEIGHT = 600;
/** How long each effect runs before the frame is taken, so it has developed. */
const SETTLE_MS = 2500;

/** Effects that need a cursor to look like themselves get a scripted mouse path first. */
const POINTER_PATH = new Set(["blob-hover", "arrow-field", "fluid"]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function listSlugs() {
  const html = await (await fetch(`${SITE}/components`)).text();
  return [...new Set([...html.matchAll(/data-preview-slug="([^"]+)"/g)].map((m) => m[1]))];
}

async function connect() {
  const profile = mkdtempSync(join(tmpdir(), "sm-posters-"));
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${PORT}`,
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--hide-scrollbars",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try {
      const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      target = tabs.find((t) => t.type === "page");
    } catch {
      // Chrome is still starting.
    }
  }
  if (!target) throw new Error(`Chrome didn't start (CHROME=${CHROME})`);
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => {
    const data = JSON.parse(m.data);
    pending.get(data.id)?.(data);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const close = async () => {
    ws.close();
    const exited = new Promise((r) => chrome.once("exit", r));
    chrome.kill();
    await exited;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  return { send, close };
}

async function capture({ send }, slug) {
  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result
      .result?.value;

  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: `${SITE}/components/${slug}` });
  await sleep(1500);
  // Pin the stage to the poster size and hide the page's own labels on top of it.
  const box = await evaluate(`(async () => {
    const style = document.createElement("style");
    style.textContent = ".stage__canvas{width:${WIDTH}px!important;height:${HEIGHT}px!important;aspect-ratio:auto!important;min-height:0!important}.stage__index,.stage__hint{display:none!important}";
    document.head.append(style);
    const stage = document.querySelector(".stage__canvas");
    stage.scrollIntoView({ block: "center" });
    await new Promise((r) => setTimeout(r, 300));
    const r = stage.getBoundingClientRect();
    return { x: r.x, y: r.y, sx: scrollX, sy: scrollY };
  })()`);
  if (!box) throw new Error("no .stage__canvas on the page");

  if (POINTER_PATH.has(slug)) {
    // A slow S-curve across the frame, ending a little right of centre.
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      await send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: box.x + WIDTH * (0.12 + 0.5 * k),
        y: box.y + HEIGHT * (0.5 - 0.22 * Math.sin(k * Math.PI * 2)),
        pointerType: "mouse",
      });
      await sleep(18);
    }
    await sleep(350);
  } else {
    await sleep(SETTLE_MS);
  }

  const shot = await send("Page.captureScreenshot", {
    format: "webp",
    quality: 72,
    clip: { x: box.x + box.sx, y: box.y + box.sy, width: WIDTH, height: HEIGHT, scale: 1 },
  });
  if (!shot.result?.data) throw new Error(`screenshot failed: ${JSON.stringify(shot.error)}`);
  const file = join(OUT, `${slug}.webp`);
  writeFileSync(file, Buffer.from(shot.result.data, "base64"));
  return file;
}

const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : await listSlugs();
if (!slugs.length)
  throw new Error(`No effects found at ${SITE}/components — is the dev server up?`);
mkdirSync(OUT, { recursive: true });

const browser = await connect();
try {
  for (const slug of slugs) {
    const file = await capture(browser, slug);
    console.log(`✓ ${slug} → ${file.replace(`${process.cwd()}/`, "")}`);
  }
} finally {
  await browser.close();
}
