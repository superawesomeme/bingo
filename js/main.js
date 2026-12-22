'use strict';

window.BingoApp = window.BingoApp || {};

document.addEventListener('DOMContentLoaded', function () {
  const app = window.BingoApp;
  const store = new app.BingoStore();
  const audio = new app.AudioEngine();
  const confetti = new app.ConfettiEngine(document.getElementById('confetti-canvas'));
  app.ui = new app.BingoUI(store, audio, confetti);
});
