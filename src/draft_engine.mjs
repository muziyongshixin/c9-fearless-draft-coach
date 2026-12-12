/**
 * C9 Fearless Draft AI Coach — Zero-Dependency Pure ESM Analytics Engine
 *
 * Implements:
 *  - 48-champion 2026 competitive League of Legends meta pool across TOP/JGL/MID/BOT/SUP
 *  - Official 2026 Riot Hard Fearless Draft Bo5 cross-game lockout tracker (Games 1–5)
 *  - Dynamic Role Depth & Pinch-Ban Vulnerability Analyzer
 *  - Multi-factor Win Probability Engine (Synergy, Counters, Damage Profile, Comp Shape, Objective Tempo, Fearless Attrition)
 *  - 5-Axis Composition Radar + Jungle/Objective Tempo Plan (Voidgrubs / Atakhan / Baron)
 *  - Deterministic Top-3 AI Pick & Ban Recommender with Coach Explanations
 *  - Pro Coach Scouting Brief Exporter (Markdown & JSON)
 */

export const ROLES = ['TOP', 'JGL', 'MID', 'BOT', 'SUP'];

export const ROLE_LABELS = {
  TOP: 'Top Lane',
  JGL: 'Jungle',
  MID: 'Mid Lane',
  BOT: 'Bot (ADC)',
  SUP: 'Support'
};

/**
 * Standard 20-step competitive pro LoL draft order.
 * Phase 1 Bans (6) -> Phase 1 Picks (6) -> Phase 2 Bans (4) -> Phase 2 Picks (4)
 */
export const DRAFT_SEQUENCE = [
  { stepIndex: 0, phase: 'BAN_1', side: 'blue', action: 'ban', slot: 1, label: 'Blue Ban 1' },
  { stepIndex: 1, phase: 'BAN_1', side: 'red', action: 'ban', slot: 1, label: 'Red Ban 1' },
  { stepIndex: 2, phase: 'BAN_1', side: 'blue', action: 'ban', slot: 2, label: 'Blue Ban 2' },
  { stepIndex: 3, phase: 'BAN_1', side: 'red', action: 'ban', slot: 2, label: 'Red Ban 2' },
  { stepIndex: 4, phase: 'BAN_1', side: 'blue', action: 'ban', slot: 3, label: 'Blue Ban 3' },
  { stepIndex: 5, phase: 'BAN_1', side: 'red', action: 'ban', slot: 3, label: 'Red Ban 3' },

  { stepIndex: 6, phase: 'PICK_1', side: 'blue', action: 'pick', slot: 1, label: 'Blue Pick 1 (B1)' },
  { stepIndex: 7, phase: 'PICK_1', side: 'red', action: 'pick', slot: 1, label: 'Red Pick 1 (R1)' },
  { stepIndex: 8, phase: 'PICK_1', side: 'red', action: 'pick', slot: 2, label: 'Red Pick 2 (R2)' },
  { stepIndex: 9, phase: 'PICK_1', side: 'blue', action: 'pick', slot: 2, label: 'Blue Pick 2 (B2)' },
  { stepIndex: 10, phase: 'PICK_1', side: 'blue', action: 'pick', slot: 3, label: 'Blue Pick 3 (B3)' },
  { stepIndex: 11, phase: 'PICK_1', side: 'red', action: 'pick', slot: 3, label: 'Red Pick 3 (R3)' },

  { stepIndex: 12, phase: 'BAN_2', side: 'red', action: 'ban', slot: 4, label: 'Red Ban 4' },
  { stepIndex: 13, phase: 'BAN_2', side: 'blue', action: 'ban', slot: 4, label: 'Blue Ban 4' },
  { stepIndex: 14, phase: 'BAN_2', side: 'red', action: 'ban', slot: 5, label: 'Red Ban 5' },
  { stepIndex: 15, phase: 'BAN_2', side: 'blue', action: 'ban', slot: 5, label: 'Blue Ban 5' },

  { stepIndex: 16, phase: 'PICK_2', side: 'red', action: 'pick', slot: 4, label: 'Red Pick 4 (R4)' },
  { stepIndex: 17, phase: 'PICK_2', side: 'blue', action: 'pick', slot: 4, label: 'Blue Pick 4 (B4)' },
  { stepIndex: 18, phase: 'PICK_2', side: 'blue', action: 'pick', slot: 5, label: 'Blue Pick 5 (B5)' },
  { stepIndex: 19, phase: 'PICK_2', side: 'red', action: 'pick', slot: 5, label: 'Red Pick 5 (R5)' }
];

const TIER_POWER = {
  'S+': 2.6,
  S: 1.7,
  A: 0.7,
  B: -0.3
};

/**
 * 48-champion 2026 competitive meta pool across all 5 roles:
 * TOP (10), JGL (10), MID (10), BOT (9), SUP (9) = 48 champions.
 */
export const CHAMPIONS = [
  // ========================= TOP (10) =========================
  {
    id: 'ambessa',
    name: 'Ambessa',
    title: 'Matriarch of War',
    primaryRole: 'TOP',
    roles: ['TOP', 'JGL'],
    monogram: 'AMB',
    accent: '#D95D39',
    tier: 'S+',
    baseWinRate: 52.4,
    proPresence: 82,
    archetypes: ['engage', 'split', 'ad_carry', 'early_tempo'],
    damageProfile: { ad: 0.92, ap: 0.0, trueDmg: 0.08 },
    ratings: { earlyTempo: 84, teamfight: 86, scaling: 82, objectiveControl: 76, lanePriority: 85 },
    synergies: {
      orianna: { score: 2.3, reason: 'Public Execution dive delivers Orianna Shockwave straight onto backline carries' },
      sejuani: { score: 1.8, reason: 'Rapid melee autos instantly stack Sejuani Permafrost in top-river skirmishes' },
      rakan: { score: 1.6, reason: 'Layered backline dive follow-up breaks immobile carry formations' }
    },
    counters: {
      gnar: { score: 1.9, reason: 'Relentless dash chains punish Mini-Gnar spacing before Mega bar fills' },
      rumble: { score: 1.6, reason: 'Dashes exit Equalizer instantly and win extended sidelane all-ins' },
      jinx: { score: 1.7, reason: 'Unstoppable backline access erases immobile hypercarries' }
    }
  },
  {
    id: 'ksante',
    name: "K'Sante",
    title: 'Pride of Nazumah',
    primaryRole: 'TOP',
    roles: ['TOP', 'MID'],
    monogram: 'KSA',
    accent: '#C99B3B',
    tier: 'S+',
    baseWinRate: 51.8,
    proPresence: 88,
    archetypes: ['frontline', 'protect', 'pick', 'scaling'],
    damageProfile: { ad: 0.78, ap: 0.0, trueDmg: 0.22 },
    ratings: { earlyTempo: 68, teamfight: 88, scaling: 87, objectiveControl: 84, lanePriority: 74 },
    synergies: {
      orianna: { score: 1.9, reason: 'Unkillable anchor holds space while Command: Protect amplifies resistances' },
      jinx: { score: 1.8, reason: 'Path Maker peels divers and sets up Get Excited reset chains' },
      azr: null
    },
    counters: {
      renekton: { score: 1.5, reason: 'Outscales early lane aggression and denies tower dives with Path Maker' },
      vi: { score: 1.6, reason: 'All Out isolates Vi away from her backline follow-up after Cease and Desist' },
      syndra: { score: 1.4, reason: 'Unstoppable W negates Scatter the Weak stun windows' }
    }
  },
  {
    id: 'rumble',
    name: 'Rumble',
    title: 'Mechanized Menace',
    primaryRole: 'TOP',
    roles: ['TOP', 'MID'],
    monogram: 'RMB',
    accent: '#E85D04',
    tier: 'S+',
    baseWinRate: 52.6,
    proPresence: 86,
    archetypes: ['engage', 'ap_carry', 'early_tempo', 'poke'],
    damageProfile: { ad: 0.05, ap: 0.95, trueDmg: 0.0 },
    ratings: { earlyTempo: 91, teamfight: 94, scaling: 76, objectiveControl: 93, lanePriority: 92 },
    synergies: {
      vi: { score: 2.2, reason: 'Cease and Desist locks primary carry inside full Equalizer burn duration' },
      skarner: { score: 2.4, reason: 'Impale drags multiple targets directly down the Equalizer carpet' },
      rell: { score: 2.3, reason: 'Magnet Storm clusters 3+ enemies for game-ending Equalizer wombo' },
      varus: { score: 1.6, reason: 'Chain of Corruption root guarantees instant Equalizer kill threat' }
    },
    counters: {
      ksante: { score: 1.8, reason: 'Flamespitter wave shove and magic shred bully K’Sante pre-6' },
      ornn: { score: 1.9, reason: 'Dominates lane priority for first Voidgrubs before Ornn scales' },
      maokai: { score: 1.5, reason: 'Punishes melee engage clusters around Dragon and Atakhan pits' }
    }
  },
  {
    id: 'renekton',
    name: 'Renekton',
    title: 'Butcher of the Sands',
    primaryRole: 'TOP',
    roles: ['TOP'],
    monogram: 'RNK',
    accent: '#2D936C',
    tier: 'S',
    baseWinRate: 50.9,
    proPresence: 68,
    archetypes: ['early_tempo', 'frontline', 'pick'],
    damageProfile: { ad: 0.9, ap: 0.1, trueDmg: 0.0 },
    ratings: { earlyTempo: 93, teamfight: 72, scaling: 58, objectiveControl: 80, lanePriority: 91 },
    synergies: {
      nidalee: { score: 2.5, reason: 'Point-and-click Ruthless Predator stun guarantees max-range Javelin Toss dive' },
      taliyah: { score: 2.2, reason: 'Empowered W locks targets cleanly onto Seismic Shove combo' },
      sejuani: { score: 1.9, reason: 'Triple-hit empowered W instantly triggers Sejuani Permafrost for lethal top dives' }
    },
    counters: {
      jax: { score: 1.6, reason: 'Controls early waves and Voidgrubs prio before Jax reaches 2 items' },
      camille: { score: 1.7, reason: 'Empowered W shatters Adaptive Defenses shield in every trade' },
      ambessa: { score: 1.5, reason: 'Point-and-click stun interrupts Ambessa short-trade tempo in lane' }
    }
  },
  {
    id: 'jax',
    name: 'Jax',
    title: 'Grandmaster at Arms',
    primaryRole: 'TOP',
    roles: ['TOP', 'JGL'],
    monogram: 'JAX',
    accent: '#7B61FF',
    tier: 'S',
    baseWinRate: 51.3,
    proPresence: 64,
    archetypes: ['split', 'scaling', 'ad_carry', 'pick'],
    damageProfile: { ad: 0.68, ap: 0.32, trueDmg: 0.0 },
    ratings: { earlyTempo: 70, teamfight: 78, scaling: 94, objectiveControl: 78, lanePriority: 73 },
    synergies: {
      ahri: { score: 1.7, reason: 'High-tempo 1-3-1 sidelane collapse with Charm + Leap Strike follow-up' },
      orianna: { score: 2.0, reason: 'Leap Strike + Counter Strike delivers Shockwave into the entire enemy team' },
      rakan: { score: 1.6, reason: 'Synchronized multi-target stun chain in flanking teamfights' }
    },
    counters: {
      camille: { score: 2.1, reason: 'Counter Strike dodges Precision Protocol true damage completely' },
      kalista: { score: 1.8, reason: 'Counter Strike nullifies Rend stacking during dive windows' },
      xinzhao: { score: 1.5, reason: 'Negates Xin Zhao auto-attack knockup in skirmishes' }
    }
  },
  {
    id: 'gnar',
    name: 'Gnar',
    title: 'The Missing Link',
    primaryRole: 'TOP',
    roles: ['TOP'],
    monogram: 'GNR',
    accent: '#E07A5F',
    tier: 'S',
    baseWinRate: 51.1,
    proPresence: 71,
    archetypes: ['engage', 'split', 'frontline', 'scaling'],
    damageProfile: { ad: 0.85, ap: 0.15, trueDmg: 0.0 },
    ratings: { earlyTempo: 76, teamfight: 89, scaling: 84, objectiveControl: 85, lanePriority: 81 },
    synergies: {
      orianna: { score: 2.1, reason: 'GNAR! wall slam chains cleanly into Command: Shockwave' },
      hwei: { score: 1.9, reason: 'Mega-Gnar CC chain traps enemies inside Hwei Spiraling Despair' },
      ezreal: { score: 1.5, reason: 'Ranged kite + Mega-Gnar disengage dominates neutral river dances' }
    },
    counters: {
      ksante: { score: 1.7, reason: 'Ranged Mini-Gnar harass chips K’Sante down and dictates sidelane waves' },
      ornn: { score: 1.6, reason: 'Hyper max-HP percent magic damage melts Ornn in sidelanes' },
      renekton: { score: 1.4, reason: 'Hop spacing avoids Crocodile engage and outscales after Cleaver' }
    }
  },
  {
    id: 'gragas',
    name: 'Gragas',
    title: 'The Rabble Rouser',
    primaryRole: 'TOP',
    roles: ['TOP', 'JGL', 'MID'],
    monogram: 'GRG',
    accent: '#B56576',
    tier: 'A',
    baseWinRate: 50.6,
    proPresence: 52,
    archetypes: ['protect', 'pick', 'frontline', 'ap_carry'],
    damageProfile: { ad: 0.08, ap: 0.92, trueDmg: 0.0 },
    ratings: { earlyTempo: 74, teamfight: 86, scaling: 77, objectiveControl: 82, lanePriority: 76 },
    synergies: {
      yasuo: null,
      corki: { score: 1.7, reason: 'Explosive Cask resets dive attempts while Corki pokes freely' },
      varus: { score: 1.6, reason: 'Body Slam + Cask neutralizes hard-engage counters to immobile Varus' }
    },
    counters: {
      jax: { score: 2.0, reason: 'Body Slam interrupts Leap Strike mid-air and neutralizes split push' },
      ambessa: { score: 1.8, reason: 'Instant disengage breaks Ambessa dash momentum in lane and teamfights' },
      kennen: null,
      renekton: { score: 1.6, reason: 'Cancels Slice-and-Dice dashes with Body Slam priority' }
    }
  },
  {
    id: 'ornn',
    name: 'Ornn',
    title: 'Fire Below the Mountain',
    primaryRole: 'TOP',
    roles: ['TOP'],
    monogram: 'ORN',
    accent: '#C14953',
    tier: 'A',
    baseWinRate: 51.0,
    proPresence: 49,
    archetypes: ['frontline', 'engage', 'scaling'],
    damageProfile: { ad: 0.35, ap: 0.65, trueDmg: 0.0 },
    ratings: { earlyTempo: 60, teamfight: 92, scaling: 95, objectiveControl: 86, lanePriority: 64 },
    synergies: {
      jinx: { score: 2.2, reason: 'Masterwork item upgrades + Call of the Forge God create unstoppable late-game fights' },
      azir: { score: 2.0, reason: 'Long-range primary engage unlocks Azir DPS scaling with mythic item gold value' },
      syndra: { score: 1.6, reason: 'Forge God brittle knockup confirms easy Syndra stun chains' }
    },
    counters: {
      gnar: { score: 1.2, reason: 'Unstoppable W ignores Mega-Gnar stun and brings superior 5v5 engage' },
      jhin: { score: 1.6, reason: 'Long-range Forge God forces flashes from immobile ADCs' }
    }
  },
  {
    id: 'gwen',
    name: 'Gwen',
    title: 'Hallowed Seamstress',
    primaryRole: 'TOP',
    roles: ['TOP'],
    monogram: 'GWN',
    accent: '#38B6FF',
    tier: 'S',
    baseWinRate: 51.5,
    proPresence: 58,
    archetypes: ['split', 'ap_carry', 'scaling'],
    damageProfile: { ad: 0.12, ap: 0.56, trueDmg: 0.32 },
    ratings: { earlyTempo: 67, teamfight: 80, scaling: 95, objectiveControl: 79, lanePriority: 71 },
    synergies: {
      sejuani: { score: 1.9, reason: 'High attack speed procs Permafrost and Sejuani frontline lets Gwen free-cut' },
      nocturne: { score: 1.7, reason: 'Paranoia vision denial allows Gwen Hallowed Mist flanks without poke' },
      rell: { score: 1.8, reason: 'Clusters enemy frontline so Needlework pierces 3+ champions simultaneously' }
    },
    counters: {
      ksante: { score: 2.5, reason: 'True-damage Snip Snip shreds K’Sante armor stacking at every stage' },
      ornn: { score: 2.4, reason: 'Completely ignores Ornn tank stats with max-HP magic + true damage' },
      skarner: { score: 2.1, reason: 'Hallowed Mist denies Skarner engage and shreds his HP pool in seconds' }
    }
  },
  {
    id: 'camille',
    name: 'Camille',
    title: 'The Steel Shadow',
    primaryRole: 'TOP',
    roles: ['TOP', 'SUP'],
    monogram: 'CML',
    accent: '#4CC9F0',
    tier: 'A',
    baseWinRate: 50.8,
    proPresence: 47,
    archetypes: ['pick', 'split', 'ad_carry', 'scaling'],
    damageProfile: { ad: 0.62, ap: 0.0, trueDmg: 0.38 },
    ratings: { earlyTempo: 74, teamfight: 76, scaling: 90, objectiveControl: 72, lanePriority: 72 },
    synergies: {
      galio: null,
      taliyah: { score: 2.1, reason: 'Hextech Ultimatum traps target while Taliyah threads wall + Seismic Shove' },
      nocturne: { score: 2.2, reason: 'Global pick isolation guarantees zero-counterplay sidelane kills' },
      ahri: { score: 1.7, reason: 'Hyper-mobile pick duo punishes any split wave push' }
    },
    counters: {
      gwen: { score: 1.7, reason: 'Hookshot mobility dictates trades around Gwen Mist cooldown' },
      ziggs: { score: 1.9, reason: 'Hextech Ultimatum locks down artillery mages with zero escape' },
      jinx: { score: 1.8, reason: 'Unstoppable single-target lockdown erases immobile carries' }
    }
  },

  // ========================= JGL (10) =========================
  {
    id: 'skarner',
    name: 'Skarner',
    title: 'Primordial Sovereign',
    primaryRole: 'JGL',
    roles: ['JGL', 'TOP'],
    monogram: 'SKR',
    accent: '#7209B7',
    tier: 'S+',
    baseWinRate: 52.8,
    proPresence: 91,
    archetypes: ['engage', 'frontline', 'pick', 'early_tempo'],
    damageProfile: { ad: 0.72, ap: 0.28, trueDmg: 0.0 },
    ratings: { earlyTempo: 85, teamfight: 94, scaling: 83, objectiveControl: 92, lanePriority: 84 },
    synergies: {
      rumble: { score: 2.4, reason: 'Multi-man Impale locks enemy carries directly onto Equalizer' },
      orianna: { score: 2.2, reason: 'Ixtal’s Impact through walls delivers sudden Shockwave angles' },
      kalista: { score: 1.8, reason: 'Dominates early river skirmishes and secures Voidgrubs on spawn' }
    },
    counters: {
      varus: { score: 1.8, reason: 'Terrain-ignoring E flanks punish Flash-down immobile ADCs' },
      syndra: { score: 1.6, reason: 'Tanky engage flanks bypass mid-lane zone control' },
      viego: { score: 1.7, reason: 'Out-tempos early skirmishes and denies reset chains with Impale suppression' }
    }
  },
  {
    id: 'vi',
    name: 'Vi',
    title: 'Piltover Enforcer',
    primaryRole: 'JGL',
    roles: ['JGL'],
    monogram: 'VI',
    accent: '#F72585',
    tier: 'S+',
    baseWinRate: 52.1,
    proPresence: 85,
    archetypes: ['engage', 'pick', 'early_tempo', 'frontline'],
    damageProfile: { ad: 0.94, ap: 0.0, trueDmg: 0.06 },
    ratings: { earlyTempo: 87, teamfight: 84, scaling: 73, objectiveControl: 86, lanePriority: 85 },
    synergies: {
      ahri: { score: 2.5, reason: 'Classic pro pick duo: Cease and Desist guarantees Charm kill from fog' },
      aurora: { score: 2.2, reason: 'Point-and-click dive traps carries inside Between Worlds arena' },
      kaisa: { score: 2.3, reason: 'Instant Plasma stack + Killer Instinct dive erases priority targets' },
      rumble: { score: 2.2, reason: 'Lockdown sets up full-damage Equalizer across river chokes' }
    },
    counters: {
      kalista: { score: 2.0, reason: 'Unstoppable R completely bypasses Martial Poise kiting' },
      ezreal: { score: 1.8, reason: 'Follows Arcane Shift cleanly and forces defensive builds' },
      azir: { score: 1.7, reason: 'Punishes Azir before 3-item spike with guaranteed mid-lane ganks' }
    }
  },
  {
    id: 'sejuani',
    name: 'Sejuani',
    title: 'Fury of the North',
    primaryRole: 'JGL',
    roles: ['JGL', 'TOP'],
    monogram: 'SEJ',
    accent: '#48CAE4',
    tier: 'S+',
    baseWinRate: 51.7,
    proPresence: 79,
    archetypes: ['frontline', 'engage', 'protect'],
    damageProfile: { ad: 0.35, ap: 0.65, trueDmg: 0.0 },
    ratings: { earlyTempo: 79, teamfight: 89, scaling: 80, objectiveControl: 87, lanePriority: 77 },
    synergies: {
      yone: { score: 2.4, reason: 'Melee mid hyper-stacks Permafrost for lethal 2v2 mid/jungle control' },
      sylas: { score: 2.2, reason: 'Melee passive chains turn every river contest into instant stuns' },
      renekton: { score: 2.0, reason: 'Guaranteed top-dive lockdown secures Herald and Voidgrubs cleanly' },
      ambessa: { score: 1.9, reason: 'High melee cadence procs Permafrost reliably in mid-game fights' }
    },
    counters: {
      nidalee: { score: 1.7, reason: 'Glacial Prison catches fragile AP junglers and brings far superior 5v5 frontline' },
      zyra: { score: 1.6, reason: 'Long-range engage punishes immobile jungle mages around Baron' }
    }
  },
  {
    id: 'maokai',
    name: 'Maokai',
    title: 'Twisted Treant',
    primaryRole: 'JGL',
    roles: ['JGL', 'SUP'],
    monogram: 'MAO',
    accent: '#52B788',
    tier: 'S',
    baseWinRate: 51.6,
    proPresence: 74,
    archetypes: ['engage', 'frontline', 'protect', 'poke'],
    damageProfile: { ad: 0.1, ap: 0.9, trueDmg: 0.0 },
    ratings: { earlyTempo: 76, teamfight: 90, scaling: 81, objectiveControl: 95, lanePriority: 78 },
    synergies: {
      varus: { score: 2.0, reason: 'Sapling vision + Nature’s Grasp setups create oppressive objective poke' },
      jhin: { score: 2.1, reason: 'Twisted Advance + Sapling slow confirms effortless Deadly Flourish roots' },
      ziggs: { score: 1.9, reason: 'Complete Dragon/Atakhan pit control with saplings and Hexplosive zoning' }
    },
    counters: {
      nidalee: { score: 1.8, reason: 'Sapling vision denies fog spears and Twisted Advance locks her down' },
      kalista: { score: 1.7, reason: 'Point-and-click root ignores dashes completely' },
      kaisa: { score: 1.5, reason: 'Zone control prevents isolated Kai’Sa flank angles' }
    }
  },
  {
    id: 'leesin',
    name: 'Lee Sin',
    title: 'The Blind Monk',
    primaryRole: 'JGL',
    roles: ['JGL'],
    monogram: 'LEE',
    accent: '#F4A261',
    tier: 'S',
    baseWinRate: 50.8,
    proPresence: 66,
    archetypes: ['early_tempo', 'pick', 'ad_carry'],
    damageProfile: { ad: 0.9, ap: 0.1, trueDmg: 0.0 },
    ratings: { earlyTempo: 95, teamfight: 76, scaling: 62, objectiveControl: 88, lanePriority: 92 },
    synergies: {
      syndra: { score: 1.9, reason: 'Dominant early mid-2v2 skirmish pressure unlocks full river ownership' },
      ahri: { score: 1.8, reason: 'High-tempo pick synergy snowballs early Voidgrubs and herald towers' },
      orianna: { score: 2.1, reason: 'Ward-hop Insec kick delivers Shockwave right onto backline carries' }
    },
    counters: {
      zyra: { score: 2.1, reason: 'Early invades punish fragile clearing speed before first item' },
      viego: { score: 1.6, reason: 'Wins level 3–6 river 1v1s and controls tempo before Viego scales' },
      jinx: { score: 1.5, reason: 'Dragon’s Rage kick displaces immobile carries into lethal range' }
    }
  },
  {
    id: 'nocturne',
    name: 'Nocturne',
    title: 'Eternal Nightmare',
    primaryRole: 'JGL',
    roles: ['JGL'],
    monogram: 'NOC',
    accent: '#5A189A',
    tier: 'S',
    baseWinRate: 51.9,
    proPresence: 70,
    archetypes: ['pick', 'engage', 'early_tempo'],
    damageProfile: { ad: 0.92, ap: 0.08, trueDmg: 0.0 },
    ratings: { earlyTempo: 82, teamfight: 84, scaling: 74, objectiveControl: 83, lanePriority: 81 },
    synergies: {
      orianna: { score: 2.7, reason: 'Iconic Nocturne-Orianna Ball Delivery: global Paranoia + unstoppable Shockwave' },
      aurora: { score: 2.1, reason: 'Darkness masks Between Worlds flank entries for instant teamfight wins' },
      camille: { score: 2.2, reason: 'Global dive pick duo deletes any sidelane split-pusher on vision' }
    },
    counters: {
      ziggs: { score: 2.1, reason: 'Paranoia vision denial completely breaks poke siege positioning' },
      jhin: { score: 1.9, reason: 'Forces flashes on cooldown and interrupts Curtain Call channels' },
      varus: { score: 1.8, reason: 'Spellshield blocks Chain of Corruption while diving immobile ADC' }
    }
  },
  {
    id: 'viego',
    name: 'Viego',
    title: 'The Ruined King',
    primaryRole: 'JGL',
    roles: ['JGL'],
    monogram: 'VGO',
    accent: '#2EC4B6',
    tier: 'S',
    baseWinRate: 51.4,
    proPresence: 67,
    archetypes: ['ad_carry', 'scaling', 'pick'],
    damageProfile: { ad: 0.88, ap: 0.12, trueDmg: 0.0 },
    ratings: { earlyTempo: 77, teamfight: 87, scaling: 88, objectiveControl: 85, lanePriority: 78 },
    synergies: {
      nautilus: { score: 2.0, reason: 'Guaranteed first pick triggers Viego Sovereign possession reset chain' },
      rell: { score: 1.9, reason: 'AoE lockup drops first enemy fast to snowball resets' },
      ahri: { score: 2.0, reason: 'Pick-burst duo reliably secures the opening kill in river skirmishes' }
    },
    counters: {
      sejuani: { score: 1.6, reason: 'Blade of the Ruined King percent-HP shred melts tank junglers mid-game' },
      maokai: { score: 1.5, reason: 'Out-duels tank junglers on Baron and Atakhan neutral contests' }
    }
  },
  {
    id: 'zyra',
    name: 'Zyra',
    title: 'Rise of the Thorns',
    primaryRole: 'JGL',
    roles: ['JGL', 'SUP'],
    monogram: 'ZYR',
    accent: '#9D4EDD',
    tier: 'A',
    baseWinRate: 51.1,
    proPresence: 53,
    archetypes: ['ap_carry', 'poke', 'early_tempo'],
    damageProfile: { ad: 0.04, ap: 0.96, trueDmg: 0.0 },
    ratings: { earlyTempo: 86, teamfight: 82, scaling: 75, objectiveControl: 94, lanePriority: 88 },
    synergies: {
      corki: { score: 2.1, reason: 'AD mid + AP fast-clear jungle creates textbook dual-threat poke siege' },
      yone: { score: 2.0, reason: 'Fixes heavy AD mid/top damage profile while Stranglethorns layers with Fate Sealed' },
      jhin: { score: 1.9, reason: 'Plant harass + Grasping Roots chains seamlessly into Deadly Flourish' }
    },
    counters: {
      skarner: { score: 1.7, reason: 'Zone denial plants + Stranglethorns punish telegraphed river walks' },
      alistar: { score: 1.6, reason: 'Counter-engage zone control discourages headbutt dives' }
    }
  },
  {
    id: 'xinzhao',
    name: 'Xin Zhao',
    title: 'Seneschal of Demacia',
    primaryRole: 'JGL',
    roles: ['JGL'],
    monogram: 'XIN',
    accent: '#3A86FF',
    tier: 'S',
    baseWinRate: 51.5,
    proPresence: 69,
    archetypes: ['early_tempo', 'engage', 'frontline'],
    damageProfile: { ad: 0.9, ap: 0.1, trueDmg: 0.0 },
    ratings: { earlyTempo: 92, teamfight: 83, scaling: 69, objectiveControl: 89, lanePriority: 90 },
    synergies: {
      orianna: { score: 2.1, reason: 'Audacious Charge + Crescent Guard zone creates immaculate Shockwave setups' },
      taliyah: { score: 1.9, reason: 'Early 2v2 skirmish dominance controls every Voidgrub and early Dragon' },
      aurora: { score: 1.8, reason: 'Locks backline in place while Crescent Guard absorbs ranged retaliation' }
    },
    counters: {
      ezreal: { score: 1.7, reason: 'Crescent Guard completely negates ranged poke from outside the circle' },
      jhin: { score: 1.7, reason: 'Invulnerability zone blanks Curtain Call during Baron fights' },
      hwei: { score: 1.6, reason: 'Closes distance cleanly and shrugs off artillery poke with Crescent Guard' }
    }
  },
  {
    id: 'nidalee',
    name: 'Nidalee',
    title: 'The Bestial Huntress',
    primaryRole: 'JGL',
    roles: ['JGL'],
    monogram: 'NID',
    accent: '#80ED99',
    tier: 'A',
    baseWinRate: 50.4,
    proPresence: 46,
    archetypes: ['early_tempo', 'poke', 'ap_carry'],
    damageProfile: { ad: 0.14, ap: 0.86, trueDmg: 0.0 },
    ratings: { earlyTempo: 96, teamfight: 64, scaling: 66, objectiveControl: 82, lanePriority: 94 },
    synergies: {
      renekton: { score: 2.5, reason: 'Pro gold-standard top-jungle dive: point-and-click stun -> guaranteed spear' },
      corki: { score: 1.9, reason: 'AD mid + AP tempo jungler dominates early skirmishes and poke sieges' },
      ashe: { score: 1.7, reason: 'Hawkshot vision + Enchanted Crystal Arrow setups fuel fog spears' }
    },
    counters: {
      zyra: { score: 1.8, reason: 'Invades and punishes immobile AP jungler with superior river mobility' },
      viego: { score: 1.5, reason: 'Snowballs early tempo lead and steals camps before Viego comes online' }
    }
  },

  // ========================= MID (10) =========================
  {
    id: 'aurora',
    name: 'Aurora',
    title: 'Witch Between Worlds',
    primaryRole: 'MID',
    roles: ['MID', 'TOP'],
    monogram: 'AUR',
    accent: '#FF70A6',
    tier: 'S+',
    baseWinRate: 52.7,
    proPresence: 89,
    archetypes: ['ap_carry', 'engage', 'pick', 'scaling'],
    damageProfile: { ad: 0.05, ap: 0.95, trueDmg: 0.0 },
    ratings: { earlyTempo: 82, teamfight: 95, scaling: 88, objectiveControl: 87, lanePriority: 86 },
    synergies: {
      vi: { score: 2.2, reason: 'Dive lockdown pairs with Between Worlds cage to guarantee multi-kill fights' },
      rell: { score: 2.3, reason: 'Magnet Storm traps entire team inside Aurora realm boundary' },
      nocturne: { score: 2.1, reason: 'Paranoia vision blackout hides Aurora stealth flank into ultimate' }
    },
    counters: {
      azir: { score: 1.7, reason: 'Realm trap limits Azir drift escape routes in river skirmishes' },
      jinx: { score: 1.9, reason: 'Immobile carries cannot cross Between Worlds perimeter without Flash' },
      varus: { score: 1.8, reason: 'Punishes Flash-down immobile ADCs on every objective fight' }
    }
  },
  {
    id: 'orianna',
    name: 'Orianna',
    title: 'Lady of Clockwork',
    primaryRole: 'MID',
    roles: ['MID'],
    monogram: 'ORI',
    accent: '#00B4D8',
    tier: 'S+',
    baseWinRate: 52.0,
    proPresence: 84,
    archetypes: ['ap_carry', 'protect', 'scaling', 'engage'],
    damageProfile: { ad: 0.06, ap: 0.94, trueDmg: 0.0 },
    ratings: { earlyTempo: 79, teamfight: 95, scaling: 90, objectiveControl: 90, lanePriority: 87 },
    synergies: {
      nocturne: { score: 2.7, reason: 'Ball Delivery onto Paranoia creates highest-percentage engage in pro LoL' },
      ambessa: { score: 2.3, reason: 'Shield + Shockwave supercharges Ambessa backline dive' },
      skarner: { score: 2.2, reason: 'Impale + Shockwave deletes grouped carries instantly' },
      xinzhao: { score: 2.1, reason: 'Audacious Charge delivers Ball cleanly into clustered formations' }
    },
    counters: {
      syndra: { score: 1.4, reason: 'Command: Protect shields burst windows and contests mid wave priority cleanly' },
      ahri: { score: 1.5, reason: 'Bullies early lane waves and out-values in 5v5 Baron fights' }
    }
  },
  {
    id: 'azir',
    name: 'Azir',
    title: 'Emperor of the Sands',
    primaryRole: 'MID',
    roles: ['MID'],
    monogram: 'AZR',
    accent: '#FFD166',
    tier: 'S+',
    baseWinRate: 51.9,
    proPresence: 87,
    archetypes: ['ap_carry', 'scaling', 'engage', 'protect'],
    damageProfile: { ad: 0.04, ap: 0.96, trueDmg: 0.0 },
    ratings: { earlyTempo: 72, teamfight: 93, scaling: 97, objectiveControl: 91, lanePriority: 79 },
    synergies: {
      rell: { score: 2.2, reason: 'Shurima Shuffle + Magnet Storm collapses enemy teams instantly' },
      ornn: { score: 2.0, reason: 'Scaling frontline + Masterwork upgrade unlocks peak hypercarry DPS' },
      braum: { score: 1.7, reason: 'Unbreakable frontline buys infinite soldier DPS uptime' }
    },
    counters: {
      sylas: { score: 1.6, reason: 'Range discipline punishes melee farming and outscales in DPS checks' },
      yone: { score: 1.5, reason: 'Emperor’s Divide knocks Yone away during Spirit Unbound windows' },
      ornn: { score: 1.6, reason: 'Sustained AP soldier DPS shreds late-game tanks effortlessly' }
    }
  },
  {
    id: 'ahri',
    name: 'Ahri',
    title: 'Nine-Tailed Fox',
    primaryRole: 'MID',
    roles: ['MID'],
    monogram: 'AHR',
    accent: '#FF4D6D',
    tier: 'S',
    baseWinRate: 51.4,
    proPresence: 73,
    archetypes: ['pick', 'ap_carry', 'early_tempo'],
    damageProfile: { ad: 0.04, ap: 0.74, trueDmg: 0.22 },
    ratings: { earlyTempo: 85, teamfight: 81, scaling: 79, objectiveControl: 78, lanePriority: 86 },
    synergies: {
      vi: { score: 2.5, reason: 'Signature pro pick combo: R-lockdown into guaranteed Charm burst' },
      viego: { score: 2.0, reason: 'Fast pick damage sparks instant Viego reset chain' },
      jax: { score: 1.7, reason: 'High-mobility sidelane collapse dominates mid-game map tempo' }
    },
    counters: {
      hwei: { score: 1.8, reason: 'Spirit Rush angles punish immobile artillery mages on sidelanes' },
      syndra: { score: 1.6, reason: 'Mobility dodges Scatter the Weak and controls mid-river roams' }
    }
  },
  {
    id: 'taliyah',
    name: 'Taliyah',
    title: 'The Stoneweaver',
    primaryRole: 'MID',
    roles: ['MID', 'JGL'],
    monogram: 'TLY',
    accent: '#DDA15E',
    tier: 'S',
    baseWinRate: 51.6,
    proPresence: 75,
    archetypes: ['pick', 'ap_carry', 'protect', 'early_tempo'],
    damageProfile: { ad: 0.04, ap: 0.96, trueDmg: 0.0 },
    ratings: { earlyTempo: 86, teamfight: 87, scaling: 82, objectiveControl: 92, lanePriority: 88 },
    synergies: {
      renekton: { score: 2.2, reason: 'Guaranteed stun -> Seismic Shove kill threat around Voidgrubs' },
      camille: { score: 2.1, reason: 'Weaver’s Wall traps sidelane picks with zero escape' },
      xinzhao: { score: 1.9, reason: 'Dominates early mid-jungle 2v2 skirmishes and Dragon setups' }
    },
    counters: {
      ambessa: { score: 2.2, reason: 'Unraveled Earth minefield stuns every single Ambessa dash' },
      kalista: { score: 2.1, reason: 'Minefield punishes Martial Poise hops in teamfights' },
      rakan: { score: 2.0, reason: 'Denies Grand Entrance + Battle Dance engage paths completely' },
      ahri: { score: 1.8, reason: 'Punishes Spirit Rush dashes in river corridors' }
    }
  },
  {
    id: 'syndra',
    name: 'Syndra',
    title: 'The Dark Sovereign',
    primaryRole: 'MID',
    roles: ['MID'],
    monogram: 'SYN',
    accent: '#9B5DE5',
    tier: 'S',
    baseWinRate: 51.3,
    proPresence: 64,
    archetypes: ['pick', 'ap_carry', 'scaling'],
    damageProfile: { ad: 0.03, ap: 0.85, trueDmg: 0.12 },
    ratings: { earlyTempo: 80, teamfight: 84, scaling: 89, objectiveControl: 83, lanePriority: 86 },
    synergies: {
      leesin: { score: 1.9, reason: 'Scatter the Weak sets up guaranteed Sonic Wave mid-river picks' },
      maokai: { score: 1.7, reason: 'Long-range stun + execute controls chokepoints around Atakhan' },
      ornn: { score: 1.6, reason: 'Frontline protection enables safe Splinter stacking to 120' }
    },
    counters: {
      azir: { score: 1.7, reason: 'Out-bursts Azir pre-3 items and punishes lane CS windows' },
      hwei: { score: 1.5, reason: 'Long-range stun punishes stationary spellbook casting' }
    }
  },
  {
    id: 'corki',
    name: 'Corki',
    title: 'Daring Bombardier',
    primaryRole: 'MID',
    roles: ['MID', 'BOT'],
    monogram: 'CRK',
    accent: '#F9C74F',
    tier: 'S',
    baseWinRate: 51.2,
    proPresence: 68,
    archetypes: ['ad_carry', 'poke', 'early_tempo', 'scaling'],
    damageProfile: { ad: 0.72, ap: 0.12, trueDmg: 0.16 },
    ratings: { earlyTempo: 84, teamfight: 83, scaling: 85, objectiveControl: 84, lanePriority: 88 },
    synergies: {
      zyra: { score: 2.1, reason: 'Balances AP jungle with high AD mid-lane DPS and siege poke' },
      nidalee: { score: 1.9, reason: 'Double poke + mixed damage profile suffocates objective setups' },
      rumble: { score: 1.8, reason: 'Balances AP top lane with strong AD mid shred' }
    },
    counters: {
      orianna: { score: 1.5, reason: 'Early lane wave priority and Gatling armor shred win trades' },
      azir: { score: 1.4, reason: 'Secures early lane prio for Voidgrubs before Azir spikes' }
    }
  },
  {
    id: 'yone',
    name: 'Yone',
    title: 'The Unforgotten',
    primaryRole: 'MID',
    roles: ['MID', 'TOP'],
    monogram: 'YON',
    accent: '#E63946',
    tier: 'S+',
    baseWinRate: 52.2,
    proPresence: 81,
    archetypes: ['ad_carry', 'engage', 'split', 'scaling'],
    damageProfile: { ad: 0.74, ap: 0.26, trueDmg: 0.0 },
    ratings: { earlyTempo: 74, teamfight: 91, scaling: 94, objectiveControl: 82, lanePriority: 77 },
    synergies: {
      sejuani: { score: 2.4, reason: 'Melee attack speed instantly procs Permafrost in 2v2 skirmishes' },
      zyra: { score: 2.0, reason: 'Balances AD mid with AP jungle while layering AoE knockups' },
      rakan: { score: 2.0, reason: 'Grand Entrance groups targets into multi-man Fate Sealed' }
    },
    counters: {
      hwei: { score: 2.0, reason: 'Soul Unbound snaps through poke ranges to threaten all-ins constantly' },
      ziggs: { score: 1.9, reason: 'Gap-close reach invalidates artillery range on sidelanes' },
      syndra: { score: 1.5, reason: 'Soul Unbound cleanse timing dodges Scatter the Weak stun' }
    }
  },
  {
    id: 'sylas',
    name: 'Sylas',
    title: 'The Unshackled',
    primaryRole: 'MID',
    roles: ['MID', 'TOP'],
    monogram: 'SYL',
    accent: '#4361EE',
    tier: 'S',
    baseWinRate: 51.3,
    proPresence: 65,
    archetypes: ['ap_carry', 'engage', 'pick', 'early_tempo'],
    damageProfile: { ad: 0.06, ap: 0.94, trueDmg: 0.0 },
    ratings: { earlyTempo: 82, teamfight: 88, scaling: 83, objectiveControl: 81, lanePriority: 78 },
    synergies: {
      sejuani: { score: 2.2, reason: 'Melee passive flurry procs Permafrost effortlessly in river fights' },
      vi: { score: 1.8, reason: 'Explosive 2v2 dive burst wins mid-game skirmishes' },
      kalista: { score: 1.5, reason: 'Aggressive skirmish cadence snowballs early Dragons' }
    },
    counters: {
      alistar: { score: 2.3, reason: 'Stealing Unbreakable Will makes Sylas unkillable in 5v5 teamfights' },
      rumble: { score: 2.0, reason: 'Hijacked Equalizer scales harder with Sylas AP build' },
      gnar: { score: 1.9, reason: 'Stolen GNAR! ultimate requires zero Rage bar to deploy instantly' },
      ornn: { score: 1.8, reason: 'Hijacked Call of the Forge God gives free primary engage' }
    }
  },
  {
    id: 'hwei',
    name: 'Hwei',
    title: 'The Visionary',
    primaryRole: 'MID',
    roles: ['MID', 'BOT'],
    monogram: 'HWE',
    accent: '#4895EF',
    tier: 'A',
    baseWinRate: 50.9,
    proPresence: 51,
    archetypes: ['ap_carry', 'poke', 'protect', 'scaling'],
    damageProfile: { ad: 0.04, ap: 0.96, trueDmg: 0.0 },
    ratings: { earlyTempo: 77, teamfight: 88, scaling: 86, objectiveControl: 91, lanePriority: 85 },
    synergies: {
      gnar: { score: 1.9, reason: 'Mega-Gnar lockdown stacks entire enemy team inside Spiraling Despair' },
      jhin: { score: 2.0, reason: 'Long-range poke + root chain controls Baron and Dragon chokes' },
      braum: { score: 1.7, reason: 'Peel wall lets Hwei paint zones without dive pressure' }
    },
    counters: {
      orianna: { score: 1.4, reason: 'Matches wave clear and out-ranges poke around neutral pits' },
      taliyah: { score: 1.5, reason: 'Safe long-range clear limits Taliyah roam windows' }
    }
  },

  // ========================= BOT (9) =========================
  {
    id: 'varus',
    name: 'Varus',
    title: 'Arrow of Retribution',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'VRS',
    accent: '#B5179E',
    tier: 'S+',
    baseWinRate: 52.3,
    proPresence: 89,
    archetypes: ['ad_carry', 'poke', 'early_tempo', 'pick'],
    damageProfile: { ad: 0.72, ap: 0.28, trueDmg: 0.0 },
    ratings: { earlyTempo: 91, teamfight: 84, scaling: 79, objectiveControl: 89, lanePriority: 94 },
    synergies: {
      rumble: { score: 1.8, reason: 'Chain of Corruption + Equalizer deletes clumped frontlines' },
      maokai: { score: 2.0, reason: 'Sapling vision + Piercing Arrow siege dominates neutral objectives' },
      renata: { score: 1.9, reason: 'Bailout + Hostile Takeover covers Varus low mobility in lane and fights' },
      braum: { score: 1.8, reason: 'Protective frontline allows aggressive lethality or on-hit DPS uptime' }
    },
    counters: {
      kaisa: { score: 1.9, reason: 'Range advantage crushes Kai’Sa early lane CS and turret plates' },
      jinx: { score: 1.7, reason: 'Snowballs bot lane priority and early Dragon stacks before Jinx scales' },
      xayah: { score: 1.5, reason: 'Out-ranges lane trades and dictates wave state' }
    }
  },
  {
    id: 'kalista',
    name: 'Kalista',
    title: 'Spear of Vengeance',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'KAL',
    accent: '#06D6A0',
    tier: 'S+',
    baseWinRate: 52.1,
    proPresence: 86,
    archetypes: ['ad_carry', 'early_tempo', 'engage'],
    damageProfile: { ad: 0.92, ap: 0.08, trueDmg: 0.0 },
    ratings: { earlyTempo: 96, teamfight: 80, scaling: 66, objectiveControl: 95, lanePriority: 96 },
    synergies: {
      renata: { score: 2.8, reason: 'S-tier pro bot duo: Fate’s Call delivers Renata straight into 5-man Hostile Takeover' },
      rell: { score: 2.3, reason: 'Fate’s Call launches Rell into unavoidable double-knockup teamfight engage' },
      alistar: { score: 2.2, reason: 'Unstoppable Fate’s Call dive + Pulverize dominates bot lane 2v2' },
      nautilus: { score: 2.0, reason: 'Extreme level-2 kill threat and unbeatable objective Rend-Smite secure' }
    },
    counters: {
      ezreal: { score: 1.6, reason: 'Permanent wave push secures Dragon prio and out-secures Smite contests' },
      jhin: { score: 1.7, reason: 'Relentless all-in pressure punishes Jhin reload windows' }
    }
  },
  {
    id: 'kaisa',
    name: "Kai'Sa",
    title: 'Daughter of the Void',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'KAI',
    accent: '#7B2CBF',
    tier: 'S+',
    baseWinRate: 51.8,
    proPresence: 83,
    archetypes: ['ad_carry', 'scaling', 'pick', 'engage'],
    damageProfile: { ad: 0.58, ap: 0.42, trueDmg: 0.0 },
    ratings: { earlyTempo: 73, teamfight: 89, scaling: 93, objectiveControl: 83, lanePriority: 74 },
    synergies: {
      nautilus: { score: 2.6, reason: 'Triple CC instantly stacks Plasma for lethal level-6 Killer Instinct dives' },
      rell: { score: 2.4, reason: 'AoE Plasma stacking triggers explosive backline assassination' },
      vi: { score: 2.3, reason: 'Guaranteed backline Killer Instinct follow-up deletes enemy carries' },
      leona: { score: 2.2, reason: 'Chain CC procs Passive cleanly from lane phase through late game' }
    },
    counters: {
      ziggs: { score: 1.6, reason: 'Killer Instinct dives past artillery zoning once evolved' },
      ksante: { score: 1.6, reason: 'Hybrid magic/physical percent-missing-HP passive shreds armor tanks' }
    }
  },
  {
    id: 'xayah',
    name: 'Xayah',
    title: 'The Rebel',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'XAY',
    accent: '#C9184A',
    tier: 'S',
    baseWinRate: 51.4,
    proPresence: 72,
    archetypes: ['ad_carry', 'protect', 'scaling'],
    damageProfile: { ad: 0.96, ap: 0.04, trueDmg: 0.0 },
    ratings: { earlyTempo: 75, teamfight: 90, scaling: 90, objectiveControl: 84, lanePriority: 79 },
    synergies: {
      rakan: { score: 2.7, reason: 'Lovers bot lane buff: empowered Deadly Plumage + extended Battle Dance dash range' },
      nautilus: { score: 1.8, reason: 'Depth Charge sets up multi-feather Bladecaller roots' },
      alistar: { score: 1.7, reason: 'Peel + Featherstorm makes backline completely un-diveable' }
    },
    counters: {
      vi: { score: 2.2, reason: 'Featherstorm completely nullifies Cease and Desist burst dive' },
      nocturne: { score: 2.1, reason: 'Untargetable R ruins Paranoia assassination attempts' },
      ambessa: { score: 1.9, reason: 'Punishes predictable linear dive paths with Bladecaller snare' },
      kaisa: { score: 1.6, reason: 'Wins counter-engage fights whenever Kai’Sa dashes forward' }
    }
  },
  {
    id: 'ezreal',
    name: 'Ezreal',
    title: 'Prodigal Explorer',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'EZR',
    accent: '#00AEEF',
    tier: 'S',
    baseWinRate: 51.0,
    proPresence: 70,
    archetypes: ['ad_carry', 'poke', 'early_tempo'],
    damageProfile: { ad: 0.78, ap: 0.22, trueDmg: 0.0 },
    ratings: { earlyTempo: 84, teamfight: 79, scaling: 81, objectiveControl: 83, lanePriority: 84 },
    synergies: {
      bard: { score: 2.2, reason: 'Safe weak-side Ezreal frees Bard to terrorize mid and Voidgrubs' },
      leona: { score: 1.8, reason: 'High mid-game skirmish burst around 2-item Triforce/Muramana spike' },
      karma: null,
      poppy: { score: 1.7, reason: 'Un-diveable safe bot lane while Poppy roams river' }
    },
    counters: {
      nautilus: { score: 1.9, reason: 'Arcane Shift buffers Dredge Line hooks to survive lane pressure' },
      leona: { score: 1.6, reason: 'Long-range poke chips down engage supports before all-in windows' }
    }
  },
  {
    id: 'jhin',
    name: 'Jhin',
    title: 'The Virtuoso',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'JHN',
    accent: '#A4133C',
    tier: 'S',
    baseWinRate: 51.2,
    proPresence: 69,
    archetypes: ['ad_carry', 'pick', 'poke'],
    damageProfile: { ad: 0.94, ap: 0.06, trueDmg: 0.0 },
    ratings: { earlyTempo: 82, teamfight: 81, scaling: 78, objectiveControl: 86, lanePriority: 85 },
    synergies: {
      maokai: { score: 2.1, reason: 'Saplings + Nature’s Grasp guarantee Deadly Flourish pick chains' },
      zyra: { score: 1.9, reason: 'Long-range poke root locks down lanes and Dragon river' },
      hwei: { score: 2.0, reason: 'Artillery zone control turns every Atakhan fight into a shooting gallery' },
      bard: { score: 1.8, reason: 'Tempered Fate + Curtain Call creates lethal pick setups' }
    },
    counters: {
      ashe: { score: 1.4, reason: 'Matches utility range and wins short Fourth-Shot lane trades' },
      kaisa: { score: 1.5, reason: 'Controls early bot priority before Kai’Sa Q evolve' }
    }
  },
  {
    id: 'ashe',
    name: 'Ashe',
    title: 'The Frost Archer',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'ASH',
    accent: '#4EA8DE',
    tier: 'S',
    baseWinRate: 51.5,
    proPresence: 74,
    archetypes: ['ad_carry', 'pick', 'engage', 'early_tempo'],
    damageProfile: { ad: 0.92, ap: 0.08, trueDmg: 0.0 },
    ratings: { earlyTempo: 87, teamfight: 85, scaling: 81, objectiveControl: 90, lanePriority: 91 },
    synergies: {
      braum: { score: 2.3, reason: 'Classic pro frost lane: Volley slows guarantee Concussive Blows stun' },
      renata: { score: 1.9, reason: 'Lane bullying + Hawkshot vision dominates early river tempo' },
      nidalee: { score: 1.7, reason: 'Hawkshot tracks enemy jungler while Arrow confirms cross-map spears' }
    },
    counters: {
      kalista: { score: 2.3, reason: 'Permanent Frost Shot slows cripple Kalista hop speed and attack cadence' },
      xayah: { score: 1.6, reason: 'Out-ranges Xayah in lane and forces early Featherstorm via Arrow' }
    }
  },
  {
    id: 'ziggs',
    name: 'Ziggs',
    title: 'Hexplosives Expert',
    primaryRole: 'BOT',
    roles: ['BOT', 'MID'],
    monogram: 'ZGS',
    accent: '#FB8500',
    tier: 'A',
    baseWinRate: 51.3,
    proPresence: 61,
    archetypes: ['ap_carry', 'poke', 'early_tempo'],
    damageProfile: { ad: 0.04, ap: 0.96, trueDmg: 0.0 },
    ratings: { earlyTempo: 88, teamfight: 81, scaling: 77, objectiveControl: 92, lanePriority: 92 },
    synergies: {
      yone: { score: 2.1, reason: 'Fixes AD mid/top heavy drafts while Satchel Charge deletes mid/bot towers fast' },
      corki: { score: 1.8, reason: 'Double-poke siege melts turrets before enemy scaling comps stabilize' },
      maokai: { score: 1.9, reason: 'Uncontested Dragon and Baron pit zoning with saplings + Mega Inferno Bomb' }
    },
    counters: {
      jinx: { score: 1.8, reason: 'Destroys bot turret early and denies safe farming windows' },
      varus: { score: 1.5, reason: 'Matches wave clear safely and pressures first turret gold' }
    }
  },
  {
    id: 'jinx',
    name: 'Jinx',
    title: 'The Loose Cannon',
    primaryRole: 'BOT',
    roles: ['BOT'],
    monogram: 'JNX',
    accent: '#FF006E',
    tier: 'A',
    baseWinRate: 51.1,
    proPresence: 54,
    archetypes: ['ad_carry', 'scaling', 'protect'],
    damageProfile: { ad: 0.97, ap: 0.03, trueDmg: 0.0 },
    ratings: { earlyTempo: 64, teamfight: 92, scaling: 98, objectiveControl: 87, lanePriority: 68 },
    synergies: {
      braum: { score: 2.3, reason: 'Unbreakable frontline + stun peel unlocks late-game Get Excited pentakills' },
      ornn: { score: 2.2, reason: 'Hard tank engage + upgraded IE/Zeal item creates premier scaling win-con' },
      ksante: { score: 1.8, reason: 'Elite frontline peel protects Jinx through dive windows' },
      renata: { score: 2.1, reason: 'Bailout turns one trade into full Get Excited teamfight wipe' }
    },
    counters: {
      ezreal: { score: 1.6, reason: 'Hard outscales Ezreal in 5v5 front-to-back Baron fights' },
      jhin: { score: 1.7, reason: 'Superior sustained tank-shredding DPS past 25 minutes' }
    }
  },

  // ========================= SUP (9) =========================
  {
    id: 'rell',
    name: 'Rell',
    title: 'The Iron Maiden',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'REL',
    accent: '#F77F00',
    tier: 'S+',
    baseWinRate: 52.3,
    proPresence: 90,
    archetypes: ['engage', 'frontline'],
    damageProfile: { ad: 0.15, ap: 0.85, trueDmg: 0.0 },
    ratings: { earlyTempo: 84, teamfight: 96, scaling: 81, objectiveControl: 89, lanePriority: 84 },
    synergies: {
      rumble: { score: 2.3, reason: 'Magnet Storm clusters enemy carries directly onto Equalizer' },
      aurora: { score: 2.3, reason: 'AoE engage guarantees 3+ enemies trapped inside Between Worlds' },
      kaisa: { score: 2.4, reason: 'Instant multi-target Plasma stacking unlocks Killer Instinct dives' },
      kalista: { score: 2.3, reason: 'Fate’s Call launches Rell into unavoidable double-knockup combos' },
      azir: { score: 2.2, reason: 'Dual AoE displacement wins Dragon and Baron fights outright' }
    },
    counters: {
      renata: { score: 1.5, reason: 'Shield-shattering Q breaks Bailout defenses and forces defensive ults' },
      braum: { score: 1.4, reason: 'Shattering Strike breaks shields and bypasses single-angle peel' }
    }
  },
  {
    id: 'nautilus',
    name: 'Nautilus',
    title: 'Titan of the Depths',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'NAU',
    accent: '#219EBC',
    tier: 'S+',
    baseWinRate: 51.7,
    proPresence: 84,
    archetypes: ['engage', 'pick', 'frontline', 'early_tempo'],
    damageProfile: { ad: 0.18, ap: 0.82, trueDmg: 0.0 },
    ratings: { earlyTempo: 88, teamfight: 87, scaling: 74, objectiveControl: 84, lanePriority: 87 },
    synergies: {
      kaisa: { score: 2.6, reason: 'Best Plasma-stacking support in League: Hook + Passive + R kills on sight' },
      viego: { score: 2.0, reason: 'Point-and-click Depth Charge guarantees opening reset kill' },
      kalista: { score: 2.0, reason: 'Relentless level-2 all-in lane dominance' }
    },
    counters: {
      varus: { score: 1.8, reason: 'Depth Charge punishes immobile ADCs whenever Flash is down' },
      jinx: { score: 1.7, reason: 'Forces early lane pressure and reliable backline lockdown' }
    }
  },
  {
    id: 'leona',
    name: 'Leona',
    title: 'The Radiant Dawn',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'LEO',
    accent: '#FFB703',
    tier: 'S',
    baseWinRate: 51.6,
    proPresence: 77,
    archetypes: ['engage', 'frontline', 'early_tempo'],
    damageProfile: { ad: 0.14, ap: 0.86, trueDmg: 0.0 },
    ratings: { earlyTempo: 87, teamfight: 89, scaling: 76, objectiveControl: 85, lanePriority: 85 },
    synergies: {
      kaisa: { score: 2.2, reason: 'Zenith Blade + Solar Flare chains Plasma stacks effortlessly' },
      ezreal: { score: 1.8, reason: 'High 2-item skirmish lockdown + Sunlight burst' },
      rumble: { score: 1.9, reason: 'Solar Flare slows and stuns targets inside Equalizer' }
    },
    counters: {
      jhin: { score: 1.7, reason: 'Solar Flare interrupts Curtain Call and punishes lack of dashes' },
      ziggs: { score: 1.6, reason: 'Long-range engage forces Ziggs off siege positions' }
    }
  },
  {
    id: 'renata',
    name: 'Renata Glasc',
    title: 'The Chem-Baroness',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'REN',
    accent: '#C77DFF',
    tier: 'S+',
    baseWinRate: 52.0,
    proPresence: 78,
    archetypes: ['protect', 'early_tempo', 'scaling'],
    damageProfile: { ad: 0.12, ap: 0.88, trueDmg: 0.0 },
    ratings: { earlyTempo: 84, teamfight: 93, scaling: 87, objectiveControl: 90, lanePriority: 86 },
    synergies: {
      kalista: { score: 2.8, reason: 'Top-priority pro combo: Fate’s Call delivery + Bailout tower-dive immunity' },
      jinx: { score: 2.1, reason: 'Bailout attack-speed steroid and revive turns fights into Get Excited sweeps' },
      varus: { score: 1.9, reason: 'Disengage protection empowers aggressive Varus lane dominance' }
    },
    counters: {
      vi: { score: 2.1, reason: 'Hostile Takeover + Bailout completely shuts down single-target dive comps' },
      nautilus: { score: 1.9, reason: 'Counter-engage ultimate turns Nautilus hook dives against his own team' },
      ambessa: { score: 1.8, reason: 'Handshake interrupts dashes and Bailout denies reset burst' },
      xinzhao: { score: 1.7, reason: 'Turns heavy auto-attack divers against their own frontline' }
    }
  },
  {
    id: 'rakan',
    name: 'Rakan',
    title: 'The Charmer',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'RAK',
    accent: '#FF9F1C',
    tier: 'S',
    baseWinRate: 51.5,
    proPresence: 75,
    archetypes: ['engage', 'protect', 'pick'],
    damageProfile: { ad: 0.12, ap: 0.88, trueDmg: 0.0 },
    ratings: { earlyTempo: 81, teamfight: 92, scaling: 83, objectiveControl: 83, lanePriority: 79 },
    synergies: {
      xayah: { score: 2.7, reason: 'Lovers bot lane synergy unlocks extended Battle Dance escape and lethal burst' },
      yone: { score: 2.0, reason: 'Grand Entrance pulls entire enemy squad into Fate Sealed' },
      ambessa: { score: 1.7, reason: 'Ultra-fast dive follow-up breaks enemy backline spacing' }
    },
    counters: {
      ashe: { score: 1.5, reason: 'Flash-R-W engage bypasses Frost slows and catches immobile ADCs' },
      varus: { score: 1.6, reason: 'High-speed flank charm ignores Varus poke zoning' }
    }
  },
  {
    id: 'alistar',
    name: 'Alistar',
    title: 'The Minotaur',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'ALI',
    accent: '#6C757D',
    tier: 'S',
    baseWinRate: 51.2,
    proPresence: 71,
    archetypes: ['engage', 'frontline', 'protect'],
    damageProfile: { ad: 0.15, ap: 0.85, trueDmg: 0.0 },
    ratings: { earlyTempo: 79, teamfight: 91, scaling: 80, objectiveControl: 86, lanePriority: 76 },
    synergies: {
      kalista: { score: 2.2, reason: 'Fate’s Call into Pulverize + Unbreakable Will dives towers cleanly' },
      xayah: { score: 1.7, reason: 'Dual peel + counter-engage protects scaling feathers' },
      orianna: { score: 1.8, reason: 'Unkillable Ball carrier walks directly into backline carries' }
    },
    counters: {
      nautilus: { score: 1.9, reason: 'Headbutt knocks enemy carries away and Unbreakable Will cleanses hook CC' },
      leona: { score: 1.8, reason: 'Pulverize interrupts Zenith Blade and wins counter-engage 2v2s' },
      rell: { score: 1.6, reason: 'Headbutt disrupts Ferromancy crash-down mid-flight' }
    }
  },
  {
    id: 'poppy',
    name: 'Poppy',
    title: 'Keeper of the Hammer',
    primaryRole: 'SUP',
    roles: ['SUP', 'JGL', 'TOP'],
    monogram: 'POP',
    accent: '#5E60CE',
    tier: 'S',
    baseWinRate: 51.8,
    proPresence: 74,
    archetypes: ['protect', 'frontline', 'pick', 'early_tempo'],
    damageProfile: { ad: 0.88, ap: 0.12, trueDmg: 0.0 },
    ratings: { earlyTempo: 86, teamfight: 88, scaling: 77, objectiveControl: 94, lanePriority: 84 },
    synergies: {
      ezreal: { score: 1.7, reason: 'Un-diveable lane enables Poppy roams to Voidgrubs and mid' },
      corki: { score: 1.6, reason: 'Keeper’s Verdict resets enemy engages around Dragon objectives' },
      varus: { score: 1.7, reason: 'Steadfast Presence shields immobile Varus from every dash threat' }
    },
    counters: {
      vi: { score: 2.5, reason: 'Steadfast Presence grounds Vault Breaker and Keeper’s Verdict yeets jungler off Baron' },
      leesin: { score: 2.4, reason: 'Steadfast Presence shuts down Resonating Strike and Safeguard completely' },
      ambessa: { score: 2.4, reason: 'Completely locks down Ambessa multi-dash kit in every skirmish' },
      rakan: { score: 2.3, reason: 'Cancels Grand Entrance + W engages instantaneously' },
      rell: { score: 2.1, reason: 'Interrupts Ferromancy crash-down and denies primary engage' },
      kalista: { score: 2.0, reason: 'Grounds Martial Poise dashes inside teamfights' }
    }
  },
  {
    id: 'braum',
    name: 'Braum',
    title: 'Heart of the Freljord',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'BRM',
    accent: '#0096C7',
    tier: 'S',
    baseWinRate: 51.4,
    proPresence: 67,
    archetypes: ['protect', 'frontline'],
    damageProfile: { ad: 0.25, ap: 0.75, trueDmg: 0.0 },
    ratings: { earlyTempo: 77, teamfight: 90, scaling: 82, objectiveControl: 86, lanePriority: 77 },
    synergies: {
      ashe: { score: 2.3, reason: 'Frost slow + rapid attacks stack Concussive Blows stun on sight' },
      jinx: { score: 2.3, reason: 'Unbreakable shield lets Jinx melt front-to-back fights safely' },
      varus: { score: 1.8, reason: 'Protects immobile Varus while Glacial Fissure controls river chokes' },
      azir: { score: 1.7, reason: 'Stops enemy engage cold while Azir soldiers wipe the frontline' }
    },
    counters: {
      ornn: { score: 2.3, reason: 'Unbreakable completely deletes Call of the Forge God ram mid-flight' },
      rumble: { score: 1.9, reason: 'Blocks Electro Harpoons and peels melee dives out of Equalizer' },
      nautilus: { score: 1.9, reason: 'Stand Behind Me absorbs hooks and counter-stuns divers with Passive' },
      varus: { score: 1.7, reason: 'Unbreakable erases Chain of Corruption and Piercing Arrow poke' }
    }
  },
  {
    id: 'bard',
    name: 'Bard',
    title: 'The Wandering Caretaker',
    primaryRole: 'SUP',
    roles: ['SUP'],
    monogram: 'BRD',
    accent: '#E9C46A',
    tier: 'A',
    baseWinRate: 51.1,
    proPresence: 52,
    archetypes: ['pick', 'protect', 'early_tempo'],
    damageProfile: { ad: 0.14, ap: 0.86, trueDmg: 0.0 },
    ratings: { earlyTempo: 85, teamfight: 86, scaling: 81, objectiveControl: 89, lanePriority: 78 },
    synergies: {
      ezreal: { score: 2.2, reason: 'Self-sufficient Ezreal unlocks full-map Bard roam tempo to Voidgrubs' },
      jhin: { score: 1.8, reason: 'Tempered Fate stasis lines up guaranteed Deadly Flourish + Curtain Call' },
      varus: { score: 1.7, reason: 'Magical Journey flank angles create lethal mid-game pick pressure' }
    },
    counters: {
      renata: { score: 1.7, reason: 'Tempered Fate cancels Hostile Takeover waves and roams faster to Voidgrubs' },
      jinx: { score: 1.6, reason: 'Tempered Fate freezes immobile carries for instant pick follow-up' }
    }
  }
].map((champ) => {
  // Strip any null placeholders cleanly
  const cleanSynergies = {};
  for (const [k, v] of Object.entries(champ.synergies || {})) {
    if (v) cleanSynergies[k] = v;
  }
  const cleanCounters = {};
  for (const [k, v] of Object.entries(champ.counters || {})) {
    if (v) cleanCounters[k] = v;
  }
  return { ...champ, synergies: cleanSynergies, counters: cleanCounters };
});

export const CHAMPION_MAP = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));

export function getChampion(id) {
  return CHAMPION_MAP[id] || null;
}

export function createEmptyGame(gameNumber = 1) {
  return {
    gameNumber,
    winner: null,
    blueBans: [],
    redBans: [],
    bluePicks: [],
    redPicks: [],
    history: []
  };
}

export function createSeriesState(options = {}) {
  return {
    seriesName: options.seriesName || 'Cloud9 vs Rival — 2026 Hard Fearless Bo5',
    blueTeamName: options.blueTeamName || 'Cloud9',
    redTeamName: options.redTeamName || 'Opponent',
    fearlessMode: options.fearlessMode || 'hard',
    currentGameIndex: options.currentGameIndex ?? 0,
    games: [
      createEmptyGame(1),
      createEmptyGame(2),
      createEmptyGame(3),
      createEmptyGame(4),
      createEmptyGame(5)
    ]
  };
}

export function cloneSeriesState(state) {
  return JSON.parse(JSON.stringify(state));
}

/**
 * Computes all champions locked by 2026 Fearless Draft prior to `gameIndex`.
 * In 'hard' mode (official 2026 Riot global format): every champion picked by EITHER team
 * in Games 1..gameIndex is permanently locked for BOTH teams in all remaining games.
 */
export function getFearlessLockedMap(seriesState, gameIndex = seriesState.currentGameIndex) {
  const locked = new Map();
  if (seriesState.fearlessMode === 'off') return locked;

  for (let g = 0; g < gameIndex; g += 1) {
    const game = seriesState.games[g];
    if (!game) continue;
    for (const pick of game.bluePicks || []) {
      const id = typeof pick === 'string' ? pick : pick.championId;
      if (id && !locked.has(id)) {
        locked.set(id, {
          championId: id,
          lockedInGame: g + 1,
          pickedBySide: 'blue',
          pickedByRole: typeof pick === 'string' ? CHAMPION_MAP[id]?.primaryRole : pick.role
        });
      }
    }
    for (const pick of game.redPicks || []) {
      const id = typeof pick === 'string' ? pick : pick.championId;
      if (id && !locked.has(id)) {
        locked.set(id, {
          championId: id,
          lockedInGame: g + 1,
          pickedBySide: 'red',
          pickedByRole: typeof pick === 'string' ? CHAMPION_MAP[id]?.primaryRole : pick.role
        });
      }
    }
  }
  return locked;
}

export function isChampionLockedForSide(seriesState, championId, side, gameIndex = seriesState.currentGameIndex) {
  if (seriesState.fearlessMode === 'off') return null;
  const lockedMap = getFearlessLockedMap(seriesState, gameIndex);
  const entry = lockedMap.get(championId);
  if (!entry) return null;
  if (seriesState.fearlessMode === 'soft' && entry.pickedBySide !== side) {
    return null;
  }
  return entry;
}

export function getUsedInGameSet(game) {
  const used = new Set();
  for (const id of game.blueBans || []) used.add(id);
  for (const id of game.redBans || []) used.add(id);
  for (const p of game.bluePicks || []) used.add(typeof p === 'string' ? p : p.championId);
  for (const p of game.redPicks || []) used.add(typeof p === 'string' ? p : p.championId);
  return used;
}

export function getCurrentTurn(game) {
  const count =
    (game.blueBans?.length || 0) +
    (game.redBans?.length || 0) +
    (game.bluePicks?.length || 0) +
    (game.redPicks?.length || 0);
  if (count >= DRAFT_SEQUENCE.length) {
    return {
      stepIndex: DRAFT_SEQUENCE.length,
      totalSteps: DRAFT_SEQUENCE.length,
      side: null,
      action: null,
      phase: 'COMPLETE',
      label: 'Draft Complete',
      isComplete: true
    };
  }
  return {
    ...DRAFT_SEQUENCE[count],
    totalSteps: DRAFT_SEQUENCE.length,
    isComplete: false
  };
}

/**
 * Optimal exact role assignment for 1..5 drafted champions, supporting pro flex picks
 * (e.g., Aurora TOP/MID, Ambessa TOP/JGL, Rumble TOP/MID, Skarner JGL/TOP, Poppy SUP/JGL/TOP).
 */
export function assignBestRoles(picks) {
  const ids = picks.map((p) => (typeof p === 'string' ? p : p.championId)).filter((id) => CHAMPION_MAP[id]);
  if (ids.length === 0) return [];

  let bestScore = -Infinity;
  let bestAssignment = null;

  function backtrack(idx, usedRoles, current) {
    if (idx === ids.length) {
      let score = 0;
      for (const item of current) {
        const champ = CHAMPION_MAP[item.championId];
        if (champ.primaryRole === item.role) score += 100;
        else if (champ.roles.includes(item.role)) score += 70;
        else score -= 40;
      }
      if (score > bestScore) {
        bestScore = score;
        bestAssignment = current.map((x) => ({ ...x }));
      }
      return;
    }

    const champ = CHAMPION_MAP[ids[idx]];
    // Try preferred roles first, then remaining open roles
    const orderedRoles = [
      champ.primaryRole,
      ...champ.roles.filter((r) => r !== champ.primaryRole),
      ...ROLES.filter((r) => !champ.roles.includes(r))
    ];

    for (const role of orderedRoles) {
      if (usedRoles.has(role)) continue;
      usedRoles.add(role);
      current.push({ championId: champ.id, role });
      backtrack(idx + 1, usedRoles, current);
      current.pop();
      usedRoles.delete(role);
    }
  }

  backtrack(0, new Set(), []);
  return bestAssignment || ids.map((id, i) => ({ championId: id, role: ROLES[i % ROLES.length] }));
}

export function getOpenRoles(picks) {
  const assigned = assignBestRoles(picks);
  const filled = new Set(assigned.map((a) => a.role));
  return ROLES.filter((r) => !filled.has(r));
}

export function applyDraftAction(seriesState, championId, options = {}) {
  const champ = CHAMPION_MAP[championId];
  if (!champ) {
    throw new Error(`Unknown champion: ${championId}`);
  }

  const next = cloneSeriesState(seriesState);
  const gameIdx = options.gameIndex ?? next.currentGameIndex;
  const game = next.games[gameIdx];
  if (!game) {
    throw new Error(`Invalid game index: ${gameIdx}`);
  }

  const turn = getCurrentTurn(game);
  const side = options.side || turn.side;
  const action = options.action || turn.action;

  if (!side || !action) {
    throw new Error('Draft is already complete for this game');
  }

  // Enforce Fearless Draft lockout invariant
  const lockEntry = isChampionLockedForSide(next, championId, side, gameIdx);
  if (lockEntry) {
    throw new Error(
      `${champ.name} is Fearless Locked (picked in Game ${lockEntry.lockedInGame} by ${lockEntry.pickedBySide.toUpperCase()})`
    );
  }

  // Enforce zero duplicate picks/bans in the current game
  const usedInGame = getUsedInGameSet(game);
  if (usedInGame.has(championId)) {
    throw new Error(`${champ.name} is already picked or banned in Game ${game.gameNumber}`);
  }

  if (action === 'ban') {
    const arr = side === 'blue' ? game.blueBans : game.redBans;
    if (arr.length >= 5) {
      throw new Error(`${side.toUpperCase()} already has 5 bans`);
    }
    arr.push(championId);
    game.history.push({
      stepIndex: turn.stepIndex,
      side,
      action: 'ban',
      championId
    });
  } else if (action === 'pick') {
    const arr = side === 'blue' ? game.bluePicks : game.redPicks;
    if (arr.length >= 5) {
      throw new Error(`${side.toUpperCase()} already has 5 picks`);
    }
    arr.push({ championId, role: options.role || champ.primaryRole });
    // Re-optimize flex role assignments across team
    const rebalanced = assignBestRoles(arr);
    if (side === 'blue') game.bluePicks = rebalanced;
    else game.redPicks = rebalanced;

    const assignedRole = rebalanced.find((p) => p.championId === championId)?.role || champ.primaryRole;
    game.history.push({
      stepIndex: turn.stepIndex,
      side,
      action: 'pick',
      championId,
      role: assignedRole
    });
  } else {
    throw new Error(`Invalid draft action: ${action}`);
  }

  return next;
}

export function undoLastAction(seriesState, gameIndex = seriesState.currentGameIndex) {
  const next = cloneSeriesState(seriesState);
  const game = next.games[gameIndex];
  if (!game || !game.history.length) return next;

  const last = game.history.pop();
  if (last.action === 'ban') {
    const arr = last.side === 'blue' ? game.blueBans : game.redBans;
    const idx = arr.lastIndexOf(last.championId);
    if (idx !== -1) arr.splice(idx, 1);
  } else if (last.action === 'pick') {
    const arr = last.side === 'blue' ? game.bluePicks : game.redPicks;
    const idx = arr.findIndex((p) => (typeof p === 'string' ? p : p.championId) === last.championId);
    if (idx !== -1) arr.splice(idx, 1);
    const rebalanced = assignBestRoles(arr);
    if (last.side === 'blue') game.bluePicks = rebalanced;
    else game.redPicks = rebalanced;
  }
  return next;
}

export function advanceToNextGame(seriesState, winner = 'blue') {
  const next = cloneSeriesState(seriesState);
  const current = next.games[next.currentGameIndex];
  if (current) {
    current.winner = winner;
  }
  if (next.currentGameIndex < 4) {
    next.currentGameIndex += 1;
  }
  return next;
}

export function getSeriesScore(seriesState) {
  let blue = 0;
  let red = 0;
  for (const g of seriesState.games || []) {
    if (g.winner === 'blue') blue += 1;
    else if (g.winner === 'red') red += 1;
  }
  return { blue, red };
}

/**
 * Computes remaining viable champions per role and flags Fearless Pinch-Ban vulnerabilities.
 */
export function computeRoleDepthAndPinch(seriesState, gameIndex = seriesState.currentGameIndex) {
  const game = seriesState.games[gameIndex];
  const lockedMap = getFearlessLockedMap(seriesState, gameIndex);
  const usedInGame = getUsedInGameSet(game);

  const blueOpen = new Set(getOpenRoles(game.bluePicks));
  const redOpen = new Set(getOpenRoles(game.redPicks));

  const roleDepth = {};
  const pinchAlerts = [];

  for (const role of ROLES) {
    const pool = CHAMPIONS.filter((c) => c.roles.includes(role));
    const primaryPool = CHAMPIONS.filter((c) => c.primaryRole === role);
    const available = pool.filter((c) => !lockedMap.has(c.id) && !usedInGame.has(c.id));
    const availablePrimary = primaryPool.filter((c) => !lockedMap.has(c.id) && !usedInGame.has(c.id));
    const availablePriority = available.filter((c) => c.tier === 'S+' || c.tier === 'S');
    const lockedCount = primaryPool.filter((c) => lockedMap.has(c.id)).length;
    const bannedCount = primaryPool.filter(
      (c) => game.blueBans.includes(c.id) || game.redBans.includes(c.id)
    ).length;

    let severity = 'HEALTHY';
    if (availablePriority.length <= 2 || availablePrimary.length <= 2) {
      severity = 'CRITICAL';
    } else if (availablePriority.length <= 3 || availablePrimary.length <= 4) {
      severity = 'HIGH';
    } else if (availablePriority.length <= 5) {
      severity = 'WATCH';
    }

    let vulnerableSide = null;
    if (blueOpen.has(role) && !redOpen.has(role)) vulnerableSide = 'blue';
    else if (redOpen.has(role) && !blueOpen.has(role)) vulnerableSide = 'red';
    else if (blueOpen.has(role) && redOpen.has(role)) vulnerableSide = 'both';

    roleDepth[role] = {
      role,
      label: ROLE_LABELS[role],
      totalRolePool: primaryPool.length,
      availableCount: available.length,
      availablePrimaryCount: availablePrimary.length,
      availablePriorityCount: availablePriority.length,
      lockedPrimaryCount: lockedCount,
      bannedPrimaryCount: bannedCount,
      severity,
      blueNeedsRole: blueOpen.has(role),
      redNeedsRole: redOpen.has(role),
      vulnerableSide,
      topRemaining: available
        .sort((a, b) => (TIER_POWER[b.tier] - TIER_POWER[a.tier]) || (b.baseWinRate - a.baseWinRate))
        .slice(0, 4)
        .map((c) => c.id)
    };

    if ((severity === 'CRITICAL' || severity === 'HIGH') && vulnerableSide) {
      const targetLabel =
        vulnerableSide === 'both'
          ? 'Both Teams'
          : vulnerableSide === 'blue'
            ? seriesState.blueTeamName
            : seriesState.redTeamName;
      pinchAlerts.push({
        role,
        severity,
        vulnerableSide,
        availablePriorityCount: availablePriority.length,
        availablePrimaryCount: availablePrimary.length,
        topRemaining: roleDepth[role].topRemaining,
        message: `${role} ${severity} PINCH: Only ${availablePriority.length} S/S+ picks left (${availablePrimary.length} primary) — ${targetLabel} still open!`
      });
    }
  }

  pinchAlerts.sort((a, b) => {
    const rank = { CRITICAL: 2, HIGH: 1, WATCH: 0 };
    return (rank[b.severity] - rank[a.severity]) || (a.availablePriorityCount - b.availablePriorityCount);
  });

  return { roleDepth, pinchAlerts };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function computeDamageMix(assignedPicks) {
  if (!assignedPicks.length) {
    return { adPct: 50, apPct: 50, truePct: 0, balanceScore: 72, penalty: 0, verdict: 'No picks yet' };
  }
  // Weight damage carries heavier than pure supports/tanks
  const roleWeight = { TOP: 1.0, JGL: 0.9, MID: 1.25, BOT: 1.3, SUP: 0.35 };
  let ad = 0;
  let ap = 0;
  let trueDmg = 0;
  let totalW = 0;

  for (const p of assignedPicks) {
    const c = CHAMPION_MAP[p.championId];
    if (!c) continue;
    const w = roleWeight[p.role] ?? 1.0;
    ad += c.damageProfile.ad * w;
    ap += c.damageProfile.ap * w;
    trueDmg += c.damageProfile.trueDmg * w;
    totalW += w;
  }

  const adPct = Math.round((ad / totalW) * 100);
  const apPct = Math.round((ap / totalW) * 100);
  const truePct = Math.max(0, 100 - adPct - apPct);

  // Apply gentle warning at 3 picks (when Mid/Top may still be open), full penalty at 4-5 picks
  const countScale = assignedPicks.length <= 2 ? 0 : assignedPicks.length === 3 ? 0.28 : assignedPicks.length === 4 ? 0.72 : 1.0;
  const dominant = Math.max(adPct, apPct);
  let penalty = 0;
  let verdict = 'Balanced Hybrid';

  if (assignedPicks.length >= 3) {
    if (dominant >= 86) {
      penalty = -4.8 * countScale;
      verdict =
        assignedPicks.length >= 4
          ? adPct > apPct
            ? 'Critical Full-AD Trap'
            : 'Critical Full-AP Trap'
          : adPct > apPct
            ? 'Needs AP Threat'
            : 'Needs AD Threat';
    } else if (dominant >= 76) {
      penalty = -2.4 * countScale;
      verdict = adPct > apPct ? 'Heavy AD Skew' : 'Heavy AP Skew';
    } else if (dominant <= 64 && adPct >= 26 && apPct >= 26) {
      penalty = 1.2 * countScale;
      verdict = truePct >= 8 ? 'Optimal Hybrid + True Shred' : 'Optimal Balanced AP/AD';
    } else {
      verdict = adPct >= apPct ? 'AD-Leaning Hybrid' : 'AP-Leaning Hybrid';
    }
  } else if (assignedPicks.length >= 1) {
    verdict = adPct >= apPct ? 'AD Opening' : 'AP Opening';
  }

  // Radar 0-100 score
  const idealSpread = 100 - Math.abs(adPct - apPct) * 1.05 + truePct * 0.7;
  const balanceScore = Math.round(clamp(idealSpread, 28, 98));

  return { adPct, apPct, truePct, balanceScore, penalty: round1(penalty), verdict };
}

function evaluateTeamSynergies(assignedPicks) {
  const links = [];
  let totalScore = 0;

  for (let i = 0; i < assignedPicks.length; i += 1) {
    for (let j = i + 1; j < assignedPicks.length; j += 1) {
      const a = CHAMPION_MAP[assignedPicks[i].championId];
      const b = CHAMPION_MAP[assignedPicks[j].championId];
      if (!a || !b) continue;

      const directAB = a.synergies[b.id];
      const directBA = b.synergies[a.id];
      if (directAB || directBA) {
        const best = (directAB?.score || 0) >= (directBA?.score || 0) ? directAB : directBA;
        totalScore += best.score;
        links.push({
          pair: [a.id, b.id],
          names: `${a.name} + ${b.name}`,
          score: best.score,
          reason: best.reason
        });
      } else {
        // Subtle archetype micro-synergy
        const aArch = new Set(a.archetypes);
        const bArch = new Set(b.archetypes);
        if (aArch.has('engage') && bArch.has('engage')) {
          totalScore += 0.25;
        } else if ((aArch.has('protect') && bArch.has('scaling')) || (bArch.has('protect') && aArch.has('scaling'))) {
          totalScore += 0.3;
        } else if (aArch.has('poke') && bArch.has('poke')) {
          totalScore += 0.25;
        } else if (aArch.has('pick') && bArch.has('pick')) {
          totalScore += 0.25;
        } else if ((aArch.has('frontline') && bArch.has('ad_carry')) || (bArch.has('frontline') && aArch.has('ad_carry'))) {
          totalScore += 0.2;
        }
      }
    }
  }

  links.sort((x, y) => y.score - x.score);
  return { totalScore: round1(totalScore), links };
}

function evaluateCounters(bluePicks, redPicks) {
  const matchups = [];
  let blueNet = 0;

  for (const bp of bluePicks) {
    const bChamp = CHAMPION_MAP[bp.championId];
    if (!bChamp) continue;
    for (const rp of redPicks) {
      const rChamp = CHAMPION_MAP[rp.championId];
      if (!rChamp) continue;
      const sameLane = bp.role === rp.role;
      const laneMult = sameLane ? 1.25 : 0.85;

      const bCountersR = bChamp.counters[rChamp.id];
      if (bCountersR) {
        const weighted = round1(bCountersR.score * laneMult);
        blueNet += weighted;
        matchups.push({
          favoredSide: 'blue',
          winnerId: bChamp.id,
          loserId: rChamp.id,
          winnerName: bChamp.name,
          loserName: rChamp.name,
          sameLane,
          role: bp.role,
          delta: weighted,
          reason: bCountersR.reason
        });
      }

      const rCountersB = rChamp.counters[bChamp.id];
      if (rCountersB) {
        const weighted = round1(rCountersB.score * laneMult);
        blueNet -= weighted;
        matchups.push({
          favoredSide: 'red',
          winnerId: rChamp.id,
          loserId: bChamp.id,
          winnerName: rChamp.name,
          loserName: bChamp.name,
          sameLane,
          role: rp.role,
          delta: weighted,
          reason: rCountersB.reason
        });
      }
    }
  }

  // Macro archetype triangle: Engage > Poke > Protect > Engage
  const countArch = (picks, tag) =>
    picks.filter((p) => CHAMPION_MAP[p.championId]?.archetypes.includes(tag)).length;

  const bEng = countArch(bluePicks, 'engage');
  const bPoke = countArch(bluePicks, 'poke');
  const bProt = countArch(bluePicks, 'protect');
  const rEng = countArch(redPicks, 'engage');
  const rPoke = countArch(redPicks, 'poke');
  const rProt = countArch(redPicks, 'protect');

  const macroDelta =
    (bEng * rPoke - rEng * bPoke) * 0.22 +
    (bPoke * rProt - rPoke * bProt) * 0.2 +
    (bProt * rEng - rProt * bEng) * 0.22;

  blueNet += macroDelta;
  matchups.sort((a, b) => b.delta - a.delta);

  return { blueNet: round1(blueNet), matchups };
}

function evaluateCompShape(assignedPicks) {
  if (!assignedPicks.length) {
    return { score: 0, tags: ['Drafting...'], issues: [] };
  }
  const champs = assignedPicks.map((p) => CHAMPION_MAP[p.championId]).filter(Boolean);
  const counts = {};
  for (const c of champs) {
    for (const a of c.archetypes) {
      counts[a] = (counts[a] || 0) + 1;
    }
  }

  let score = 0;
  const issues = [];
  const n = champs.length;

  if (n >= 4) {
    if ((counts.frontline || 0) >= 1) score += 0.6;
    else {
      score -= n === 5 ? 2.6 : 1.3;
      issues.push('No Frontline Anchor');
    }

    if ((counts.engage || 0) >= 1 || (counts.pick || 0) >= 2) score += 0.5;
    else {
      score -= n === 5 ? 2.0 : 1.0;
      issues.push('Low Hard-Engage Threat');
    }

    if ((counts.scaling || 0) >= 1 && (counts.early_tempo || 0) >= 1) {
      score += 0.4;
    }
  } else if (n === 3) {
    if ((counts.frontline || 0) === 0) issues.push('Needs Frontline');
    if ((counts.engage || 0) === 0 && (counts.pick || 0) === 0) issues.push('Needs Engage/Pick');
  }

  const labelMap = {
    engage: 'Hard Engage',
    poke: 'Siege Poke',
    protect: 'Protect Carry',
    split: '1-3-1 Split',
    pick: 'Fog Pick',
    frontline: 'Front-to-Back',
    scaling: 'Late Scaling',
    early_tempo: 'Early Tempo'
  };

  const tags = Object.entries(counts)
    .filter(([k]) => labelMap[k])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => labelMap[k]);

  return { score: round1(score), tags: tags.length ? tags : ['Flex Setup'], issues };
}

function computeRadar(assignedPicks, damageMix, synergyScore) {
  if (!assignedPicks.length) {
    return {
      earlyTempo: 50,
      teamfight: 50,
      scaling: 50,
      damageBalance: 65,
      objectiveControl: 50
    };
  }
  const champs = assignedPicks.map((p) => CHAMPION_MAP[p.championId]).filter(Boolean);
  const avg = (key) => champs.reduce((sum, c) => sum + c.ratings[key], 0) / champs.length;

  const earlyTempo = Math.round(clamp(avg('earlyTempo') * 0.65 + avg('lanePriority') * 0.35, 30, 99));
  const teamfight = Math.round(clamp(avg('teamfight') + Math.min(8, synergyScore * 1.4), 30, 99));
  const scaling = Math.round(clamp(avg('scaling'), 30, 99));
  const damageBalance = damageMix.balanceScore;
  const objectiveControl = Math.round(clamp(avg('objectiveControl'), 30, 99));

  return { earlyTempo, teamfight, scaling, damageBalance, objectiveControl };
}

function computeJungleObjectiveTempo(bluePicks, redPicks, blueRadar, redRadar, blueName, redName) {
  const pickByRole = (picks, role) => {
    const found = picks.find((p) => p.role === role);
    return found ? CHAMPION_MAP[found.championId] : null;
  };

  const bTop = pickByRole(bluePicks, 'TOP');
  const bJgl = pickByRole(bluePicks, 'JGL');
  const bMid = pickByRole(bluePicks, 'MID');
  const bBot = pickByRole(bluePicks, 'BOT');
  const bSup = pickByRole(bluePicks, 'SUP');

  const rTop = pickByRole(redPicks, 'TOP');
  const rJgl = pickByRole(redPicks, 'JGL');
  const rMid = pickByRole(redPicks, 'MID');
  const rBot = pickByRole(redPicks, 'BOT');
  const rSup = pickByRole(redPicks, 'SUP');

  const avgLane = (list, key) => {
    const valid = list.filter(Boolean);
    if (!valid.length) return 50;
    return Math.round(valid.reduce((s, c) => s + c.ratings[key], 0) / valid.length);
  };

  // Early Voidgrubs (06:00 - 12:00): Top + Jgl + Mid lane prio & early tempo
  const bGrubs = Math.round(avgLane([bTop, bJgl, bMid], 'earlyTempo') * 0.6 + avgLane([bTop, bMid], 'lanePriority') * 0.4);
  const rGrubs = Math.round(avgLane([rTop, rJgl, rMid], 'earlyTempo') * 0.6 + avgLane([rTop, rMid], 'lanePriority') * 0.4);

  // Mid-game Atakhan & 3rd Dragon (18:00 - 24:00): Teamfight + Objective Control + Jgl/Sup
  const bAtakhan = Math.round(blueRadar.teamfight * 0.55 + blueRadar.objectiveControl * 0.45);
  const rAtakhan = Math.round(redRadar.teamfight * 0.55 + redRadar.objectiveControl * 0.45);

  // Late Baron / Elder (28:00+): Scaling + Objective Control + Carry DPS
  const bBaron = Math.round(blueRadar.scaling * 0.55 + blueRadar.objectiveControl * 0.3 + avgLane([bBot, bMid], 'scaling') * 0.15);
  const rBaron = Math.round(redRadar.scaling * 0.55 + redRadar.objectiveControl * 0.3 + avgLane([rBot, rMid], 'scaling') * 0.15);

  const leaderOf = (b, r) => (Math.abs(b - r) <= 2 ? 'EVEN' : b > r ? 'BLUE' : 'RED');

  const gameplan = [];
  if (bGrubs >= rGrubs + 3) {
    gameplan.push(
      `06:00 Voidgrubs: ${blueName} holds topside prio (${bGrubs} vs ${rGrubs}) — path ${bJgl ? bJgl.name : 'Jungle'} bot-to-top to stack 3-6 Grubs.`
    );
  } else if (rGrubs >= bGrubs + 3) {
    gameplan.push(
      `06:00 Voidgrubs: ${redName} leads early topside tempo (${rGrubs} vs ${bGrubs}) — trade cross-map first Dragon & protect weakside dives.`
    );
  } else {
    gameplan.push(`06:00 Voidgrubs: Contested topside (${bGrubs} vs ${rGrubs}) — play around mid-wave prio and support first-move timers.`);
  }

  if (bAtakhan >= rAtakhan + 3) {
    gameplan.push(
      `20:00 Atakhan: ${blueName} commands mid-game pit fights (${bAtakhan} vs ${rAtakhan}) — force 5v5 setups on vision choke points.`
    );
  } else if (rAtakhan >= bAtakhan + 3) {
    gameplan.push(
      `20:00 Atakhan: ${redName} threatens 5v5 pit fights (${rAtakhan} vs ${bAtakhan}) — leverage sidelane tempo and pick windows before grouping.`
    );
  } else {
    gameplan.push(`20:00 Atakhan: Knife-edge 5v5 contest (${bAtakhan} vs ${rAtakhan}) — secure river control 45s prior to spawn.`);
  }

  if (bBaron >= rBaron + 3) {
    gameplan.push(
      `28:00+ Baron/Elder: ${blueName} wins late-game insurance (${bBaron} vs ${rBaron}) — avoid forced early coinflips and scale to 3-item spikes.`
    );
  } else if (rBaron >= bBaron + 3) {
    gameplan.push(
      `28:00+ Baron/Elder: ${redName} outscales late (${rBaron} vs ${bBaron}) — accelerate tower plates and close before 30 minutes.`
    );
  } else {
    gameplan.push(`28:00+ Baron/Elder: Even late scaling (${bBaron} vs ${rBaron}) — execution around carry flashes decides the series.`);
  }

  return {
    earlyGrubs: { blue: bGrubs, red: rGrubs, leader: leaderOf(bGrubs, rGrubs), window: '06:00–14:00' },
    midAtakhan: { blue: bAtakhan, red: rAtakhan, leader: leaderOf(bAtakhan, rAtakhan), window: '18:00–25:00' },
    lateBaron: { blue: bBaron, red: rBaron, leader: leaderOf(bBaron, rBaron), window: '28:00+' },
    gameplan,
    blueJungleName: bJgl?.name || 'Unpicked',
    redJungleName: rJgl?.name || 'Unpicked',
    blueSupportName: bSup?.name || 'Unpicked',
    redSupportName: rSup?.name || 'Unpicked'
  };
}

/**
 * Full real-time draft analytics evaluation.
 */
export function evaluateDraft(seriesState, gameIndex = seriesState.currentGameIndex) {
  const game = seriesState.games[gameIndex];
  const bluePicks = assignBestRoles(game.bluePicks || []);
  const redPicks = assignBestRoles(game.redPicks || []);
  const lockedMap = getFearlessLockedMap(seriesState, gameIndex);
  const { roleDepth, pinchAlerts } = computeRoleDepthAndPinch(seriesState, gameIndex);

  // 1. Base meta strength over replacement (normalized so unequal pick counts mid-draft never inflate win prob)
  const sumStrength = (picks) =>
    picks.reduce((acc, p) => {
      const c = CHAMPION_MAP[p.championId];
      if (!c) return acc;
      return acc + (TIER_POWER[c.tier] - 1.1) * 0.85 + (c.baseWinRate - 51.2) * 1.15;
    }, 0);

  const metaStrengthDelta = round1(sumStrength(bluePicks) - sumStrength(redPicks));

  // 2. Pairwise + archetype synergies
  const blueSyn = evaluateTeamSynergies(bluePicks);
  const redSyn = evaluateTeamSynergies(redPicks);
  const synergyDelta = round1((blueSyn.totalScore - redSyn.totalScore) * 1.15);

  // 3. Lane & global counters
  const counters = evaluateCounters(bluePicks, redPicks);
  const counterDelta = round1(counters.blueNet * 1.1);

  // 4. Damage profile balance
  const blueDamage = computeDamageMix(bluePicks);
  const redDamage = computeDamageMix(redPicks);
  const damageMixDelta = round1(blueDamage.penalty - redDamage.penalty);

  // 5. Composition shape (frontline + engage integrity)
  const blueShape = evaluateCompShape(bluePicks);
  const redShape = evaluateCompShape(redPicks);
  const compShapeDelta = round1(blueShape.score - redShape.score);

  // 6. 5-Axis Composition Radar & Objective Tempo
  const blueRadar = computeRadar(bluePicks, blueDamage, blueSyn.totalScore);
  const redRadar = computeRadar(redPicks, redDamage, redSyn.totalScore);
  const objectiveTempoDelta = round1(
    ((blueRadar.objectiveControl - redRadar.objectiveControl) * 0.08 +
      (blueRadar.earlyTempo - redRadar.earlyTempo) * 0.05) *
      Math.min(1, (bluePicks.length + redPicks.length) / 6)
  );

  // 7. Fearless Pool Pinch Leverage (having already secured a severely pinched role while opponent has not!)
  let fearlessPinchDelta = 0;
  for (const role of ROLES) {
    const rd = roleDepth[role];
    if (rd.severity === 'CRITICAL') {
      if (!rd.blueNeedsRole && rd.redNeedsRole) fearlessPinchDelta += 1.4;
      else if (rd.blueNeedsRole && !rd.redNeedsRole) fearlessPinchDelta -= 1.4;
    } else if (rd.severity === 'HIGH') {
      if (!rd.blueNeedsRole && rd.redNeedsRole) fearlessPinchDelta += 0.8;
      else if (rd.blueNeedsRole && !rd.redNeedsRole) fearlessPinchDelta -= 0.8;
    }
  }
  fearlessPinchDelta = round1(fearlessPinchDelta);

  // 8. Slight competitive Blue Side first-pick/map-side baseline (+1.2%)
  const sideAdvantage = 1.2;

  const rawScore =
    sideAdvantage +
    metaStrengthDelta +
    synergyDelta +
    counterDelta +
    damageMixDelta +
    compShapeDelta +
    objectiveTempoDelta +
    fearlessPinchDelta;

  // Smooth logistic mapping into strictly bounded [5, 95] win probability
  const prob = 100 / (1 + Math.exp(-rawScore / 10.5));
  const blueWinProb = round1(clamp(prob, 5.0, 95.0));
  const redWinProb = round1(100 - blueWinProb);

  // Organize Fearless locked champions by game
  const lockedByGame = {};
  for (const entry of lockedMap.values()) {
    const key = `G${entry.lockedInGame}`;
    if (!lockedByGame[key]) lockedByGame[key] = [];
    lockedByGame[key].push(entry);
  }

  const jungleTempo = computeJungleObjectiveTempo(
    bluePicks,
    redPicks,
    blueRadar,
    redRadar,
    seriesState.blueTeamName,
    seriesState.redTeamName
  );

  return {
    gameNumber: game.gameNumber,
    seriesScore: getSeriesScore(seriesState),
    turn: getCurrentTurn(game),
    blueWinProb,
    redWinProb,
    winProbBreakdown: {
      sideAdvantage,
      metaStrengthDelta,
      synergyDelta,
      counterDelta,
      damageMixDelta,
      compShapeDelta,
      objectiveTempoDelta,
      fearlessPinchDelta
    },
    bluePicks,
    redPicks,
    blueBans: [...game.blueBans],
    redBans: [...game.redBans],
    blueRadar,
    redRadar,
    blueDamage,
    redDamage,
    blueCompTags: blueShape.tags,
    redCompTags: redShape.tags,
    blueCompIssues: blueShape.issues,
    redCompIssues: redShape.issues,
    synergyLinks: {
      blue: blueSyn.links,
      red: redSyn.links
    },
    counterMatchups: counters.matchups,
    jungleTempo,
    fearlessSummary: {
      mode: seriesState.fearlessMode,
      lockedCount: lockedMap.size,
      totalPool: CHAMPIONS.length,
      remainingPool: CHAMPIONS.length - lockedMap.size,
      lockedEntries: Array.from(lockedMap.values()),
      lockedByGame,
      roleDepth,
      pinchAlerts
    }
  };
}

/**
 * Top-K deterministic AI Pick / Ban Recommender.
 * Explains exact win-probability delta, synergy gain, counter leverage, damage-mix fix,
 * and 2026 Fearless Draft cross-game pinch-ban pressure.
 */
export function recommendNextActions(seriesState, options = {}) {
  const gameIndex = options.gameIndex ?? seriesState.currentGameIndex;
  const topK = options.topK ?? 3;
  const game = seriesState.games[gameIndex];
  const turn = getCurrentTurn(game);

  const side = options.side || turn.side;
  const action = options.action || turn.action;

  if (!side || !action) {
    return {
      side: null,
      action: null,
      isComplete: true,
      recommendations: []
    };
  }

  const baseEval = evaluateDraft(seriesState, gameIndex);
  const usedInGame = getUsedInGameSet(game);
  const openRolesForSide = new Set(getOpenRoles(side === 'blue' ? game.bluePicks : game.redPicks));
  const oppSide = side === 'blue' ? 'red' : 'blue';
  const openRolesForOpp = new Set(getOpenRoles(oppSide === 'blue' ? game.bluePicks : game.redPicks));

  const candidates = CHAMPIONS.filter((c) => {
    if (usedInGame.has(c.id)) return false;
    if (isChampionLockedForSide(seriesState, c.id, side, gameIndex)) return false;
    return true;
  });

  const scored = [];

  if (action === 'pick') {
    for (const champ of candidates) {
      // Must fit an open role for this team (either primary or flex)
      const fitsPrimary = openRolesForSide.has(champ.primaryRole);
      const matchingFlexRole = champ.roles.find((r) => openRolesForSide.has(r));
      if (!fitsPrimary && !matchingFlexRole) continue;

      const targetRole = fitsPrimary ? champ.primaryRole : matchingFlexRole;
      const simState = applyDraftAction(seriesState, champ.id, {
        gameIndex,
        side,
        action: 'pick',
        role: targetRole
      });
      const simEval = evaluateDraft(simState, gameIndex);

      const baseSideProb = side === 'blue' ? baseEval.blueWinProb : baseEval.redWinProb;
      const simSideProb = side === 'blue' ? simEval.blueWinProb : simEval.redWinProb;
      const winProbDelta = round1(simSideProb - baseSideProb);

      const synDelta = round1(
        (side === 'blue' ? 1 : -1) * (simEval.winProbBreakdown.synergyDelta - baseEval.winProbBreakdown.synergyDelta)
      );
      const cntDelta = round1(
        (side === 'blue' ? 1 : -1) * (simEval.winProbBreakdown.counterDelta - baseEval.winProbBreakdown.counterDelta)
      );
      const dmgDelta = round1(
        (side === 'blue' ? 1 : -1) * (simEval.winProbBreakdown.damageMixDelta - baseEval.winProbBreakdown.damageMixDelta)
      );

      // Fearless denial bonus: securing an S/S+ pick in a pinched role that the opponent ALSO needs!
      const roleInfo = baseEval.fearlessSummary.roleDepth[targetRole];
      let fearlessPinchValue = 0;
      if (roleInfo && openRolesForOpp.has(targetRole) && (champ.tier === 'S+' || champ.tier === 'S')) {
        if (roleInfo.severity === 'CRITICAL') fearlessPinchValue = 2.8;
        else if (roleInfo.severity === 'HIGH') fearlessPinchValue = 1.6;
        else if (roleInfo.severity === 'WATCH' && gameIndex >= 1) fearlessPinchValue = 0.7;
      }

      const flexBonus = champ.roles.length > 1 && game.history.length < 12 ? 0.55 : 0;
      const primaryBonus = fitsPrimary ? 0.45 : 0;
      const compositeScore = round1(
        winProbDelta * 1.45 + fearlessPinchValue + flexBonus + primaryBonus + TIER_POWER[champ.tier] * 0.3
      );

      const tags = [];
      tags.push(`${winProbDelta >= 0 ? '+' : ''}${winProbDelta.toFixed(1)}% Win Prob`);
      if (synDelta >= 0.8) tags.push(`Synergy +${synDelta.toFixed(1)}`);
      if (cntDelta >= 0.8) tags.push(`Counter +${cntDelta.toFixed(1)}`);
      if (dmgDelta >= 0.8) {
        tags.push(champ.damageProfile.ap >= 0.6 ? 'Fixes AP Deficit' : 'Fixes AD Mix');
      }
      if (fearlessPinchValue >= 1.5) {
        tags.push(`Fearless Steal (${roleInfo.availablePriorityCount} S-tier ${targetRole} left)`);
      } else if (champ.roles.length > 1 && game.history.length < 12) {
        tags.push(`Flex ${champ.roles.join('/')}`);
      }

      // Build human coach rationale
      const simTeamLinks = side === 'blue' ? simEval.synergyLinks.blue : simEval.synergyLinks.red;
      const topLink = simTeamLinks.find((l) => l.pair.includes(champ.id));
      const topCounter = simEval.counterMatchups.find(
        (m) => m.favoredSide === side && m.winnerId === champ.id
      );

      const parts = [];
      if (topLink) parts.push(`${topLink.names}: ${topLink.reason}`);
      if (topCounter) parts.push(`Counters ${topCounter.loserName}: ${topCounter.reason}`);
      if (fearlessPinchValue >= 1.5) {
        parts.push(
          `Fearless pinch priority — locks out one of only ${roleInfo.availablePriorityCount} remaining S/S+ ${targetRole} picks.`
        );
      }
      if (!parts.length) {
        parts.push(
          `Tier ${champ.tier} ${ROLE_LABELS[targetRole]} anchor (${champ.baseWinRate}% WR) boosting team ${
            champ.ratings.teamfight >= 88 ? '5v5 teamfight' : 'early objective tempo'
          }.`
        );
      }

      scored.push({
        championId: champ.id,
        championName: champ.name,
        role: targetRole,
        action: 'pick',
        side,
        tier: champ.tier,
        compositeScore,
        winProbDelta,
        synergyDelta: synDelta,
        counterDelta: cntDelta,
        damageMixDelta: dmgDelta,
        fearlessPinchValue: round1(fearlessPinchValue),
        tags: tags.slice(0, 4),
        rationale: parts.slice(0, 2).join(' • ')
      });
    }
  } else {
    // BAN recommendation: rank enemy threats by how much opponent gains if they pick it
    // + Fearless Pinch-Ban Starvation Bonus when starving an open opponent role!
    for (const champ of candidates) {
      const oppMatchingRole = openRolesForOpp.has(champ.primaryRole)
        ? champ.primaryRole
        : champ.roles.find((r) => openRolesForOpp.has(r));
      if (!oppMatchingRole) continue;

      const simOppPick = applyDraftAction(seriesState, champ.id, {
        gameIndex,
        side: oppSide,
        action: 'pick',
        role: oppMatchingRole
      });
      const simEval = evaluateDraft(simOppPick, gameIndex);

      const baseOppProb = oppSide === 'blue' ? baseEval.blueWinProb : baseEval.redWinProb;
      const simOppProb = oppSide === 'blue' ? simEval.blueWinProb : simEval.redWinProb;
      const threatWinProb = round1(simOppProb - baseOppProb);

      const counterThreat = round1(
        (oppSide === 'blue' ? 1 : -1) *
          (simEval.winProbBreakdown.counterDelta - baseEval.winProbBreakdown.counterDelta)
      );
      const synergyThreat = round1(
        (oppSide === 'blue' ? 1 : -1) *
          (simEval.winProbBreakdown.synergyDelta - baseEval.winProbBreakdown.synergyDelta)
      );

      // Fearless Pinch-Ban Bonus: HUGE value if WE already filled this role, OPPONENT has NOT,
      // and banning this S/S+ champion pushes their remaining pool into starvation!
      const roleInfo = baseEval.fearlessSummary.roleDepth[oppMatchingRole];
      let pinchBonus = 0;
      const weAlreadyFilled = !openRolesForSide.has(oppMatchingRole);
      if (roleInfo && (champ.tier === 'S+' || champ.tier === 'S')) {
        if (weAlreadyFilled && roleInfo.availablePriorityCount <= 3) {
          pinchBonus = 5.4;
        } else if (weAlreadyFilled && roleInfo.availablePriorityCount <= 5) {
          pinchBonus = 2.8;
        } else if (roleInfo.severity === 'CRITICAL') {
          pinchBonus = 1.9;
        } else if (roleInfo.severity === 'HIGH') {
          pinchBonus = 1.0;
        }
      }

      const compositeScore = round1(
        threatWinProb * 1.45 + pinchBonus + TIER_POWER[champ.tier] * 0.45 + (champ.proPresence - 65) * 0.03
      );

      const tags = [];
      if (pinchBonus >= 2.0) {
        tags.push(`FEARLESS PINCH BAN (${oppMatchingRole}: ${roleInfo.availablePriorityCount} S-tier left)`);
      }
      if (threatWinProb > 0.1) {
        tags.push(`Denies +${threatWinProb.toFixed(1)}% Enemy Win Prob`);
      } else {
        tags.push(`Denies ${champ.tier} Role Comfort`);
      }
      if (counterThreat >= 0.9) tags.push(`Blocks Counter Threat`);
      if (synergyThreat >= 0.9) tags.push(`Breaks Enemy Combo`);
      if (tags.length < 3) tags.push(`${champ.tier} Priority (${champ.proPresence}% Pres.)`);

      const topThreatCounter = simEval.counterMatchups.find(
        (m) => m.favoredSide === oppSide && m.winnerId === champ.id
      );
      const oppLinks = oppSide === 'blue' ? simEval.synergyLinks.blue : simEval.synergyLinks.red;
      const topThreatLink = oppLinks.find((l) => l.pair.includes(champ.id));

      const parts = [];
      if (pinchBonus >= 2.0) {
        parts.push(
          `Fearless Pool Pinch: ${
            side === 'blue' ? seriesState.blueTeamName : seriesState.redTeamName
          } already locked ${oppMatchingRole}, while opponent has only ${roleInfo.availablePriorityCount} S/S+ options left.`
        );
      }
      if (topThreatCounter) {
        parts.push(`Prevents counter into ${topThreatCounter.loserName} (${topThreatCounter.reason}).`);
      } else if (topThreatLink) {
        parts.push(`Breaks opponent ${topThreatLink.names} combo (${topThreatLink.reason}).`);
      } else if (!parts.length) {
        parts.push(`High-presence Tier ${champ.tier} ${ROLE_LABELS[oppMatchingRole]} threat (${champ.proPresence}% pro presence).`);
      }

      scored.push({
        championId: champ.id,
        championName: champ.name,
        role: oppMatchingRole,
        action: 'ban',
        side,
        tier: champ.tier,
        compositeScore,
        winProbDelta: round1(threatWinProb),
        synergyDelta: synergyThreat,
        counterDelta: counterThreat,
        damageMixDelta: 0,
        fearlessPinchValue: round1(pinchBonus),
        tags: tags.slice(0, 4),
        rationale: parts.slice(0, 2).join(' ')
      });
    }
  }

  // Deterministic tie-breaking by compositeScore desc, then championId asc
  scored.sort((a, b) => (b.compositeScore - a.compositeScore) || a.championId.localeCompare(b.championId));

  return {
    side,
    action,
    isComplete: false,
    turnLabel: turn.label,
    recommendations: scored.slice(0, topK).map((rec, idx) => ({
      rank: idx + 1,
      ...rec
    }))
  };
}

/**
 * Helper to build preset series cleanly through validated actions.
 */
function buildPresetSeries({ seriesName, blueTeamName, redTeamName, completedGames, currentGameActions }) {
  let state = createSeriesState({ seriesName, blueTeamName, redTeamName, fearlessMode: 'hard' });

  for (let g = 0; g < completedGames.length; g += 1) {
    const cg = completedGames[g];
    const game = state.games[g];
    game.blueBans = [...(cg.blueBans || [])];
    game.redBans = [...(cg.redBans || [])];
    game.bluePicks = assignBestRoles(cg.bluePicks);
    game.redPicks = assignBestRoles(cg.redPicks);
    game.winner = cg.winner;
    // Populate minimal history marker
    game.history = [
      ...game.blueBans.map((id, i) => ({ stepIndex: i, side: 'blue', action: 'ban', championId: id })),
      ...game.redBans.map((id, i) => ({ stepIndex: i, side: 'red', action: 'ban', championId: id })),
      ...game.bluePicks.map((p, i) => ({ stepIndex: i + 10, side: 'blue', action: 'pick', championId: p.championId, role: p.role })),
      ...game.redPicks.map((p, i) => ({ stepIndex: i + 15, side: 'red', action: 'pick', championId: p.championId, role: p.role }))
    ];
  }

  state.currentGameIndex = completedGames.length;

  for (const champId of currentGameActions || []) {
    state = applyDraftAction(state, champId);
  }
  return state;
}

export const PRESET_DEFINITIONS = {
  game3_fearless_pinch: {
    id: 'game3_fearless_pinch',
    name: 'Bo5 Game 3 — Fearless Pinch Scenario (20 Locked)',
    shortName: 'Bo5 Game 3 Fearless',
    description:
      'Series tied 1-1! 20 S-tier champions are Fearless Locked from Games 1 & 2. Entering Phase 2 Ban 4 on Cloud9 Blue Side with Bot & Jungle pools critically pinched.'
  },
  game4_match_point: {
    id: 'game4_match_point',
    name: 'Bo5 Game 4 — Match Point Pinch (30 Locked)',
    shortName: 'Game 4 Match Point',
    description:
      'Cloud9 leads 2-1 with 30 champions locked out across Games 1–3! Deep pocket-pick draft with severe cross-role pool exhaustion.'
  },
  game1_fresh: {
    id: 'game1_fresh',
    name: 'Bo5 Game 1 — Fresh Series Start',
    shortName: 'Game 1 Fresh',
    description: 'Clean Bo5 Game 1 starting at Phase 1 Blue Ban 1 with all 48 competitive meta champions unlocked.'
  }
};

export function createPresetSeries(presetId = 'game3_fearless_pinch') {
  if (presetId === 'game1_fresh') {
    return createSeriesState({
      seriesName: 'Cloud9 vs Rival — Bo5 Game 1 (2026 Hard Fearless)',
      blueTeamName: 'Cloud9',
      redTeamName: 'Gen.G / Rival'
    });
  }

  const game1 = {
    winner: 'blue',
    blueBans: ['aurora', 'yone', 'poppy', 'bard', 'gwen'],
    redBans: ['nocturne', 'taliyah', 'alistar', 'jinx', 'jax'],
    bluePicks: ['ksante', 'skarner', 'orianna', 'kalista', 'renata'],
    redPicks: ['rumble', 'vi', 'azir', 'varus', 'rell']
  };

  const game2 = {
    winner: 'red',
    blueBans: ['nocturne', 'aurora', 'yone', 'gwen', 'poppy'],
    redBans: ['corki', 'taliyah', 'leona', 'braum', 'leesin'],
    bluePicks: ['ambessa', 'sejuani', 'aurora', 'kaisa', 'nautilus'],
    redPicks: ['gnar', 'maokai', 'ahri', 'xayah', 'rakan']
  };

  if (presetId === 'game3_fearless_pinch') {
    // Game 3 live at Turn 14/20 (Blue Ban 4):
    // 20 champions locked from Games 1 & 2 (all 4 top-tier ADCs & 4 S+ Junglers gone!)
    // Phase 1 Bans (6): B1 yone, R1 taliyah, B2 poppy, R2 bard, B3 gwen, R3 leesin
    // Phase 1 Picks (6):
    //   B1: nocturne (JGL)
    //   R1: xinzhao (JGL), R2: alistar (SUP)
    //   B2: ashe (BOT), B3: braum (SUP)  <-- C9 already locked BOT & SUP, Rival still needs TOP & BOT!
    //   R3: sylas (MID)
    // Phase 2 Ban 4 (R4): renekton
    // Next turn is Turn 14 (stepIndex 13): BLUE BAN 4 — C9 can PINCH-BAN opponent's last S-tier ADCs (Jhin / Ezreal / Corki)!
    return buildPresetSeries({
      seriesName: 'Cloud9 vs Rival — 2026 Hard Fearless Bo5 (Tied 1-1)',
      blueTeamName: 'Cloud9',
      redTeamName: 'Gen.G / Rival',
      completedGames: [game1, game2],
      currentGameActions: [
        'yone', 'taliyah', 'poppy', 'bard', 'gwen', 'leesin',
        'nocturne', 'xinzhao', 'alistar', 'ashe', 'braum', 'sylas',
        'renekton'
      ]
    });
  }

  if (presetId === 'game4_match_point') {
    const game3 = {
      winner: 'blue',
      blueBans: ['yone', 'poppy', 'gwen', 'ezreal', 'jhin'],
      redBans: ['taliyah', 'syndra', 'leesin', 'renekton', 'ornn'],
      bluePicks: ['jax', 'nocturne', 'corki', 'ashe', 'braum'],
      redPicks: ['gragas', 'xinzhao', 'sylas', 'ziggs', 'alistar']
    };
    // Game 4 starts with 30/48 champions Fearless Locked!
    // Put 4 Phase-1 Bans + 2 Phase-1 Picks on the board so the radar & pinch alerts light up immediately
    return buildPresetSeries({
      seriesName: 'Cloud9 vs Rival — Game 4 Match Point (C9 Leads 2-1)',
      blueTeamName: 'Cloud9',
      redTeamName: 'Gen.G / Rival',
      completedGames: [game1, game2, game3],
      currentGameActions: ['yone', 'taliyah', 'poppy', 'gwen', 'leesin', 'syndra', 'viego', 'leona']
    });
  }

  return createPresetSeries('game3_fearless_pinch');
}

/**
 * Generates structured JSON Pro Coach Scouting Brief.
 */
export function exportScoutingBriefJson(seriesState, gameIndex = seriesState.currentGameIndex) {
  const evaluation = evaluateDraft(seriesState, gameIndex);
  const recommendations = recommendNextActions(seriesState, { gameIndex, topK: 3 });

  return {
    generatedAt: new Date().toISOString(),
    tool: 'C9 Fearless Draft AI Coach v1.0.0',
    series: {
      name: seriesState.seriesName,
      blueTeam: seriesState.blueTeamName,
      redTeam: seriesState.redTeamName,
      fearlessMode: seriesState.fearlessMode,
      score: evaluation.seriesScore,
      activeGame: evaluation.gameNumber
    },
    winProbability: {
      blue: evaluation.blueWinProb,
      red: evaluation.redWinProb,
      breakdown: evaluation.winProbBreakdown
    },
    draftBoard: {
      blueBans: evaluation.blueBans.map((id) => CHAMPION_MAP[id]?.name || id),
      redBans: evaluation.redBans.map((id) => CHAMPION_MAP[id]?.name || id),
      bluePicks: evaluation.bluePicks.map((p) => ({ role: p.role, champion: CHAMPION_MAP[p.championId]?.name || p.championId })),
      redPicks: evaluation.redPicks.map((p) => ({ role: p.role, champion: CHAMPION_MAP[p.championId]?.name || p.championId }))
    },
    compositionRadar: {
      blue: evaluation.blueRadar,
      red: evaluation.redRadar
    },
    damageProfiles: {
      blue: evaluation.blueDamage,
      red: evaluation.redDamage
    },
    fearlessPool: {
      lockedCount: evaluation.fearlessSummary.lockedCount,
      remainingPool: evaluation.fearlessSummary.remainingPool,
      pinchAlerts: evaluation.fearlessSummary.pinchAlerts
    },
    jungleObjectiveTempo: evaluation.jungleTempo,
    keySynergies: evaluation.synergyLinks,
    counterMatchups: evaluation.counterMatchups.slice(0, 6),
    nextTurnRecommendations: recommendations
  };
}

/**
 * Generates clean Markdown Pro Coach Scouting Brief ready for team Discord/Notion/JetBrains docs.
 */
export function exportScoutingBriefMarkdown(seriesState, gameIndex = seriesState.currentGameIndex) {
  const brief = exportScoutingBriefJson(seriesState, gameIndex);
  const evalData = evaluateDraft(seriesState, gameIndex);

  const fmtPicks = (picks) =>
    picks.length
      ? picks.map((p) => `- **${p.role}**: ${p.champion}`).join('\n')
      : '- *(No picks locked yet)*';

  const fmtBans = (bans) => (bans.length ? bans.join(', ') : '*(None)*');

  const lines = [
    `# Cloud9 Fearless Draft AI — Pro Coach Scouting Brief`,
    ``,
    `**Series:** ${brief.series.name} | **Score:** ${brief.series.blueTeam} ${brief.series.score.blue} – ${brief.series.score.red} ${brief.series.redTeam} | **Active:** Game ${brief.series.activeGame} (${brief.series.fearlessMode.toUpperCase()} FEARLESS)`,
    `**Fearless Lockouts:** ${brief.fearlessPool.lockedCount} / ${CHAMPIONS.length} meta champions permanently locked (${brief.fearlessPool.remainingPool} remaining)`,
    ``,
    `## 1. Live Win Probability & Factor Telemetry`,
    `- **${brief.series.blueTeam} (Blue Side):** **${brief.winProbability.blue.toFixed(1)}%**`,
    `- **${brief.series.redTeam} (Red Side):** **${brief.winProbability.red.toFixed(1)}%**`,
    `- **Drivers (Blue Delta):** Side ${brief.winProbability.breakdown.sideAdvantage >= 0 ? '+' : ''}${brief.winProbability.breakdown.sideAdvantage} | Meta ${brief.winProbability.breakdown.metaStrengthDelta >= 0 ? '+' : ''}${brief.winProbability.breakdown.metaStrengthDelta} | Synergy ${brief.winProbability.breakdown.synergyDelta >= 0 ? '+' : ''}${brief.winProbability.breakdown.synergyDelta} | Counters ${brief.winProbability.breakdown.counterDelta >= 0 ? '+' : ''}${brief.winProbability.breakdown.counterDelta} | Damage Mix ${brief.winProbability.breakdown.damageMixDelta >= 0 ? '+' : ''}${brief.winProbability.breakdown.damageMixDelta} | Fearless Pinch ${brief.winProbability.breakdown.fearlessPinchDelta >= 0 ? '+' : ''}${brief.winProbability.breakdown.fearlessPinchDelta}`,
    ``,
    `## 2. Game ${brief.series.activeGame} Draft Board`,
    `### ${brief.series.blueTeam} (Blue Side) — ${evalData.blueCompTags.join(' / ')}`,
    `- **Bans:** ${fmtBans(brief.draftBoard.blueBans)}`,
    fmtPicks(brief.draftBoard.bluePicks),
    `- **Damage Split:** ${brief.damageProfiles.blue.adPct}% AD / ${brief.damageProfiles.blue.apPct}% AP / ${brief.damageProfiles.blue.truePct}% True (*${brief.damageProfiles.blue.verdict}*)`,
    ``,
    `### ${brief.series.redTeam} (Red Side) — ${evalData.redCompTags.join(' / ')}`,
    `- **Bans:** ${fmtBans(brief.draftBoard.redBans)}`,
    fmtPicks(brief.draftBoard.redPicks),
    `- **Damage Split:** ${brief.damageProfiles.red.adPct}% AD / ${brief.damageProfiles.red.apPct}% AP / ${brief.damageProfiles.red.truePct}% True (*${brief.damageProfiles.red.verdict}*)`,
    ``,
    `## 3. 5-Axis Composition Radar Comparison`,
    `| Axis | ${brief.series.blueTeam} (Blue) | ${brief.series.redTeam} (Red) | Edge |`,
    `|---|---:|---:|---|`,
    `| Early Tempo | ${brief.compositionRadar.blue.earlyTempo} | ${brief.compositionRadar.red.earlyTempo} | ${brief.compositionRadar.blue.earlyTempo >= brief.compositionRadar.red.earlyTempo ? brief.series.blueTeam : brief.series.redTeam} |`,
    `| Teamfight | ${brief.compositionRadar.blue.teamfight} | ${brief.compositionRadar.red.teamfight} | ${brief.compositionRadar.blue.teamfight >= brief.compositionRadar.red.teamfight ? brief.series.blueTeam : brief.series.redTeam} |`,
    `| Scaling | ${brief.compositionRadar.blue.scaling} | ${brief.compositionRadar.red.scaling} | ${brief.compositionRadar.blue.scaling >= brief.compositionRadar.red.scaling ? brief.series.blueTeam : brief.series.redTeam} |`,
    `| Damage Balance | ${brief.compositionRadar.blue.damageBalance} | ${brief.compositionRadar.red.damageBalance} | ${brief.compositionRadar.blue.damageBalance >= brief.compositionRadar.red.damageBalance ? brief.series.blueTeam : brief.series.redTeam} |`,
    `| Objective Control | ${brief.compositionRadar.blue.objectiveControl} | ${brief.compositionRadar.red.objectiveControl} | ${brief.compositionRadar.blue.objectiveControl >= brief.compositionRadar.red.objectiveControl ? brief.series.blueTeam : brief.series.redTeam} |`,
    ``,
    `## 4. Fearless Draft Role Pinch Alerts`,
    ...(brief.fearlessPool.pinchAlerts.length
      ? brief.fearlessPool.pinchAlerts.map((a) => `- **[${a.severity}] ${a.message}**`)
      : ['- No critical role pinch alerts yet (healthy pool depth across all 5 roles).']),
    ``,
    `## 5. Jungle & Objective Tempo Gameplan`,
    ...brief.jungleObjectiveTempo.gameplan.map((line) => `- ${line}`),
    ``,
    `## 6. Top-3 AI Coaching Recommendations (${brief.nextTurnRecommendations.isComplete ? 'Draft Complete' : brief.nextTurnRecommendations.turnLabel})`,
    ...(brief.nextTurnRecommendations.recommendations.length
      ? brief.nextTurnRecommendations.recommendations.map(
          (r) =>
            `${r.rank}. **${r.action.toUpperCase()} ${r.championName} (${r.role}, Tier ${r.tier})** — \`${r.tags.join(' | ')}\`\n   - ${r.rationale}`
        )
      : ['- Draft complete — lock game result and advance to next Fearless Bo5 game to carry over all 10 champions into the global lockout pool.'])
  ];

  return lines.join('\n');
}
