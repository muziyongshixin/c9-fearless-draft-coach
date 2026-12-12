import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROLES,
  DRAFT_SEQUENCE,
  CHAMPIONS,
  CHAMPION_MAP,
  createSeriesState,
  createPresetSeries,
  applyDraftAction,
  undoLastAction,
  advanceToNextGame,
  getFearlessLockedMap,
  assignBestRoles,
  computeRoleDepthAndPinch,
  evaluateDraft,
  recommendNextActions,
  exportScoutingBriefJson,
  exportScoutingBriefMarkdown
} from '../src/draft_engine.mjs';
import { createAppServer } from '../src/server.mjs';

test('Meta pool integrity: exactly 48 unique champions across all 5 roles with valid profiles and references', () => {
  assert.equal(CHAMPIONS.length, 48, 'Expected exactly 48 champions in 2026 competitive meta pool');
  const seenIds = new Set();
  const roleCounts = { TOP: 0, JGL: 0, MID: 0, BOT: 0, SUP: 0 };

  for (const champ of CHAMPIONS) {
    assert.ok(!seenIds.has(champ.id), `Duplicate champion id: ${champ.id}`);
    seenIds.add(champ.id);
    assert.ok(ROLES.includes(champ.primaryRole), `Invalid primaryRole for ${champ.id}`);
    roleCounts[champ.primaryRole] += 1;
    assert.ok(champ.roles.includes(champ.primaryRole), `${champ.id} roles[] must include primaryRole`);

    const dmgSum = champ.damageProfile.ad + champ.damageProfile.ap + champ.damageProfile.trueDmg;
    assert.ok(Math.abs(dmgSum - 1.0) < 0.001, `Damage profile must sum to 1.0 for ${champ.id} (got ${dmgSum})`);

    for (const key of ['earlyTempo', 'teamfight', 'scaling', 'objectiveControl', 'lanePriority']) {
      const val = champ.ratings[key];
      assert.ok(val >= 0 && val <= 100, `Rating ${key} out of [0,100] for ${champ.id}`);
    }

    for (const partnerId of Object.keys(champ.synergies)) {
      assert.ok(CHAMPION_MAP[partnerId], `Unknown synergy partner ${partnerId} on ${champ.id}`);
    }
    for (const enemyId of Object.keys(champ.counters)) {
      assert.ok(CHAMPION_MAP[enemyId], `Unknown counter target ${enemyId} on ${champ.id}`);
    }
  }

  for (const role of ROLES) {
    assert.ok(roleCounts[role] >= 9, `Expected >= 9 primary champions in ${role}, got ${roleCounts[role]}`);
  }
});

test('Draft sequence integrity: 20 pro draft steps (10 bans + 10 picks) balanced 5/5 per side', () => {
  assert.equal(DRAFT_SEQUENCE.length, 20);
  const counts = { blue_ban: 0, red_ban: 0, blue_pick: 0, red_pick: 0 };
  for (const step of DRAFT_SEQUENCE) {
    counts[`${step.side}_${step.action}`] += 1;
  }
  assert.deepEqual(counts, { blue_ban: 5, red_ban: 5, blue_pick: 5, red_pick: 5 });
});

test('Zero duplicate picks or bans invariant within a single game', () => {
  let state = createSeriesState();
  state = applyDraftAction(state, 'aurora'); // Blue Ban 1
  assert.throws(
    () => applyDraftAction(state, 'aurora'),
    /already picked or banned/i,
    'Should reject banning the same champion twice'
  );

  // Fill remaining 5 Phase 1 bans then pick a champion and verify duplicate pick rejected
  for (const id of ['yone', 'rumble', 'skarner', 'varus', 'rell']) {
    state = applyDraftAction(state, id);
  }
  state = applyDraftAction(state, 'orianna'); // Blue Pick 1
  assert.throws(
    () => applyDraftAction(state, 'orianna'),
    /already picked or banned/i,
    'Should reject picking an already picked champion'
  );
  assert.throws(
    () => applyDraftAction(state, 'aurora'),
    /already picked or banned/i,
    'Should reject picking a banned champion'
  );
});

test('2026 Hard Fearless Bo5 cross-game lockout invariants across Games 1 -> 5', () => {
  let state = createSeriesState({ fearlessMode: 'hard' });

  // Simulate 4 full games of 10 unique picks each (40 unique champions locked by Game 5!)
  const allIds = CHAMPIONS.map((c) => c.id);
  let cursor = 0;

  for (let gameIdx = 0; gameIdx < 4; gameIdx += 1) {
    const lockedBefore = getFearlessLockedMap(state, gameIdx);
    assert.equal(lockedBefore.size, gameIdx * 10, `Game ${gameIdx + 1} should start with ${gameIdx * 10} locked champions`);

    // Pick 10 unique picks (using explicit pick actions to test cross-game lockouts cleanly)
    const blueGamePicks = allIds.slice(cursor, cursor + 5);
    const redGamePicks = allIds.slice(cursor + 5, cursor + 10);
    cursor += 10;

    for (const id of blueGamePicks) {
      state = applyDraftAction(state, id, { side: 'blue', action: 'pick' });
    }
    for (const id of redGamePicks) {
      state = applyDraftAction(state, id, { side: 'red', action: 'pick' });
    }

    state = advanceToNextGame(state, gameIdx % 2 === 0 ? 'blue' : 'red');

    // Verify every picked champion from prior games is now strictly rejected in the new game
    const sampleLocked = blueGamePicks[0];
    assert.throws(
      () => applyDraftAction(state, sampleLocked, { side: 'red', action: 'pick' }),
      /Fearless Locked/i,
      `Champion ${sampleLocked} from Game ${gameIdx + 1} must be locked out for BOTH sides in Game ${gameIdx + 2}`
    );
  }

  const game5Locks = getFearlessLockedMap(state, 4);
  assert.equal(game5Locks.size, 40, 'Game 5 (Silver Scrapes) must have exactly 40 Fearless locked champions');
});

test('Game 3 Fearless Pinch preset & Game 4 Match Point preset lockouts and pinch alerts', () => {
  const g3 = createPresetSeries('game3_fearless_pinch');
  const ev3 = evaluateDraft(g3);
  assert.equal(ev3.gameNumber, 3);
  assert.equal(ev3.fearlessSummary.lockedCount, 20, 'Game 3 preset must have 20 Fearless locked champions');
  assert.ok(ev3.fearlessSummary.pinchAlerts.length >= 2, 'Game 3 preset must surface live Fearless role pinch alerts');
  assert.equal(ev3.turn.side, 'blue');
  assert.equal(ev3.turn.action, 'ban');

  const rec3 = recommendNextActions(g3, { topK: 3 });
  assert.equal(rec3.recommendations.length, 3);
  assert.ok(
    rec3.recommendations.some((r) => r.fearlessPinchValue >= 2.0),
    'Game 3 Blue Ban 4 recommendations must detect Fearless Pinch Ban opportunity'
  );

  const g4 = createPresetSeries('game4_match_point');
  const ev4 = evaluateDraft(g4);
  assert.equal(ev4.gameNumber, 4);
  assert.equal(ev4.fearlessSummary.lockedCount, 30, 'Game 4 preset must have 30 Fearless locked champions');
});

test('Undo action restores prior draft state identically', () => {
  const initial = createPresetSeries('game3_fearless_pinch');
  const beforeEval = evaluateDraft(initial);
  const rec = recommendNextActions(initial, { topK: 1 });
  const afterStep = applyDraftAction(initial, rec.recommendations[0].championId);
  const undone = undoLastAction(afterStep);
  const undoneEval = evaluateDraft(undone);

  assert.equal(undoneEval.turn.stepIndex, beforeEval.turn.stepIndex);
  assert.deepEqual(undoneEval.blueBans, beforeEval.blueBans);
  assert.equal(undoneEval.blueWinProb, beforeEval.blueWinProb);
});

test('Flex pick role assignment places champions into valid optimal roles', () => {
  const assigned = assignBestRoles(['aurora', 'orianna', 'skarner', 'varus', 'rell']);
  const map = Object.fromEntries(assigned.map((p) => [p.championId, p.role]));
  assert.equal(map.orianna, 'MID');
  assert.equal(map.aurora, 'TOP', 'Aurora (MID/TOP flex) should flex cleanly to TOP when Orianna holds MID');
  assert.equal(map.skarner, 'JGL');
  assert.equal(map.varus, 'BOT');
  assert.equal(map.rell, 'SUP');
});

test('Win probability strictly stays within [5, 95] even under extreme compositions', () => {
  // Empty draft
  const emptyEval = evaluateDraft(createSeriesState());
  assert.ok(emptyEval.blueWinProb >= 5 && emptyEval.blueWinProb <= 95);
  assert.ok(Math.abs(emptyEval.blueWinProb + emptyEval.redWinProb - 100) < 0.2);

  // Stacked S+ wombo combo vs weak/imbalanced full-AD comp
  let extreme = createSeriesState();
  for (const id of ['rumble', 'skarner', 'orianna', 'kalista', 'renata']) {
    extreme = applyDraftAction(extreme, id, { side: 'blue', action: 'pick' });
  }
  for (const id of ['renekton', 'leesin', 'corki', 'jhin', 'poppy']) {
    extreme = applyDraftAction(extreme, id, { side: 'red', action: 'pick' });
  }
  const exEval = evaluateDraft(extreme);
  assert.ok(exEval.blueWinProb >= 5 && exEval.blueWinProb <= 95, `Win prob out of bounds: ${exEval.blueWinProb}`);
  assert.ok(exEval.blueWinProb > 60, `Expected stacked S+ synergy comp to strongly favor Blue (got ${exEval.blueWinProb}%)`);
});

test('Damage-mix imbalance penalty: full-AD composition scores significantly worse than balanced AP/AD', () => {
  // Full-AD Blue comp (Ambessa, Vi, Corki, Jhin, Poppy) vs identical Red comp
  const buildComp = (blueIds) => {
    let s = createSeriesState();
    for (const id of blueIds) s = applyDraftAction(s, id, { side: 'blue', action: 'pick' });
    for (const id of ['gnar', 'sejuani', 'ahri', 'ezreal', 'alistar']) {
      s = applyDraftAction(s, id, { side: 'red', action: 'pick' });
    }
    return evaluateDraft(s);
  };

  const fullAdEval = buildComp(['renekton', 'vi', 'corki', 'jhin', 'poppy']);
  const balancedEval = buildComp(['renekton', 'vi', 'orianna', 'jhin', 'braum']);

  assert.ok(fullAdEval.blueDamage.adPct >= 82, `Expected heavy AD skew, got ${fullAdEval.blueDamage.adPct}%`);
  assert.ok(fullAdEval.blueDamage.penalty < 0, 'Heavy full-AD comp must incur negative damage-mix penalty');
  assert.ok(
    balancedEval.blueDamage.penalty > fullAdEval.blueDamage.penalty,
    'Balanced AP/AD composition must score better on damage mix than full-AD trap'
  );
  assert.ok(
    balancedEval.blueWinProb > fullAdEval.blueWinProb,
    `Balanced AP/AD win prob (${balancedEval.blueWinProb}%) should beat full-AD (${fullAdEval.blueWinProb}%)`
  );
});

test('Synergy & Counter directionality: known pro combos and hard counters shift win probability properly', () => {
  // Nocturne + Orianna vs Nocturne + Hwei (same roles, checking explicit synergy bonus)
  let withCombo = createSeriesState();
  for (const id of ['nocturne', 'orianna']) withCombo = applyDraftAction(withCombo, id, { side: 'blue', action: 'pick' });
  const comboEval = evaluateDraft(withCombo);
  assert.ok(
    comboEval.synergyLinks.blue.some((l) => l.pair.includes('nocturne') && l.pair.includes('orianna')),
    'Nocturne + Orianna Ball Delivery combo must be detected'
  );

  // Poppy countering Vi + Ambessa + Rakan (dash-heavy team)
  let counterState = createSeriesState();
  for (const id of ['poppy', 'taliyah']) counterState = applyDraftAction(counterState, id, { side: 'blue', action: 'pick' });
  for (const id of ['ambessa', 'vi', 'rakan']) counterState = applyDraftAction(counterState, id, { side: 'red', action: 'pick' });
  const cntEval = evaluateDraft(counterState);
  assert.ok(cntEval.winProbBreakdown.counterDelta > 2.5, `Expected strong positive counterDelta for Poppy+Taliyah into dash comp (got ${cntEval.winProbBreakdown.counterDelta})`);
});

test('AI Recommender determinism, legality, and ranking stability', () => {
  const g3 = createPresetSeries('game3_fearless_pinch');
  const locked = getFearlessLockedMap(g3);
  const game = g3.games[g3.currentGameIndex];
  const used = new Set([...game.blueBans, ...game.redBans, ...game.bluePicks.map((p) => p.championId), ...game.redPicks.map((p) => p.championId)]);

  const run1 = recommendNextActions(g3, { topK: 3 });
  const run2 = recommendNextActions(g3, { topK: 3 });

  assert.deepEqual(run1, run2, 'Recommender must be 100% deterministic across repeated invocations');
  assert.equal(run1.recommendations.length, 3);
  for (const rec of run1.recommendations) {
    assert.ok(!locked.has(rec.championId), `Recommender must never suggest Fearless locked champion: ${rec.championId}`);
    assert.ok(!used.has(rec.championId), `Recommender must never suggest already used champion: ${rec.championId}`);
    assert.ok(rec.rationale.length > 10, 'Each recommendation must include coach rationale');
  }
  // Verify descending score order
  assert.ok(run1.recommendations[0].compositeScore >= run1.recommendations[1].compositeScore);
  assert.ok(run1.recommendations[1].compositeScore >= run1.recommendations[2].compositeScore);
});

test('Role depth & pinch analyzer flags depleted roles accurately', () => {
  const g3 = createPresetSeries('game3_fearless_pinch');
  const { roleDepth, pinchAlerts } = computeRoleDepthAndPinch(g3);
  assert.ok(roleDepth.BOT.lockedPrimaryCount >= 4, 'Game 3 must reflect 4 primary ADCs locked in Games 1-2');
  assert.ok(roleDepth.JGL.lockedPrimaryCount >= 4, 'Game 3 must reflect 4 primary Junglers locked in Games 1-2');
  assert.ok(pinchAlerts.length > 0, 'Expected active pinch alerts in Game 3');
});

test('Pro Coach Scouting Brief exporter produces complete JSON and Markdown reports', () => {
  const g3 = createPresetSeries('game3_fearless_pinch');
  const briefJson = exportScoutingBriefJson(g3);
  const briefMd = exportScoutingBriefMarkdown(g3);

  assert.equal(briefJson.series.activeGame, 3);
  assert.equal(briefJson.fearlessPool.lockedCount, 20);
  assert.equal(briefJson.nextTurnRecommendations.recommendations.length, 3);
  assert.ok(briefJson.jungleObjectiveTempo.gameplan.length === 3);

  assert.match(briefMd, /Cloud9 Fearless Draft AI/);
  assert.match(briefMd, /Fearless Draft Role Pinch Alerts/);
  assert.match(briefMd, /Jungle & Objective Tempo Gameplan/);
  assert.match(briefMd, /5-Axis Composition Radar Comparison/);
});

test('HTTP Server API integration: health, champions, presets, evaluate, recommend, brief, and HTML UI', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.champions, 48);

    // 2. Champions
    const champsRes = await fetch(`${baseUrl}/api/champions`);
    assert.equal(champsRes.status, 200);
    const champsData = await champsRes.json();
    assert.equal(champsData.count, 48);

    // 3. Preset
    const presetRes = await fetch(`${baseUrl}/api/presets?id=game3_fearless_pinch`);
    assert.equal(presetRes.status, 200);
    const presetData = await presetRes.json();
    assert.equal(presetData.evaluation.fearlessSummary.lockedCount, 20);
    assert.equal(presetData.recommendations.recommendations.length, 3);

    // 4. Evaluate POST
    const evalRes = await fetch(`${baseUrl}/api/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesState: presetData.seriesState })
    });
    assert.equal(evalRes.status, 200);
    const evalData = await evalRes.json();
    assert.ok(evalData.evaluation.blueWinProb >= 5 && evalData.evaluation.blueWinProb <= 95);

    // 5. Recommend POST
    const recRes = await fetch(`${baseUrl}/api/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesState: presetData.seriesState, topK: 3 })
    });
    assert.equal(recRes.status, 200);
    const recData = await recRes.json();
    assert.equal(recData.recommendations.length, 3);

    // 6. Brief POST
    const briefRes = await fetch(`${baseUrl}/api/brief`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesState: presetData.seriesState })
    });
    assert.equal(briefRes.status, 200);
    const briefData = await briefRes.json();
    assert.ok(briefData.markdown.includes('Cloud9'));
    assert.equal(briefData.json.fearlessPool.lockedCount, 20);

    // 7. Static HTML UI & engine ESM route
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('FEARLESS DRAFT AI COACH'));

    const engineRes = await fetch(`${baseUrl}/engine/draft_engine.mjs`);
    assert.equal(engineRes.status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
