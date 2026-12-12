/**
 * C9 Fearless Draft AI Coach — Zero-Dependency HTTP & JSON API Server
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CHAMPIONS,
  ROLES,
  DRAFT_SEQUENCE,
  PRESET_DEFINITIONS,
  createPresetSeries,
  createSeriesState,
  evaluateDraft,
  recommendNextActions,
  exportScoutingBriefJson,
  exportScoutingBriefMarkdown
} from './draft_engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) {
        reject(new Error('Request payload exceeds 2MB limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function resolveSeriesFromBody(body) {
  if (body && body.seriesState && Array.isArray(body.seriesState.games)) {
    return body.seriesState;
  }
  if (body && Array.isArray(body.games)) {
    return body;
  }
  if (body && typeof body.presetId === 'string') {
    return createPresetSeries(body.presetId);
  }
  return createSeriesState();
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, {
          status: 'ok',
          service: 'c9-fearless-draft-coach',
          version: '1.0.0',
          champions: CHAMPIONS.length,
          fearlessRuleSet: '2026-hard-fearless-bo5'
        });
      }

      if (req.method === 'GET' && pathname === '/api/champions') {
        return sendJson(res, 200, {
          roles: ROLES,
          draftSequence: DRAFT_SEQUENCE,
          count: CHAMPIONS.length,
          champions: CHAMPIONS
        });
      }

      if (req.method === 'GET' && pathname === '/api/presets') {
        const presetId = url.searchParams.get('id');
        if (presetId) {
          const state = createPresetSeries(presetId);
          return sendJson(res, 200, {
            preset: PRESET_DEFINITIONS[presetId] || PRESET_DEFINITIONS.game3_fearless_pinch,
            seriesState: state,
            evaluation: evaluateDraft(state),
            recommendations: recommendNextActions(state, { topK: 3 })
          });
        }
        return sendJson(res, 200, {
          presets: Object.values(PRESET_DEFINITIONS)
        });
      }

      if (req.method === 'POST' && pathname === '/api/evaluate') {
        const body = await readJsonBody(req);
        const seriesState = resolveSeriesFromBody(body);
        const gameIndex = body.gameIndex ?? seriesState.currentGameIndex;
        const evaluation = evaluateDraft(seriesState, gameIndex);
        const recommendations = recommendNextActions(seriesState, {
          gameIndex,
          topK: body.topK ?? 3
        });
        return sendJson(res, 200, { evaluation, recommendations });
      }

      if (req.method === 'POST' && pathname === '/api/recommend') {
        const body = await readJsonBody(req);
        const seriesState = resolveSeriesFromBody(body);
        const result = recommendNextActions(seriesState, {
          gameIndex: body.gameIndex ?? seriesState.currentGameIndex,
          side: body.side,
          action: body.action,
          topK: body.topK ?? 3
        });
        return sendJson(res, 200, result);
      }

      if (req.method === 'POST' && pathname === '/api/brief') {
        const body = await readJsonBody(req);
        const seriesState = resolveSeriesFromBody(body);
        const gameIndex = body.gameIndex ?? seriesState.currentGameIndex;
        return sendJson(res, 200, {
          json: exportScoutingBriefJson(seriesState, gameIndex),
          markdown: exportScoutingBriefMarkdown(seriesState, gameIndex)
        });
      }

      if (req.method === 'GET' && pathname === '/engine/draft_engine.mjs') {
        const enginePath = path.resolve(__dirname, 'draft_engine.mjs');
        const content = fs.readFileSync(enginePath);
        res.writeHead(200, {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Content-Length': content.length,
          'Cache-Control': 'no-store'
        });
        res.end(content);
        return;
      }

      // Static frontend serving
      if (req.method === 'GET') {
        const cleanPath = pathname === '/' ? '/index.html' : pathname;
        const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
        if (!resolved.startsWith(PUBLIC_DIR)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
          const ext = path.extname(resolved).toLowerCase();
          const content = fs.readFileSync(resolved);
          res.writeHead(200, {
            'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
            'Content-Length': content.length
          });
          res.end(content);
          return;
        }
      }

      sendJson(res, 404, { error: `Route not found: ${req.method} ${pathname}` });
    } catch (err) {
      sendJson(res, 400, { error: err?.message || 'Bad Request' });
    }
  });
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const PORT = Number(process.env.PORT || 3909);
  const server = createAppServer();
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`[C9 Fearless Draft AI Coach] Broadcast Studio listening at http://127.0.0.1:${PORT}`);
  });
}
