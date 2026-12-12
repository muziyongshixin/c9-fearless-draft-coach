#!/usr/bin/env node
/**
 * Builds the zero-backend browser-native static demo (`docs/index.html`) for GitHub Pages
 * by embedding `src/draft_engine.mjs` directly into `public/index.html`.
 * Zero external bundlers or npm dependencies required!
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function stripExports(source) {
  return source
    .replace(/^\s*import\s+.*?;?\s*$/gm, '')
    .replace(/\bexport\s+(const|function|async\s+function)\b/g, '$1');
}

const template = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
const engineSrc = stripExports(fs.readFileSync(path.join(ROOT, 'src', 'draft_engine.mjs'), 'utf8'));

const injectedBlock = `<script>
    window.__C9_DRAFT_ENGINE__ = (function () {
      ${engineSrc}
      return {
        ROLES,
        ROLE_LABELS,
        DRAFT_SEQUENCE,
        CHAMPIONS,
        CHAMPION_MAP,
        PRESET_DEFINITIONS,
        getChampion,
        createEmptyGame,
        createSeriesState,
        cloneSeriesState,
        getFearlessLockedMap,
        isChampionLockedForSide,
        getUsedInGameSet,
        getCurrentTurn,
        assignBestRoles,
        getOpenRoles,
        applyDraftAction,
        undoLastAction,
        advanceToNextGame,
        getSeriesScore,
        computeRoleDepthAndPinch,
        evaluateDraft,
        recommendNextActions,
        createPresetSeries,
        exportScoutingBriefJson,
        exportScoutingBriefMarkdown
      };
    })();
  </script>`;

if (!template.includes('<!-- INJECT_STATIC_ENGINE_HERE -->')) {
  throw new Error('Missing <!-- INJECT_STATIC_ENGINE_HERE --> placeholder in public/index.html');
}

const output = template.replace('<!-- INJECT_STATIC_ENGINE_HERE -->', injectedBlock);
const docsDir = path.join(ROOT, 'docs');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, 'index.html'), output, 'utf8');

console.log(`[build:pages] Wrote standalone zero-backend docs/index.html (${(Buffer.byteLength(output) / 1024).toFixed(1)} KB)`);
