'use strict';

window.BingoApp = window.BingoApp || {};

(function (app) {
  const CALLOUT_AUDIO_FILES = {
    1: 'audio/1.ogg',
    2: 'audio/2.ogg',
    3: 'audio/3.ogg',
    4: 'audio/4.ogg',
    8: 'audio/8.ogg',
    10: 'audio/10.ogg',
    11: 'audio/11.ogg',
    13: 'audio/13.ogg',
    22: 'audio/22.ogg',
    30: 'audio/30.ogg',
    33: 'audio/3.ogg',
    44: 'audio/44.ogg',
    50: 'audio/50.ogg',
    53: 'audio/53.ogg',
    55: 'audio/55.ogg',
    57: 'audio/57.ogg',
    59: 'audio/59.ogg',
    66: 'audio/66.ogg',
    69: 'audio/69.ogg',
    76: 'audio/76.ogg',
    83: 'audio/83.ogg',
    88: 'audio/88.ogg'
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this._noiseBuffer = null;
      this._activeCalloutGain = null;
      this._activeCalloutAudio = null;
      this._audioCache = new Map();
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) {
        this.stopCallout();
      }
    }

    _ensureContext() {
      if (!this.enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    }

    _getNoiseBuffer(ctx) {
      if (this._noiseBuffer && this._noiseBuffer.sampleRate === ctx.sampleRate) {
        return this._noiseBuffer;
      }
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this._noiseBuffer = buffer;
      return buffer;
    }

    _tone(freqStart, freqEnd, duration, type, volume, delay, dest) {
      const ctx = this._ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== null && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume || 0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(dest || ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    _noise(duration, filterType, freqStart, freqEnd, q, volume, delay, dest) {
      const ctx = this._ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + (delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = this._getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.Q.setValueAtTime(q || 1.2, start);
      filter.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== null && freqEnd !== freqStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume || 0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest || ctx.destination);
      src.start(start);
      src.stop(start + duration + 0.03);
    }

    _quack(ctx, dest, baseFreq, delay, dur) {
      const start = ctx.currentTime + delay;
      const d = dur || 0.16;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, start + d);

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(4.5, start);
      filter.frequency.setValueAtTime(1450, start);
      filter.frequency.exponentialRampToValueAtTime(720, start + d);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + d);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + d + 0.02);
    }

    _playOgg(src, isCallout) {
      if (!this.enabled || typeof Audio === 'undefined') return;
      let el = this._audioCache.get(src);
      if (!el) {
        el = new Audio(src);
        el.preload = 'auto';
        this._audioCache.set(src, el);
      }
      if (isCallout) {
        this._activeCalloutAudio = el;
      }
      try {
        el.pause();
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      } catch (_e) {
        // Ignore playback errors in restricted environments
      }
    }

    stopCallout() {
      if (this._activeCalloutAudio) {
        try {
          this._activeCalloutAudio.pause();
          this._activeCalloutAudio.currentTime = 0;
        } catch (_e) {
          // Ignore if not loaded
        }
        this._activeCalloutAudio = null;
      }
      if (!this.ctx || !this._activeCalloutGain) return;
      const g = this._activeCalloutGain;
      const now = this.ctx.currentTime;
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      } catch (_e) {
        // Ignore if already disconnected
      }
      this._activeCalloutGain = null;
    }

    playCalloutSfx(num) {
      if (!this.enabled) return;
      this.stopCallout();

      if (CALLOUT_AUDIO_FILES[num]) {
        this._playOgg(CALLOUT_AUDIO_FILES[num], true);
        return;
      }

      const ctx = this._ensureContext();
      if (!ctx) return;

      const master = ctx.createGain();
      master.gain.setValueAtTime(1.0, ctx.currentTime);
      master.connect(ctx.destination);
      this._activeCalloutGain = master;

      const now = ctx.currentTime;

      switch (num) {
        case 1: // Kelly's Eye: Metallic iron-plate ring + 2 eyelid blink plinks
          this._tone(140, 82, 0.14, 'triangle', 0.22, 0.02, master);
          this._tone(620, 590, 0.36, 'triangle', 0.12, 0.02, master);
          this._tone(1140, 1080, 0.28, 'sine', 0.08, 0.02, master);
          this._tone(1480, 1920, 0.06, 'sine', 0.11, 0.48, master);
          this._tone(1480, 1920, 0.06, 'sine', 0.11, 0.64, master);
          break;

        case 4: // Knock at the Door: 3 resonant woody knocks
          [0.05, 0.27, 0.50].forEach((t) => {
            this._tone(175, 95, 0.09, 'sine', 0.32, t, master);
            this._tone(410, 260, 0.06, 'triangle', 0.14, t, master);
            this._noise(0.045, 'bandpass', 1400, 700, 1.8, 0.26, t, master);
          });
          break;

        case 9: // Doctor's Orders: Double-thump heartbeat + ECG monitor pings
          [0.05, 0.58].forEach((t) => {
            this._tone(72, 44, 0.11, 'sine', 0.34, t, master);
            this._tone(88, 50, 0.12, 'sine', 0.38, t + 0.14, master);
            this._tone(1046.5, 1046.5, 0.09, 'sine', 0.13, t + 0.14, master);
          });
          break;

        case 2: // One Little Duck
          this._quack(ctx, master, 295, 0.03, 0.18);
          this._quack(ctx, master, 280, 0.25, 0.22);
          break;

        case 22: // Two Little Ducks (conversational duet)
          this._quack(ctx, master, 280, 0.02, 0.15);
          this._quack(ctx, master, 330, 0.22, 0.16);
          this._quack(ctx, master, 275, 0.44, 0.14);
          this._quack(ctx, master, 325, 0.63, 0.21);
          break;

        case 11: { // Legs Eleven: Classic 2-part Wolf Whistle
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';

          // Part 1: upward chirp
          osc.frequency.setValueAtTime(680, now + 0.04);
          osc.frequency.exponentialRampToValueAtTime(1680, now + 0.24);
          gain.gain.setValueAtTime(0.0001, now + 0.04);
          gain.gain.linearRampToValueAtTime(0.20, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

          // Part 2: scoop up & slide down
          osc.frequency.setValueAtTime(780, now + 0.34);
          osc.frequency.exponentialRampToValueAtTime(1840, now + 0.56);
          osc.frequency.exponentialRampToValueAtTime(620, now + 0.96);
          gain.gain.setValueAtTime(0.0001, now + 0.34);
          gain.gain.linearRampToValueAtTime(0.22, now + 0.40);
          gain.gain.setValueAtTime(0.20, now + 0.65);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.00);

          osc.connect(gain);
          gain.connect(master);
          osc.start(now + 0.03);
          osc.stop(now + 1.03);

          this._noise(0.22, 'bandpass', 1500, 2200, 3.0, 0.05, 0.05, master);
          this._noise(0.62, 'bandpass', 1800, 900, 3.0, 0.05, 0.35, master);
          break;
        }

        case 13: // Unlucky for Some: Lightning Crack + Rolling Thunder
          this._noise(0.22, 'bandpass', 2600, 420, 0.9, 0.46, 0.02, master);
          this._tone(95, 42, 0.38, 'sawtooth', 0.16, 0.03, master);
          this._noise(1.65, 'lowpass', 180, 58, 0.8, 0.52, 0.12, master);
          this._noise(0.95, 'lowpass', 140, 50, 0.9, 0.36, 0.72, master);
          this._tone(48, 36, 1.15, 'sine', 0.24, 0.14, master);
          break;

        case 59: { // The Brighton Line: Steam Chugs + 3-Pipe Train Whistle
          // 8 accented steam chugs
          for (let i = 0; i < 8; i++) {
            const isAccent = i % 2 === 0;
            this._noise(0.11, 'bandpass', isAccent ? 560 : 410, 260, 1.8, isAccent ? 0.26 : 0.16, 0.03 + i * 0.18, master);
          }
          // 3-pipe steam whistle ("CHOO - CHOOOO!")
          const whistleFilter = ctx.createBiquadFilter();
          whistleFilter.type = 'lowpass';
          whistleFilter.frequency.setValueAtTime(1600, now);
          whistleFilter.connect(master);

          [587.33, 739.99, 880].forEach((freq) => {
            this._tone(freq * 0.97, freq, 0.22, 'triangle', 0.09, 0.08, whistleFilter);
            this._tone(freq * 0.98, freq, 0.75, 'triangle', 0.10, 0.38, whistleFilter);
          });
          break;
        }

        case 7: // Strictly Judges: Ballroom Glitz + TA-DA + Applause
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            this._tone(freq, freq, 0.14, 'triangle', 0.12, 0.03 + idx * 0.06, master);
          });
          [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
            this._tone(freq, freq, 0.65, 'triangle', 0.11, 0.36, master);
          });
          this._noise(1.15, 'bandpass', 1800, 1200, 0.8, 0.18, 0.28, master);
          break;

        case 57: // Heinz Varieties: Bottle Thumps + Wet Squelch Splat
          this._tone(135, 68, 0.11, 'sine', 0.26, 0.03, master);
          this._tone(135, 68, 0.11, 'sine', 0.28, 0.20, master);
          this._tone(420, 90, 0.28, 'sawtooth', 0.16, 0.38, master);
          this._noise(0.32, 'bandpass', 1400, 320, 3.2, 0.36, 0.37, master);
          break;

        case 76: { // Trombones: Brassy Slide Riff
          const brass = ctx.createBiquadFilter();
          brass.type = 'lowpass';
          brass.frequency.setValueAtTime(1150, now);
          brass.connect(master);
          this._tone(174.61, 233.08, 0.22, 'sawtooth', 0.18, 0.03, brass);
          this._tone(233.08, 293.66, 0.22, 'sawtooth', 0.18, 0.27, brass);
          this._tone(293.66, 349.23, 0.45, 'sawtooth', 0.20, 0.52, brass);
          break;
        }

        case 55: // Snakes Alive: Sibilant Hiss + Rattle
          this._noise(0.95, 'bandpass', 4600, 3400, 2.2, 0.24, 0.04, master);
          for (let i = 0; i < 5; i++) {
            this._noise(0.04, 'highpass', 5000, 5000, 1.0, 0.16, 0.12 + i * 0.09, master);
          }
          break;

        case 44: // Droopy Drawers: Wind Gust + Cloth Snaps
          this._noise(1.15, 'bandpass', 320, 860, 2.2, 0.26, 0.03, master);
          this._noise(0.07, 'bandpass', 1200, 600, 1.5, 0.24, 0.28, master);
          this._noise(0.07, 'bandpass', 1400, 700, 1.5, 0.24, 0.58, master);
          break;

        case 83: // Time for Tea: Liquid Pour + Porcelain Clink
          [380, 460, 550, 660, 780].forEach((f, idx) => {
            this._tone(f, f * 1.15, 0.07, 'sine', 0.12, 0.04 + idx * 0.07, master);
          });
          this._tone(2640, 2640, 0.35, 'sine', 0.11, 0.48, master);
          this._tone(3960, 3960, 0.25, 'sine', 0.06, 0.48, master);
          break;

        case 69: // Shocked Emoji: Intake gasp + cartoon jaw-drop sting
          this._noise(0.28, 'bandpass', 550, 1650, 3.2, 0.26, 0.02, master);
          this._tone(340, 920, 0.22, 'triangle', 0.20, 0.08, master);
          this._tone(880, 480, 0.24, 'sine', 0.14, 0.32, master);
          break;

        default:
          break;
      }
    }

    playDraw() {
      if (!this.enabled) return;
      this._playOgg('audio/draw.ogg', false);
    }

    playClaim() {
      if (!this.enabled) return;
      this._playOgg('audio/claim.ogg', false);
    }

    playFullHouse() {
      if (!this.enabled) return;
      this._playOgg('audio/claim.ogg', false);
    }

    playUndo() {
      if (!this.enabled) return;
      this._tone(480, 300, 0.12, 'sine', 0.14, 0);
    }

    playCalloutExit() {
      if (!this.enabled) return;
      this._playOgg('audio/whoosh.ogg', false);
    }

    playUiClick() {
      // Intentionally silent: UI button clicks should not beep
    }
  }

  app.AudioEngine = AudioEngine;
})(window.BingoApp);
