const scanStage = document.getElementById('scanStage');
const progressBar = document.querySelector('.progress-track');
const progressFill = document.getElementById('progressFill');
const loaderPointer = document.getElementById('loaderPointer');
const progressPercent = document.getElementById('progressPercent');
const scanStatus = document.getElementById('scanStatus');
const blackScreen = document.getElementById('blackScreen');
const welcomeScreen = document.getElementById('welcomeScreen');
const journeyResults = document.getElementById('journeyResults');
const startButton = document.getElementById('startButton');
const soundToggle = document.getElementById('soundToggle');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let audioContext;
let soundTimer;
let scanSweepOsc;
let scanSweepGain;
let analysisStarted = false;
let soundEnabled = true;

function playTone(frequency, duration = 0.04, volume = 0.014, type = 'sine') {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.01);
}

function startCyberScanHum() {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running' || scanSweepOsc) return;
  const now = audioContext.currentTime;
  scanSweepOsc = audioContext.createOscillator();
  scanSweepGain = audioContext.createGain();
  scanSweepOsc.type = 'sawtooth';
  scanSweepOsc.frequency.setValueAtTime(110, now);
  scanSweepOsc.frequency.linearRampToValueAtTime(220, now + 5);
  scanSweepGain.gain.setValueAtTime(0.0001, now);
  scanSweepGain.gain.exponentialRampToValueAtTime(0.012, now + 0.3);
  scanSweepOsc.connect(scanSweepGain);
  scanSweepGain.connect(audioContext.destination);
  scanSweepOsc.start(now);
}

function stopCyberScanHum() {
  if (scanSweepOsc && audioContext) {
    try {
      const now = audioContext.currentTime;
      scanSweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      scanSweepOsc.stop(now + 0.18);
    } catch {}
  }
  scanSweepOsc = null;
  scanSweepGain = null;
}

function playCyberPulse(progress) {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  const base = 520 + (progress * 4.5);
  playTone(base, 0.045, 0.012, 'triangle');
  window.setTimeout(() => playTone(base * 1.25, 0.03, 0.008, 'sine'), 45);
}

function playWelcomeSound() {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, 0.18, 0.022, 'sine'), index * 130);
  });
}

async function enableSound(playIntro = true) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    soundEnabled = false;
    soundToggle.textContent = 'Audio unavailable';
    soundToggle.disabled = true;
    return false;
  }

  try {
    audioContext = audioContext || new AudioCtx();
    await audioContext.resume();
    soundEnabled = true;
    soundToggle.textContent = 'Sound: On';
    soundToggle.setAttribute('aria-pressed', 'true');
    if (playIntro) {
      [480, 720, 960].forEach((freq, i) => {
        window.setTimeout(() => playTone(freq, 0.06, 0.016, 'triangle'), i * 80);
      });
    }
    return true;
  } catch {
    soundEnabled = false;
    soundToggle.textContent = 'Enable sound';
    soundToggle.setAttribute('aria-pressed', 'false');
    return false;
  }
}

function showJourney() {
  welcomeScreen.classList.add('is-leaving');
  window.setTimeout(() => {
    welcomeScreen.hidden = true;
    welcomeScreen.classList.remove('is-leaving');
    journeyResults.hidden = false;
    journeyResults.focus({ preventScroll: true });
  }, prefersReducedMotion ? 0 : 1000);
}

function showWelcome() {
  blackScreen.hidden = true;
  welcomeScreen.hidden = false;
  playWelcomeSound();
  window.setTimeout(showJourney, prefersReducedMotion ? 150 : 2000);
}

function closeLoader() {
  scanStage.hidden = true;
  scanStage.classList.remove('is-closing');
  blackScreen.hidden = false;
  window.setTimeout(showWelcome, prefersReducedMotion ? 0 : 280);
}

function finishAnalysis() {
  window.clearInterval(soundTimer);
  stopCyberScanHum();
  playTone(1046.5, 0.16, 0.02, 'triangle');
  scanStatus.textContent = 'LOADING...';
  scanStage.classList.add('is-closing');
  window.setTimeout(closeLoader, prefersReducedMotion ? 0 : 900);
}

function startAnalysis() {
  if (analysisStarted) return;
  analysisStarted = true;
  startButton.hidden = true;
  scanStatus.textContent = 'LOADING...';

  if (soundEnabled) {
    enableSound(true).then((ok) => {
      if (ok) startCyberScanHum();
    });
  }

  const startedAt = performance.now();
  const duration = 5000;
  let currentProgress = 0;

  soundTimer = window.setInterval(() => {
    playCyberPulse(currentProgress);
  }, 240);

  function updateProgress(now) {
    currentProgress = Math.min(100, Math.max(0, Math.floor(((now - startedAt) / duration) * 100)));
    progressFill.style.width = `${currentProgress}%`;
    loaderPointer.style.left = `${currentProgress}%`;
    progressPercent.textContent = `${currentProgress}%`;
    progressBar.setAttribute('aria-valuenow', String(currentProgress));

    if (currentProgress < 100) {
      window.requestAnimationFrame(updateProgress);
      return;
    }

    finishAnalysis();
  }

  window.requestAnimationFrame(updateProgress);
}

soundToggle.addEventListener('click', async () => {
  if (soundEnabled) {
    soundEnabled = false;
    stopCyberScanHum();
    if (audioContext && audioContext.state === 'running') await audioContext.suspend();
    soundToggle.textContent = 'Sound: Off';
    soundToggle.setAttribute('aria-pressed', 'false');
    return;
  }
  const ok = await enableSound(true);
  if (ok && analysisStarted && !scanStage.hidden) startCyberScanHum();
});

// Unlock audio on any first interaction if browser autoplay policy suspended it
document.addEventListener('pointerdown', () => {
  if (soundEnabled && audioContext && audioContext.state === 'suspended') {
    audioContext.resume().then(() => {
      if (analysisStarted && !scanStage.hidden) startCyberScanHum();
    }).catch(() => {});
  }
}, { once: true });

startButton.addEventListener('click', startAnalysis);

if (new URLSearchParams(window.location.search).get('run') === '1') {
  startAnalysis();
} else {
  startButton.hidden = false;
}
