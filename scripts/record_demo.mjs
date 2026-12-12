#!/usr/bin/env node
/**
 * C9 Fearless Draft AI Coach — Zero-Dependency Chrome CDP Demo Video & Hero Screenshot Recorder
 *
 * Uses local Google Chrome (--headless=new) + Node v26 native WebSocket CDP + ffmpeg
 * to capture a crisp 1280x720 hero PNG and a smooth ~30s H.264 MP4 walkthrough.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createAppServer } from '../src/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DEMO_DIR = '/Users/lennoxlv/.gemini/antigravity/scratch/first-100-usd/demo-videos';
const HERO_PNG = path.join(DEMO_DIR, 'c9_fearless_draft_hero.png');
const DOCS_PREVIEW_PNG = path.join(ROOT, 'docs', 'preview.png');
const DEMO_MP4 = path.join(DEMO_DIR, 'c9_fearless_draft_demo.mp4');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PREVIEW_ONLY = process.argv.includes('--preview-only');

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 12;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Page eval error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  async screenshotBuffer() {
    const { data } = await this.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true
    });
    return Buffer.from(data, 'base64');
  }

  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

async function waitForChromeWs(port) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await res.json();
      const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) return pageTarget.webSocketDebuggerUrl;
    } catch {}
    await sleep(150);
  }
  throw new Error('Timed out waiting for headless Chrome DevTools endpoint');
}

async function main() {
  fs.mkdirSync(DEMO_DIR, { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });

  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port: appPort } = server.address();
  const appUrl = `http://127.0.0.1:${appPort}/`;

  const cdpPort = 9340 + Math.floor(Math.random() * 50);
  const userDataDir = `/tmp/c9-chrome-cdp-${Date.now()}`;
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      '--force-device-scale-factor=1',
      '--hide-scrollbars',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  const framesDir = `/tmp/c9-frames-${Date.now()}`;

  try {
    const wsUrl = await waitForChromeWs(cdpPort);
    cdp = new CDPClient(wsUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false
    });

    await cdp.send('Page.navigate', { url: appUrl });
    await sleep(1000);

    // Wait until app has mounted
    for (let i = 0; i < 20; i += 1) {
      const ready = await cdp.evaluate('Boolean(window.__C9_STUDIO__)');
      if (ready) break;
      await sleep(150);
    }

    // Capture crisp Hero Screenshot of Game 3 Fearless Pinch Scenario
    const heroBuf = await cdp.screenshotBuffer();
    fs.writeFileSync(HERO_PNG, heroBuf);
    fs.writeFileSync(DOCS_PREVIEW_PNG, heroBuf);
    console.log(`[record_demo] Saved hero PNG -> ${HERO_PNG} (${(heroBuf.length / 1024).toFixed(1)} KB)`);

    if (PREVIEW_ONLY) {
      return;
    }

    fs.mkdirSync(framesDir, { recursive: true });
    let frameIdx = 0;

    async function captureFrames(seconds) {
      const count = Math.max(1, Math.round(seconds * FPS));
      for (let i = 0; i < count; i += 1) {
        const buf = await cdp.screenshotBuffer();
        const file = path.join(framesDir, `frame_${String(frameIdx++).padStart(5, '0')}.png`);
        fs.writeFileSync(file, buf);
        await sleep(30);
      }
    }

    async function smoothScrollTo(targetY, seconds) {
      const startY = await cdp.evaluate('window.scrollY');
      const steps = Math.max(2, Math.round(seconds * FPS));
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const y = Math.round(startY + (targetY - startY) * ease);
        await cdp.evaluate(`window.scrollTo(0, ${y})`);
        const buf = await cdp.screenshotBuffer();
        const file = path.join(framesDir, `frame_${String(frameIdx++).padStart(5, '0')}.png`);
        fs.writeFileSync(file, buf);
        await sleep(20);
      }
    }

    // Beat 1 (0.0s - 3.5s): Hero View — Game 3 Fearless Pinch Scenario (20 Locked, Blue Ban 4)
    await captureFrames(3.5);

    // Beat 2 (3.5s - 13.0s): Execute live 1-click AI Coach Bans & Picks across Phase 2!
    for (let step = 0; step < 7; step += 1) {
      // Briefly pulse highlight on the #1 button so viewers clearly see the AI click
      await cdp.evaluate(`
        (() => {
          const btn = document.querySelector('.rec-box.rank-1 .rec-action-btn');
          if (btn) btn.style.transform = 'scale(0.96)';
        })()
      `);
      await captureFrames(0.25);
      await cdp.evaluate(`window.__C9_STUDIO__.autoDraftTop1()`);
      await captureFrames(1.1);
    }

    // Hold completed Game 3 Draft (63.0% C9 vs 37.0% Rival)
    await captureFrames(1.5);

    // Beat 3 (14.5s - 19.5s): Scroll down to showcase the 48-Champion Pool & Fearless Lockouts
    const maxScroll = await cdp.evaluate('Math.max(0, document.documentElement.scrollHeight - window.innerHeight)');
    await smoothScrollTo(Math.min(maxScroll, 380), 1.2);
    await captureFrames(1.0);

    // Click BOT role filter to highlight depleted Fearless Bot pool
    await cdp.evaluate(`document.querySelector('[data-role-filter="BOT"]')?.click()`);
    await captureFrames(1.6);

    // Back to ALL and scroll smoothly back to top arena
    await cdp.evaluate(`document.querySelector('[data-role-filter="ALL"]')?.click()`);
    await smoothScrollTo(0, 1.0);

    // Beat 4 (19.5s - 24.5s): Click "Lock & Next Game" -> Advance to Game 4 (30/48 Champions Locked!)
    await cdp.evaluate(`window.__C9_STUDIO__.advanceNextGame()`);
    await captureFrames(2.2);

    // Execute 2 Phase-1 Bans in Game 4 showing dynamic 30-lockout AI recommendations
    await cdp.evaluate(`window.__C9_STUDIO__.autoDraftTop1()`);
    await captureFrames(1.2);
    await cdp.evaluate(`window.__C9_STUDIO__.autoDraftTop1()`);
    await captureFrames(1.4);

    // Beat 5 (24.5s - 30.0s): Open Completed Game 3 & Showcase Pro Coach Scouting Brief Exporter
    await cdp.evaluate(`document.querySelector('[data-game-idx="2"]')?.click()`);
    await captureFrames(0.8);
    await cdp.evaluate(`window.__C9_STUDIO__.openBrief()`);
    await captureFrames(2.2);
    await cdp.evaluate(`document.querySelector('[data-brief-tab="markdown"]')?.click()`);
    await captureFrames(2.5);

    console.log(`[record_demo] Captured ${frameIdx} frames (${(frameIdx / FPS).toFixed(1)}s at ${FPS}fps). Encoding H.264 MP4...`);

    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-framerate', String(FPS),
        '-i', path.join(framesDir, 'frame_%05d.png'),
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-r', '30',
        '-crf', '18',
        '-preset', 'medium',
        '-movflags', '+faststart',
        '-vf', `scale=${WIDTH}:${HEIGHT}`,
        DEMO_MP4
      ],
      { stdio: 'pipe' }
    );

    const mp4Stats = fs.statSync(DEMO_MP4);
    console.log(`[record_demo] Encoded ${DEMO_MP4} (${(mp4Stats.size / (1024 * 1024)).toFixed(2)} MB)`);
  } finally {
    cdp?.close();
    chrome.kill('SIGTERM');
    await Promise.race([
      new Promise((resolve) => chrome.once('exit', resolve)),
      sleep(1000)
    ]);
    await new Promise((resolve) => server.close(resolve));
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    if (fs.existsSync(framesDir)) {
      try { fs.rmSync(framesDir, { recursive: true, force: true }); } catch {}
    }
  }
}

main().catch((err) => {
  console.error('[record_demo] Error:', err);
  process.exit(1);
});
