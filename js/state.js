'use strict';

window.BingoApp = window.BingoApp || {};

(function (app) {
  const Config = app.Config;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getFirstEnabledObjective(game) {
    for (const key of Config.OBJECTIVE_KEYS) {
      if (game.objectives[key] && game.objectives[key].enabled) {
        return key;
      }
    }
    return 'fullHouse';
  }

  function getNextEnabledObjective(game, currentKey) {
    const startIdx = Config.OBJECTIVE_KEYS.indexOf(currentKey);
    for (let i = startIdx + 1; i < Config.OBJECTIVE_KEYS.length; i++) {
      const key = Config.OBJECTIVE_KEYS[i];
      if (game.objectives[key] && game.objectives[key].enabled) {
        return key;
      }
    }
    return null;
  }

  class BingoStore {
    constructor() {
      this.state = {
        screen: 'settings',
        hasStarted: false,
        awaitingNextGame: false,
        finished: false,
        settings: {
          animations: true,
          audio: true
        },
        games: Config.createDefaultGames(),
        activeGameIndex: 0,
        activeObjectiveKey: 'oneLine',
        drawnNumbers: [],
        undoStack: []
      };
      this.loadFromStorage();
      this._ensureValidObjective();
    }

    loadFromStorage() {
      try {
        const raw = localStorage.getItem(Config.STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const validation = Config.validateImportedPayload(parsed);
        if (validation.ok) {
          this.state.settings = validation.payload.settings;
          this.state.games = validation.payload.games;
        }
      } catch (_e) {
        // Fallback to defaults if localStorage is unavailable or corrupt
      }
    }

    saveToStorage() {
      try {
        const data = {
          settings: this.state.settings,
          games: this.state.games
        };
        localStorage.setItem(Config.STORAGE_KEY, JSON.stringify(data));
      } catch (_e) {
        // Ignore storage quota errors
      }
    }

    _ensureValidObjective() {
      const game = this.getActiveGame();
      if (!game) return;
      const current = game.objectives[this.state.activeObjectiveKey];
      if (!current || !current.enabled) {
        this.state.activeObjectiveKey = getFirstEnabledObjective(game);
      }
    }

    _pushUndoSnapshot() {
      this.state.undoStack.push({
        hasStarted: this.state.hasStarted,
        awaitingNextGame: this.state.awaitingNextGame,
        finished: this.state.finished,
        activeGameIndex: this.state.activeGameIndex,
        activeObjectiveKey: this.state.activeObjectiveKey,
        drawnNumbers: this.state.drawnNumbers.slice()
      });
      if (this.state.undoStack.length > 250) {
        this.state.undoStack.shift();
      }
    }

    getActiveGame() {
      return this.state.games[this.state.activeGameIndex] || this.state.games[0] || null;
    }

    getBallDisplay() {
      const drawn = this.state.drawnNumbers;
      const len = drawn.length;
      return {
        main: len >= 1 ? drawn[len - 1] : null,
        rack: [
          len >= 2 ? drawn[len - 2] : null,
          len >= 3 ? drawn[len - 3] : null,
          len >= 4 ? drawn[len - 4] : null
        ],
        ejected: len >= 5 ? drawn[len - 5] : null
      };
    }

    setSetting(key, value) {
      this.state.settings[key] = Boolean(value);
      this.saveToStorage();
    }

    openSettings() {
      this.state.screen = 'settings';
    }

    startOrResume() {
      if (!this.state.hasStarted || this.state.finished) {
        this.startAtGame(0, false);
        return;
      }
      this._ensureValidObjective();
      this.state.screen = 'gameplay';
    }

    startAtGame(index, clearUndo) {
      const safeIndex = Math.max(0, Math.min(index, this.state.games.length - 1));
      const game = this.state.games[safeIndex];
      this.state.hasStarted = true;
      this.state.awaitingNextGame = false;
      this.state.finished = false;
      this.state.activeGameIndex = safeIndex;
      this.state.activeObjectiveKey = getFirstEnabledObjective(game);
      this.state.drawnNumbers = [];
      if (clearUndo) {
        this.state.undoStack = [];
      }
      this.state.screen = 'gameplay';
    }

    drawNextNumber(forcedNumber) {
      if (this.state.finished || this.state.awaitingNextGame || this.state.drawnNumbers.length >= 90) {
        return null;
      }
      const drawnSet = new Set(this.state.drawnNumbers);

      if (forcedNumber !== undefined && forcedNumber !== null) {
        const num = Number(forcedNumber);
        if (!Number.isInteger(num) || num < 1 || num > 90 || drawnSet.has(num)) {
          return null;
        }
        this._pushUndoSnapshot();
        this.state.drawnNumbers.push(num);
        return num;
      }

      const remaining = [];
      for (let n = 1; n <= 90; n++) {
        if (!drawnSet.has(n)) remaining.push(n);
      }
      if (remaining.length === 0) return null;

      this._pushUndoSnapshot();
      const picked = remaining[Math.floor(Math.random() * remaining.length)];
      this.state.drawnNumbers.push(picked);
      return picked;
    }

    claimCurrentObjective() {
      if (this.state.finished || this.state.awaitingNextGame) return { type: 'noop' };
      const game = this.getActiveGame();
      if (!game) return { type: 'noop' };

      this._pushUndoSnapshot();
      const nextObj = getNextEnabledObjective(game, this.state.activeObjectiveKey);

      if (nextObj) {
        this.state.activeObjectiveKey = nextObj;
        return { type: 'objective', nextObjectiveKey: nextObj };
      }

      // Full house (or final enabled objective) claimed
      const nextGameIndex = this.state.activeGameIndex + 1;
      if (nextGameIndex < this.state.games.length) {
        this.state.awaitingNextGame = true;
        return { type: 'awaiting_next_game' };
      }

      this.state.finished = true;
      return { type: 'finished' };
    }

    advanceToNextGame() {
      if (!this.state.awaitingNextGame) return { type: 'noop' };
      this._pushUndoSnapshot();

      const nextGameIndex = this.state.activeGameIndex + 1;
      if (nextGameIndex < this.state.games.length) {
        const nextGame = this.state.games[nextGameIndex];
        this.state.activeGameIndex = nextGameIndex;
        this.state.activeObjectiveKey = getFirstEnabledObjective(nextGame);
        this.state.drawnNumbers = [];
        this.state.awaitingNextGame = false;
        return { type: 'next_game', nextGameIndex: nextGameIndex };
      }

      this.state.awaitingNextGame = false;
      this.state.finished = true;
      return { type: 'finished' };
    }

    canUndo() {
      return this.state.undoStack.length > 0;
    }

    undo() {
      if (this.state.undoStack.length === 0) return false;
      const snap = this.state.undoStack.pop();
      this.state.hasStarted = snap.hasStarted;
      this.state.awaitingNextGame = Boolean(snap.awaitingNextGame);
      this.state.finished = snap.finished;
      this.state.activeGameIndex = Math.max(0, Math.min(snap.activeGameIndex, this.state.games.length - 1));
      this.state.activeObjectiveKey = snap.activeObjectiveKey;
      this.state.drawnNumbers = snap.drawnNumbers;
      this._ensureValidObjective();
      return true;
    }

    updateGameField(index, updater) {
      const game = this.state.games[index];
      if (!game) return;
      updater(game);
      if (index === this.state.activeGameIndex) {
        this._ensureValidObjective();
      }
      this.saveToStorage();
    }

    addGame() {
      const last = this.state.games[this.state.games.length - 1];
      const nextColour = last ? Config.COLOUR_NAMES[(Config.COLOUR_NAMES.indexOf(last.colour) + 1) % Config.COLOUR_NAMES.length] : 'Yellow';
      const newGame = Config.makeGame(
        'Main book',
        nextColour,
        { enabled: true, prize: 20 },
        { enabled: false, prize: 30 },
        { enabled: true, prize: 40 }
      );
      this.state.games.push(newGame);
      this.saveToStorage();
    }

    deleteGame(index) {
      if (this.state.games.length <= 1) return false;
      const activeId = this.getActiveGame() ? this.getActiveGame().id : null;
      this.state.games.splice(index, 1);

      if (activeId) {
        const newIdx = this.state.games.findIndex((g) => g.id === activeId);
        if (newIdx !== -1) {
          this.state.activeGameIndex = newIdx;
        } else {
          this.state.activeGameIndex = Math.min(this.state.activeGameIndex, this.state.games.length - 1);
          this.state.drawnNumbers = [];
          this._ensureValidObjective();
        }
      }
      this.saveToStorage();
      return true;
    }

    reorderGame(fromIndex, toIndex) {
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
      if (fromIndex >= this.state.games.length || toIndex >= this.state.games.length) return;

      const activeId = this.getActiveGame() ? this.getActiveGame().id : null;
      const [moved] = this.state.games.splice(fromIndex, 1);
      this.state.games.splice(toIndex, 0, moved);

      if (activeId) {
        const newIdx = this.state.games.findIndex((g) => g.id === activeId);
        if (newIdx !== -1) {
          this.state.activeGameIndex = newIdx;
        }
      }
      this.saveToStorage();
    }

    exportPayload() {
      return clone({
        settings: this.state.settings,
        games: this.state.games
      });
    }

    importPayload(rawObject) {
      const validation = Config.validateImportedPayload(rawObject);
      if (!validation.ok) return validation;

      this.state.settings = validation.payload.settings;
      this.state.games = validation.payload.games;
      this.state.hasStarted = false;
      this.state.awaitingNextGame = false;
      this.state.finished = false;
      this.state.activeGameIndex = 0;
      this.state.activeObjectiveKey = getFirstEnabledObjective(this.state.games[0]);
      this.state.drawnNumbers = [];
      this.state.undoStack = [];
      this.saveToStorage();
      return { ok: true };
    }

    restoreDefaults() {
      this.state.settings = {
        animations: true,
        audio: true
      };
      this.state.games = Config.createDefaultGames();
      this.state.hasStarted = false;
      this.state.awaitingNextGame = false;
      this.state.finished = false;
      this.state.activeGameIndex = 0;
      this.state.activeObjectiveKey = getFirstEnabledObjective(this.state.games[0]);
      this.state.drawnNumbers = [];
      this.state.undoStack = [];
      this.saveToStorage();
    }
  }

  app.BingoStore = BingoStore;
  app.getFirstEnabledObjective = getFirstEnabledObjective;
})(window.BingoApp);
