'use strict';

window.BingoApp = window.BingoApp || {};

(function (app) {
  const Config = app.Config;

  const SVG_ICONS = {
    star: '<svg class="pill-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.09 6.26 6.91 1-5 4.87 1.18 6.88L12 17.56l-6.18 3.25L7 13.93 2 9.06l6.91-1L12 1.8z"/></svg>',
    drag: '<img class="icon-btn__img" src="img/move.svg" alt="" aria-hidden="true" draggable="false">',
    resetPlay: '<img class="icon-btn__img" src="img/replay.svg" alt="" aria-hidden="true" draggable="false">',
    trash: '<img class="icon-btn__img" src="img/trash.svg" alt="" aria-hidden="true" draggable="false">'
  };

  class BingoUI {
    constructor(store, audio, confetti) {
      this.store = store;
      this.audio = audio;
      this.confetti = confetti;
      this.callouts = new app.CalloutController(
        document.getElementById('callout-overlay'),
        () => this.audio.playCalloutExit()
      );

      this.isTestMode = Boolean(window.BINGO_TEST_MODE);
      this.lastDrawTime = 0;
      this.pendingAdvanceTimer = null;
      this.pendingCalloutTimer = null;
      this.isTransitioning = false;
      this.dragFromIndex = null;
      this.boardCells = new Map();

      this._cacheElements();
      this._buildBoardGrid();
      this._buildFlyerBgStarburst();
      this._bindEvents();
      this._syncEnvironmentFlags();
      this.renderAll();
    }

    _cacheElements() {
      this.el = {
        gameplayScreen: document.getElementById('gameplay-screen'),
        flyerBgStarburst: document.getElementById('flyer-bg-starburst'),
        settingsScreen: document.getElementById('settings-screen'),
        endOverlay: document.getElementById('end-overlay'),

        pillGameNum: document.getElementById('pill-game-num'),
        pillTypeWrap: document.getElementById('pill-type-wrap'),
        pillGameType: document.getElementById('pill-game-type'),
        pillGameColour: document.getElementById('pill-game-colour'),
        pillObjective: document.getElementById('pill-objective'),
        pillPrize: document.getElementById('pill-prize'),

        mainBall: document.getElementById('main-ball'),
        mainBallNum: document.getElementById('main-ball-num'),
        rackBalls: [
          document.getElementById('rack-ball-0'),
          document.getElementById('rack-ball-1'),
          document.getElementById('rack-ball-2')
        ],
        rackEjectAnchor: document.getElementById('rack-eject-anchor'),
        bingoBoard: document.getElementById('bingo-board'),

        btnDraw: document.getElementById('btn-draw'),
        btnClaim: document.getElementById('btn-claim'),
        btnOpenSettings: document.getElementById('btn-open-settings'),
        btnEndUndo: document.getElementById('btn-end-undo'),
        btnEndSettings: document.getElementById('btn-end-settings'),

        btnPrimaryPlay: document.getElementById('btn-primary-play'),
        btnUndo: document.getElementById('btn-undo'),
        toggleAnimations: document.getElementById('toggle-animations'),
        toggleAudio: document.getElementById('toggle-audio'),
        settingsFeedback: document.getElementById('settings-feedback'),
        scheduleTbody: document.getElementById('schedule-tbody'),
        btnAddGame: document.getElementById('btn-add-game'),
        btnImportJson: document.getElementById('btn-import-json'),
        btnExportJson: document.getElementById('btn-export-json'),
        btnRestoreDefaults: document.getElementById('btn-restore-defaults'),
        inputImportJson: document.getElementById('input-import-json')
      };
    }

    _buildBoardGrid() {
      const fragment = document.createDocumentFragment();
      // 11 rows x 9 columns exact UK 90-ball layout:
      // Row 0: [blank], 10, 20, 30, 40, 50, 60, 70, 80
      // Rows 1..9: 1..9 in col 0, 11..19 in col 1, ..., 81..89 in col 8
      // Row 10: 8 blanks, then 90 in col 8
      for (let r = 0; r < 11; r++) {
        for (let c = 0; c < 9; c++) {
          let num = null;
          if (r === 0) {
            if (c > 0) num = c * 10;
          } else if (r >= 1 && r <= 9) {
            num = c * 10 + r;
          } else if (r === 10 && c === 8) {
            num = 90;
          }

          const cell = document.createElement('div');
          cell.className = num === null ? 'board-cell board-cell--blank' : 'board-cell';
          if (num !== null) {
            cell.dataset.num = String(num);
            if (this.isTestMode) {
              cell.classList.add('is-test-clickable');
              if (this.callouts.hasCallout(num)) {
                cell.classList.add('has-callout');
              }
              cell.addEventListener('click', () => {
                if (this.store.state.drawnNumbers.includes(num)) {
                  if (this.callouts.hasCallout(num)) {
                    this._triggerCallout(num);
                  }
                } else {
                  this.handleDraw(num);
                }
              });
            } else if (this.callouts.hasCallout(num)) {
              cell.classList.add('has-callout');
              cell.addEventListener('click', () => this._triggerCallout(num));
            }
            const marker = document.createElement('span');
            marker.className = 'board-cell__marker';
            marker.textContent = String(num);
            cell.appendChild(marker);
            this.boardCells.set(num, cell);
          }
          fragment.appendChild(cell);
        }
      }
      this.el.bingoBoard.appendChild(fragment);
    }

    _buildFlyerBgStarburst() {
      const container = this.el.flyerBgStarburst;
      if (!container) return;
      container.innerHTML = '';

      const count = 18;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.08);
        const distVw = 42 + (i % 3) * 10;
        const distVh = 42 + ((i + 1) % 3) * 10;
        const tx = (Math.cos(angle) * distVw).toFixed(2) + 'vw';
        const ty = (Math.sin(angle) * distVh).toFixed(2) + 'dvh';
        const rot = ((i % 2 === 0 ? 1 : -1) * (25 + (i % 4) * 12)) + 'deg';
        const size = (44 + (i % 4) * 16) + 'px';
        const dur = (4.4 + (i % 5) * 0.55).toFixed(2) + 's';
        const delay = (-((i / count) * 5.2)).toFixed(2) + 's';

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', 'flyer-bg-star');
        svg.style.setProperty('--tx', tx);
        svg.style.setProperty('--ty', ty);
        svg.style.setProperty('--rot', rot);
        svg.style.setProperty('--size', size);
        svg.style.setProperty('--dur', dur);
        svg.style.setProperty('--delay', delay);

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M12 1.8l3.09 6.26 6.91 1-5 4.87 1.18 6.88L12 17.56l-6.18 3.25L7 13.93 2 9.06l6.91-1L12 1.8z');
        svg.appendChild(path);
        fragment.appendChild(svg);
      }
      container.appendChild(fragment);
    }

    _bindEvents() {
      this.el.mainBall.addEventListener('click', () => {
        const balls = this.store.getBallDisplay();
        if (balls.main !== null) {
          this._triggerCallout(balls.main);
        }
      });

      this.el.btnDraw.addEventListener('click', () => this.handleDraw());
      this.el.btnClaim.addEventListener('click', () => this.handleClaim());
      this.el.btnOpenSettings.addEventListener('click', () => this.handleOpenSettings());

      this.el.btnEndUndo.addEventListener('click', () => this.handleUndo());
      this.el.btnEndSettings.addEventListener('click', () => this.handleOpenSettings());

      this.el.btnPrimaryPlay.addEventListener('click', () => this.handleStartOrResume());
      this.el.btnUndo.addEventListener('click', () => this.handleUndo());

      this.el.toggleAnimations.addEventListener('change', (e) => {
        this.store.setSetting('animations', e.target.checked);
        this._syncEnvironmentFlags();
        this.audio.playUiClick();
      });

      this.el.toggleAudio.addEventListener('change', (e) => {
        this.store.setSetting('audio', e.target.checked);
        this._syncEnvironmentFlags();
        this.audio.playUiClick();
      });

      this.el.btnAddGame.addEventListener('click', () => {
        this.audio.playUiClick();
        this.store.addGame();
        this.renderSettings();
      });

      this.el.btnExportJson.addEventListener('click', () => this.handleExportJson());
      this.el.btnImportJson.addEventListener('click', () => {
        this.el.inputImportJson.value = '';
        this.el.inputImportJson.click();
      });
      this.el.inputImportJson.addEventListener('change', (e) => this.handleImportJson(e));
      this.el.btnRestoreDefaults.addEventListener('click', () => this.handleRestoreDefaults());

      document.addEventListener('keydown', (e) => this._handleKeyDown(e));
    }

    _handleKeyDown(e) {
      const target = e.target;
      const tag = target && target.tagName ? target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        return;
      }

      const st = this.store.state;

      if (e.key === 'Escape') {
        if (st.screen === 'settings' && st.hasStarted) {
          e.preventDefault();
          this.handleStartOrResume();
        }
        return;
      }

      if (st.screen !== 'gameplay') {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat || st.awaitingNextGame || st.finished) return;
        const now = performance.now();
        if (now - this.lastDrawTime < 350) return;
        this.handleDraw();
        return;
      }

      if (e.key === 'u' || e.key === 'U' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.handleUndo();
      }
    }

    _syncEnvironmentFlags() {
      const { animations, audio } = this.store.state.settings;
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const effectiveAnim = animations && !reduced;

      document.documentElement.dataset.animations = animations ? 'on' : 'off';
      this.audio.setEnabled(audio);
      this.confetti.setEnabled(effectiveAnim);

      if (!effectiveAnim) {
        this._cancelPendingCallout();
        this.callouts.clear();
        this.audio.stopCallout();
      }

      if ((this.store.state.finished || this.store.state.awaitingNextGame) && effectiveAnim && this.store.state.screen === 'gameplay') {
        this.confetti.startContinuous();
      }
    }

    _cancelPendingCallout() {
      if (this.pendingCalloutTimer !== null) {
        clearTimeout(this.pendingCalloutTimer);
        this.pendingCalloutTimer = null;
      }
    }

    _cancelPendingTransition() {
      if (this.pendingAdvanceTimer !== null) {
        clearTimeout(this.pendingAdvanceTimer);
        this.pendingAdvanceTimer = null;
      }
      this.isTransitioning = false;
    }

    _animationsEnabled() {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return this.store.state.settings.animations && !reduced;
    }

    handleDraw(forcedNumber) {
      if (this.isTransitioning || this.store.state.finished || this.store.state.awaitingNextGame) return;
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();

      const prevBalls = this.store.getBallDisplay();
      const picked = this.store.drawNextNumber(forcedNumber);
      if (picked === null) return;

      this.lastDrawTime = performance.now();
      this.audio.playDraw();
      this.renderGameplay();

      if (this._animationsEnabled()) {
        this._animateDraw(picked, prevBalls);
      }
    }

    _animateDraw(picked, prevBalls) {
      this._triggerAnim(this.el.mainBall, 'anim-ball-pop');

      if (prevBalls.main !== null) {
        this._triggerAnim(this.el.rackBalls[0], 'anim-rack-from-main');
      }
      if (prevBalls.rack[0] !== null) {
        this._triggerAnim(this.el.rackBalls[1], 'anim-rack-shift');
      }
      if (prevBalls.rack[1] !== null) {
        this._triggerAnim(this.el.rackBalls[2], 'anim-rack-shift');
      }
      if (prevBalls.rack[2] !== null) {
        this._spawnEjectBall(prevBalls.rack[2]);
      }

      const cell = this.boardCells.get(picked);
      if (cell) {
        const marker = cell.querySelector('.board-cell__marker');
        if (marker) this._triggerAnim(marker, 'anim-cell-mark');
      }

      if (this.callouts.hasCallout(picked)) {
        this.pendingCalloutTimer = setTimeout(() => {
          this.pendingCalloutTimer = null;
          this._triggerCallout(picked);
        }, 200);
      }
    }

    _triggerCallout(num) {
      if (!this._animationsEnabled() || !this.callouts.hasCallout(num)) return;
      this.callouts.show(num);
      this.audio.playCalloutSfx(num);
    }

    _triggerAnim(node, className) {
      if (!node) return;
      node.classList.remove(className);
      void node.offsetWidth;
      node.classList.add(className);
    }

    _spawnEjectBall(num) {
      const anchor = this.el.rackEjectAnchor;
      const refBall = this.el.rackBalls[2];
      if (!anchor || !refBall) return;

      const clone = refBall.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.remove('is-empty', 'anim-rack-shift');
      clone.classList.add('rack-eject-clone', 'anim-rack-eject');
      const numEl = clone.querySelector('.bingo-ball__num');
      if (numEl) numEl.textContent = String(num);

      anchor.appendChild(clone);
      setTimeout(() => {
        if (clone.parentNode) clone.parentNode.removeChild(clone);
      }, 420);
    }

    handleClaim() {
      if (this.isTransitioning || this.store.state.finished) return;
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();

      if (this.store.state.awaitingNextGame) {
        this.handleNextGame();
        return;
      }

      const result = this.store.claimCurrentObjective();
      if (result.type === 'noop') return;

      if (result.type === 'objective') {
        this.audio.playClaim();
        this.confetti.burst(95);
        this.renderGameplay();
        return;
      }

      if (result.type === 'awaiting_next_game') {
        this.audio.playFullHouse();
        this.confetti.startContinuous();
        this.renderGameplay();
        return;
      }

      if (result.type === 'finished') {
        this.audio.playFullHouse();
        this.confetti.startContinuous();
        this.renderGameplay();
      }
    }

    handleNextGame() {
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();
      this.confetti.stop();
      this.audio.playUiClick();
      const result = this.store.advanceToNextGame();
      if (result.type === 'finished') {
        this.confetti.startContinuous();
      }
      this.renderGameplay();
    }

    handleUndo() {
      this._cancelPendingTransition();
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();
      const wasCelebrating = this.store.state.finished || this.store.state.awaitingNextGame;
      if (!this.store.undo()) return;

      const isCelebrating = this.store.state.finished || this.store.state.awaitingNextGame;
      if (wasCelebrating && !isCelebrating) {
        this.confetti.stop();
      } else if (!wasCelebrating && isCelebrating && this._animationsEnabled() && this.store.state.screen === 'gameplay') {
        this.confetti.startContinuous();
      }
      this.audio.playUndo();
      this.renderAll();
    }

    handleOpenSettings() {
      this._cancelPendingTransition();
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();
      this.confetti.stop();
      this.audio.playUiClick();
      this.store.openSettings();
      this.renderAll();
    }

    handleStartOrResume() {
      this.audio.playUiClick();
      this._hideFeedback();
      this.store.startOrResume();
      this.renderAll();
      if ((this.store.state.finished || this.store.state.awaitingNextGame) && this._animationsEnabled()) {
        this.confetti.startContinuous();
      }
    }

    handleResetAndPlay(index) {
      this._cancelPendingTransition();
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();
      this.confetti.stop();
      this.audio.playUiClick();
      this._hideFeedback();
      this.store.startAtGame(index, true);
      this.renderAll();
    }

    handleExportJson() {
      this.audio.playUiClick();
      const payload = this.store.exportPayload();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const now = new Date();
      const yyyy = String(now.getFullYear());
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Bingo_' + yyyy + mm + dd + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this._showFeedback('Schedule and settings exported.', 'success');
    }

    handleImportJson(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const res = this.store.importPayload(parsed);
          if (!res.ok) {
            this._showFeedback(res.error, 'error');
            return;
          }
          this._syncEnvironmentFlags();
          this.renderAll();
          this._showFeedback('Schedule imported successfully.', 'success');
        } catch (_err) {
          this._showFeedback('Could not parse JSON file. Please check syntax.', 'error');
        }
      };
      reader.onerror = () => {
        this._showFeedback('Failed to read the selected file.', 'error');
      };
      reader.readAsText(file);
    }

    handleRestoreDefaults() {
      const confirmed = window.confirm(
        'Restore default game schedule and settings? Any custom schedule changes and current game progress will be reset.'
      );
      if (!confirmed) return;

      this._cancelPendingTransition();
      this._cancelPendingCallout();
      this.callouts.clear();
      this.audio.stopCallout();
      this.confetti.stop();
      this.store.restoreDefaults();
      this._syncEnvironmentFlags();
      this.renderAll();
      this._showFeedback('Default schedule and settings restored.', 'success');
    }

    _showFeedback(message, kind) {
      const box = this.el.settingsFeedback;
      box.textContent = message;
      box.className = 'settings-feedback settings-feedback--' + kind;
      box.hidden = false;
    }

    _hideFeedback() {
      this.el.settingsFeedback.hidden = true;
    }

    renderAll() {
      this.renderGameplay();
      this.renderSettings();

      const isSettings = this.store.state.screen === 'settings';
      this.el.settingsScreen.hidden = !isSettings;
    }

    renderGameplay() {
      const game = this.store.getActiveGame();
      if (!game) return;

      const theme = Config.THEMES[game.colour] || Config.THEMES.Yellow;
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--theme', theme.hex);
      rootStyle.setProperty('--theme-ink', theme.ink);
      rootStyle.setProperty('--theme-marked-num', theme.markedNum);
      rootStyle.setProperty('--theme-pill-accent', theme.pillAccent || theme.hex);

      // Header pills (100% data-bound)
      const objKey = this.store.state.activeObjectiveKey;
      const objData = game.objectives[objKey] || { prize: 0 };
      this.el.pillGameNum.textContent = 'GAME ' + (this.store.state.activeGameIndex + 1);
      const isFlyer = game.type === 'Flyer';
      this.el.gameplayScreen.classList.toggle('is-flyer', isFlyer);
      this.el.pillTypeWrap.classList.toggle('is-flyer', isFlyer);
      this.el.pillGameType.classList.toggle('is-flyer', isFlyer);
      if (isFlyer) {
        this.el.pillGameType.innerHTML = SVG_ICONS.star + '<span>' + game.type.toUpperCase() + '</span>' + SVG_ICONS.star;
      } else {
        this.el.pillGameType.textContent = game.type.toUpperCase();
      }
      this.el.pillGameColour.textContent = game.colour.toUpperCase();
      this.el.pillObjective.innerHTML = 'PLAYING FOR <span class="pill-accent">' + (Config.OBJECTIVE_LABELS[objKey] || 'FULL HOUSE') + '</span>';
      this.el.pillPrize.innerHTML = 'PRIZE: <span class="pill-accent">£' + objData.prize + '</span>';

      // Balls
      const balls = this.store.getBallDisplay();
      this._renderBall(this.el.mainBall, this.el.mainBallNum, balls.main);
      for (let i = 0; i < 3; i++) {
        const rackEl = this.el.rackBalls[i];
        const numEl = rackEl.querySelector('.bingo-ball__num');
        this._renderBall(rackEl, numEl, balls.rack[i]);
      }

      // 9x11 Grid
      const drawnSet = new Set(this.store.state.drawnNumbers);
      this.boardCells.forEach((cell, num) => {
        cell.classList.toggle('is-marked', drawnSet.has(num));
      });

      // Controls & End Overlay
      const allDrawn = this.store.state.drawnNumbers.length >= 90;
      const awaitingNext = this.store.state.awaitingNextGame;
      this.el.btnDraw.disabled = allDrawn || this.store.state.finished || awaitingNext;
      this.el.btnClaim.disabled = this.store.state.finished;
      this.el.btnClaim.textContent = awaitingNext ? 'NEXT GAME' : 'CLAIM';
      this.el.btnClaim.classList.toggle('btn--next-game', awaitingNext);

      this.el.endOverlay.hidden = !this.store.state.finished;
      this.el.btnEndUndo.disabled = !this.store.canUndo();
    }

    _renderBall(ballEl, numEl, value) {
      if (value === null || value === undefined) {
        ballEl.classList.add('is-empty');
        numEl.textContent = '';
      } else {
        ballEl.classList.remove('is-empty');
        numEl.textContent = String(value);
      }
    }

    renderSettings() {
      const st = this.store.state;

      this.el.btnPrimaryPlay.textContent = (st.hasStarted && !st.finished) ? 'Resume Game' : 'Start Game 1';
      this.el.btnUndo.disabled = !this.store.canUndo();
      this.el.toggleAnimations.checked = st.settings.animations;
      this.el.toggleAudio.checked = st.settings.audio;

      const tbody = this.el.scheduleTbody;
      tbody.innerHTML = '';

      st.games.forEach((game, idx) => {
        const tr = document.createElement('tr');
        tr.className = 'schedule-row' + (st.hasStarted && idx === st.activeGameIndex ? ' is-active-game' : '');
        tr.dataset.index = String(idx);

        // Game #
        const tdNum = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'game-num-badge';
        badge.textContent = String(idx + 1);
        tdNum.appendChild(badge);
        tr.appendChild(tdNum);

        // Type
        const tdType = document.createElement('td');
        const selType = document.createElement('select');
        selType.className = 'field-select';
        selType.setAttribute('aria-label', 'Game ' + (idx + 1) + ' type');
        Config.GAME_TYPES.forEach((t) => {
          const opt = document.createElement('option');
          opt.value = t;
          opt.textContent = t;
          opt.selected = game.type === t;
          selType.appendChild(opt);
        });
        selType.addEventListener('change', (e) => {
          this.store.updateGameField(idx, (g) => { g.type = e.target.value; });
          this.renderGameplay();
        });
        tdType.appendChild(selType);
        tr.appendChild(tdType);

        // Colour
        const tdColour = document.createElement('td');
        const colourWrap = document.createElement('div');
        colourWrap.className = 'colour-cell';
        const swatch = document.createElement('span');
        swatch.className = 'colour-swatch';
        swatch.style.backgroundColor = Config.THEMES[game.colour].hex;
        const selColour = document.createElement('select');
        selColour.className = 'field-select';
        selColour.setAttribute('aria-label', 'Game ' + (idx + 1) + ' colour');
        Config.COLOUR_NAMES.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          opt.selected = game.colour === c;
          selColour.appendChild(opt);
        });
        selColour.addEventListener('change', (e) => {
          this.store.updateGameField(idx, (g) => { g.colour = e.target.value; });
          swatch.style.backgroundColor = Config.THEMES[e.target.value].hex;
          this.renderGameplay();
        });
        colourWrap.appendChild(swatch);
        colourWrap.appendChild(selColour);
        tdColour.appendChild(colourWrap);
        tr.appendChild(tdColour);

        // Objectives: 1 line, 2 lines, Full house
        const enabledTotal = Config.OBJECTIVE_KEYS.filter((k) => game.objectives[k].enabled).length;
        Config.OBJECTIVE_KEYS.forEach((key) => {
          const obj = game.objectives[key];
          const tdObj = document.createElement('td');
          const wrap = document.createElement('div');
          wrap.className = 'obj-cell';

          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'obj-check';
          cb.checked = obj.enabled;
          cb.disabled = obj.enabled && enabledTotal <= 1;
          if (cb.disabled) {
            cb.title = 'At least one prize must remain enabled per game';
          }
          cb.setAttribute('aria-label', 'Game ' + (idx + 1) + ' ' + Config.OBJECTIVE_LABELS[key] + ' enabled');

          const prizeWrap = document.createElement('span');
          prizeWrap.className = 'prize-wrap' + (obj.enabled ? '' : ' is-disabled');
          const pound = document.createElement('span');
          pound.className = 'prize-currency';
          pound.textContent = '£';
          const numInput = document.createElement('input');
          numInput.type = 'number';
          numInput.min = '0';
          numInput.step = '1';
          numInput.className = 'prize-input';
          numInput.value = String(obj.prize);
          numInput.disabled = !obj.enabled;
          numInput.setAttribute('aria-label', 'Game ' + (idx + 1) + ' ' + Config.OBJECTIVE_LABELS[key] + ' prize');

          cb.addEventListener('change', (e) => {
            this.store.updateGameField(idx, (g) => {
              g.objectives[key].enabled = e.target.checked;
            });
            this.renderSettings();
            this.renderGameplay();
          });

          numInput.addEventListener('change', (e) => {
            const parsed = parseFloat(e.target.value);
            const clean = Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) / 100 : 0;
            e.target.value = String(clean);
            this.store.updateGameField(idx, (g) => {
              g.objectives[key].prize = clean;
            });
            this.renderGameplay();
          });

          prizeWrap.appendChild(pound);
          prizeWrap.appendChild(numInput);
          wrap.appendChild(cb);
          wrap.appendChild(prizeWrap);
          tdObj.appendChild(wrap);
          tr.appendChild(tdObj);
        });

        // Actions: Move (drag handle), Reset & Play, Delete
        const tdActions = document.createElement('td');
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'row-actions';

        const btnMove = document.createElement('button');
        btnMove.type = 'button';
        btnMove.className = 'icon-btn icon-btn--drag';
        btnMove.title = 'Drag to reorder game';
        btnMove.setAttribute('aria-label', 'Move game ' + (idx + 1));
        btnMove.innerHTML = SVG_ICONS.drag;
        btnMove.addEventListener('mousedown', () => { tr.draggable = true; });
        btnMove.addEventListener('mouseup', () => { tr.draggable = false; });

        const btnPlay = document.createElement('button');
        btnPlay.type = 'button';
        btnPlay.className = 'icon-btn icon-btn--play';
        btnPlay.title = 'Reset board and start at Game ' + (idx + 1);
        btnPlay.setAttribute('aria-label', 'Reset and play game ' + (idx + 1));
        btnPlay.innerHTML = SVG_ICONS.resetPlay;
        btnPlay.addEventListener('click', () => this.handleResetAndPlay(idx));

        const btnDelete = document.createElement('button');
        btnDelete.type = 'button';
        btnDelete.className = 'icon-btn icon-btn--delete';
        btnDelete.title = st.games.length <= 1 ? 'Cannot delete the last remaining game' : 'Delete game ' + (idx + 1);
        btnDelete.setAttribute('aria-label', 'Delete game ' + (idx + 1));
        btnDelete.disabled = st.games.length <= 1;
        btnDelete.innerHTML = SVG_ICONS.trash;
        btnDelete.addEventListener('click', () => {
          this.audio.playUiClick();
          if (this.store.deleteGame(idx)) {
            this.renderAll();
          }
        });

        // Drag-and-drop row reordering
        tr.addEventListener('dragstart', (e) => {
          this.dragFromIndex = idx;
          tr.classList.add('is-dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(idx));
          }
        });

        tr.addEventListener('dragover', (e) => {
          if (this.dragFromIndex === null) return;
          e.preventDefault();
          tr.classList.add('is-drag-over');
        });

        tr.addEventListener('dragleave', () => {
          tr.classList.remove('is-drag-over');
        });

        tr.addEventListener('drop', (e) => {
          e.preventDefault();
          tr.classList.remove('is-drag-over');
          if (this.dragFromIndex === null) return;
          const from = this.dragFromIndex;
          this.dragFromIndex = null;
          if (from !== idx) {
            this.store.reorderGame(from, idx);
            this.renderAll();
          }
        });

        tr.addEventListener('dragend', () => {
          tr.draggable = false;
          tr.classList.remove('is-dragging');
          this.dragFromIndex = null;
          tbody.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
        });

        actionsWrap.appendChild(btnMove);
        actionsWrap.appendChild(btnPlay);
        actionsWrap.appendChild(btnDelete);
        tdActions.appendChild(actionsWrap);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
      });
    }
  }

  app.BingoUI = BingoUI;
})(window.BingoApp);
