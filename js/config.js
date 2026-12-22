'use strict';

window.BingoApp = window.BingoApp || {};

(function (app) {
  const THEMES = {
    Yellow: { hex: '#FFD200', ink: '#0B0B0B', markedNum: '#FFD200', pillAccent: '#B45309' },
    Red:    { hex: '#E53935', ink: '#FFFFFF', markedNum: '#FFFFFF', pillAccent: '#C81E1E' },
    Lilac:  { hex: '#C084FC', ink: '#0B0B0B', markedNum: '#C084FC', pillAccent: '#7E22CE' },
    Brown:  { hex: '#9C6644', ink: '#FFFFFF', markedNum: '#FFFFFF', pillAccent: '#7C4321' },
    Pink:   { hex: '#F472B6', ink: '#0B0B0B', markedNum: '#F472B6', pillAccent: '#BE185D' },
    Green:  { hex: '#22C55E', ink: '#0B0B0B', markedNum: '#22C55E', pillAccent: '#15803D' },
    Blue:   { hex: '#3B82F6', ink: '#FFFFFF', markedNum: '#FFFFFF', pillAccent: '#1D4ED8' },
    Grey:   { hex: '#9CA3AF', ink: '#0B0B0B', markedNum: '#9CA3AF', pillAccent: '#4B5563' },
    Peach:  { hex: '#FDBA74', ink: '#0B0B0B', markedNum: '#FDBA74', pillAccent: '#B83B24' },
    Orange: { hex: '#FB923C', ink: '#0B0B0B', markedNum: '#FB923C', pillAccent: '#C2410C' }
  };

  const COLOUR_NAMES = Object.keys(THEMES);
  const GAME_TYPES = ['Main book', 'Flyer'];
  const OBJECTIVE_KEYS = ['oneLine', 'twoLines', 'fullHouse'];
  const OBJECTIVE_LABELS = {
    oneLine: '1 LINE',
    twoLines: '2 LINES',
    fullHouse: 'FULL HOUSE'
  };

  function makeGame(type, colour, oneLine, twoLines, fullHouse, id) {
    return {
      id: id || ('game_' + Math.random().toString(36).slice(2, 10)),
      type: type,
      colour: colour,
      objectives: {
        oneLine: { enabled: oneLine.enabled, prize: oneLine.prize },
        twoLines: { enabled: twoLines.enabled, prize: twoLines.prize },
        fullHouse: { enabled: fullHouse.enabled, prize: fullHouse.prize }
      }
    };
  }

  function createDefaultGames() {
    return [
      makeGame('Main book', 'Yellow', { enabled: true, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 40 }, 'default_1'),
      makeGame('Main book', 'Red',    { enabled: true, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 40 }, 'default_2'),
      makeGame('Main book', 'Lilac',  { enabled: true, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 40 }, 'default_3'),
      makeGame('Flyer',     'Red',    { enabled: false, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 100 }, 'default_4'),
      makeGame('Main book', 'Brown',  { enabled: true, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 40 }, 'default_5'),
      makeGame('Main book', 'Pink',   { enabled: true, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 40 }, 'default_6'),
      makeGame('Main book', 'Green',  { enabled: true, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 40 }, 'default_7'),
      makeGame('Flyer',     'Blue',   { enabled: false, prize: 20 }, { enabled: false, prize: 30 }, { enabled: true, prize: 200 }, 'default_8')
    ];
  }

  function validateImportedPayload(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, error: 'Invalid JSON root: expected an object with "settings" and "games".' };
    }

    if (!data.settings || typeof data.settings !== 'object') {
      return { ok: false, error: 'Missing or invalid "settings" object.' };
    }
    if (typeof data.settings.animations !== 'boolean' || typeof data.settings.audio !== 'boolean') {
      return { ok: false, error: '"settings.animations" and "settings.audio" must be booleans.' };
    }

    if (!Array.isArray(data.games) || data.games.length === 0) {
      return { ok: false, error: '"games" must be a non-empty array.' };
    }

    const sanitizedGames = [];
    const seenIds = new Set();

    for (let i = 0; i < data.games.length; i++) {
      const g = data.games[i];
      const rowLabel = 'Game #' + (i + 1);
      if (!g || typeof g !== 'object') {
        return { ok: false, error: rowLabel + ' must be an object.' };
      }
      if (!GAME_TYPES.includes(g.type)) {
        return { ok: false, error: rowLabel + ' has invalid type "' + String(g.type) + '". Expected "Main book" or "Flyer".' };
      }
      if (!COLOUR_NAMES.includes(g.colour)) {
        return { ok: false, error: rowLabel + ' has invalid colour "' + String(g.colour) + '".' };
      }
      if (!g.objectives || typeof g.objectives !== 'object') {
        return { ok: false, error: rowLabel + ' is missing "objectives".' };
      }

      let enabledCount = 0;
      const sanitizedObj = {};
      for (const key of OBJECTIVE_KEYS) {
        const obj = g.objectives[key];
        if (!obj || typeof obj !== 'object') {
          return { ok: false, error: rowLabel + ' is missing objective "' + key + '".' };
        }
        if (typeof obj.enabled !== 'boolean') {
          return { ok: false, error: rowLabel + ' objective "' + key + '.enabled" must be a boolean.' };
        }
        if (typeof obj.prize !== 'number' || !Number.isFinite(obj.prize) || obj.prize < 0) {
          return { ok: false, error: rowLabel + ' objective "' + key + '.prize" must be a non-negative number.' };
        }
        if (obj.enabled) enabledCount++;
        sanitizedObj[key] = {
          enabled: obj.enabled,
          prize: Math.round(obj.prize * 100) / 100
        };
      }

      if (enabledCount === 0) {
        return { ok: false, error: rowLabel + ' must have at least one enabled objective.' };
      }

      let id = typeof g.id === 'string' && g.id.trim() ? g.id.trim() : ('import_' + i + '_' + Math.random().toString(36).slice(2, 7));
      if (seenIds.has(id)) {
        id = id + '_' + i;
      }
      seenIds.add(id);

      sanitizedGames.push({
        id: id,
        type: g.type,
        colour: g.colour,
        objectives: sanitizedObj
      });
    }

    return {
      ok: true,
      payload: {
        settings: {
          animations: data.settings.animations,
          audio: data.settings.audio
        },
        games: sanitizedGames
      }
    };
  }

  app.Config = {
    STORAGE_KEY: 'bingo_caller_v1',
    THEMES: THEMES,
    COLOUR_NAMES: COLOUR_NAMES,
    GAME_TYPES: GAME_TYPES,
    OBJECTIVE_KEYS: OBJECTIVE_KEYS,
    OBJECTIVE_LABELS: OBJECTIVE_LABELS,
    makeGame: makeGame,
    createDefaultGames: createDefaultGames,
    validateImportedPayload: validateImportedPayload
  };
})(window.BingoApp);
