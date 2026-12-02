const tabs = [...document.querySelectorAll('.terminal-tab')];
const terminalTabs = document.querySelector('.terminal-tabs');
const terminalPanel = document.getElementById('terminalPanel');
const activeTask = document.getElementById('activeTask');
const windowState = document.getElementById('windowState');
const progressBar = document.querySelector('.progress-track');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const scanStatus = document.getElementById('scanStatus');
const blackScreen = document.getElementById('blackScreen');
const welcomeScreen = document.getElementById('welcomeScreen');
const journeyResults = document.getElementById('journeyResults');
const startButton = document.getElementById('startButton');
const soundToggle = document.getElementById('soundToggle');

const tabScripts = [
  [
    '$ start("photo-analysis-demo")',
    '> source = "local-portfolio"',
    '> visual_sequence.run()',
    '> biometric_lookup = false',
    '> result = "simulation"'
  ],
  [
    '$ find("portfolio-content")',
    '> source = "local-page"',
    '> external_lookup = false',
    '> matches = ["skills", "projects"]',
    '> result = "local-only"'
  ],
  [
    '$ load("my-journey")',
    '> story = read("provided-content")',
    '> career = read("portfolio-experience")',
    '> external_data = false',
    '> view = "my-journey"'
  ],
  [
    '$ gather("portfolio-data")',
    '> items = ["skills", "projects", "journey"]',
    '> history = read("local-content")',
    '> report = build("summary")',
    '> status = "complete"'
  ]
];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let audioContext;
let soundTimer;
let analysisStarted = false;
let soundEnabled = true;
let currentTab = 0;
let renderVersion = 0;

function playTone(frequency, duration = 0.025, volume = 0.009) {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.005);
}

function playWelcomeSound() {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  [523, 659, 784, 1047].forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, 0.12, 0.018), index * 145);
  });
}

async function enableSound(playIntro = true) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    soundEnabled = false;
    soundToggle.textContent = 'Audio unavailable';
    soundToggle.disabled = true;
    return false;
  }

  try {
    audioContext = audioContext || new AudioContext();
    await audioContext.resume();
    soundEnabled = true;
    soundToggle.textContent = 'Sound: On';
    soundToggle.setAttribute('aria-pressed', 'true');
    if (playIntro) {
      [520, 760, 620, 880].forEach((frequency, index) => {
        window.setTimeout(() => playTone(frequency, 0.07, 0.018), index * 115);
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

function typeLine(message, delay, version) {
  window.setTimeout(() => {
    if (version !== renderVersion) return;
    const line = document.createElement('p');
    line.dataset.line = String(terminalPanel.children.length + 1).padStart(2, '0');
    terminalPanel.appendChild(line);
    let position = 0;

    function typeNextCharacter() {
      if (version !== renderVersion || position >= message.length) return;
      line.textContent += message[position];
      position += 1;
      if (position % 12 === 0) playTone(680 + Math.random() * 260, 0.018, 0.006);
      window.setTimeout(typeNextCharacter, prefersReducedMotion ? 0 : 5);
    }

    typeNextCharacter();
  }, delay);
}

function selectTab(index) {
  currentTab = index;
  const selectedTab = tabs[index];
  const version = ++renderVersion;

  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  terminalPanel.setAttribute('aria-labelledby', selectedTab.id);
  activeTask.textContent = selectedTab.dataset.task;
  windowState.textContent = analysisStarted ? 'RUNNING · DEMO' : 'READY · DEMO';
  terminalPanel.replaceChildren();
  tabScripts[index].forEach((message, lineIndex) => {
    typeLine(message, lineIndex * 70, version);
  });
}

function updateTabProgress(progress) {
  const segment = 100 / tabs.length;
  tabs.forEach((tab, index) => {
    const start = index * segment;
    const end = start + segment;
    const tabProgress = Math.max(0, Math.min(1, (progress - start) / segment));
    const isComplete = progress >= end;
    const isProcessing = analysisStarted && progress >= start && progress < end;
    let status = 'READY';

    if (isComplete) status = 'DONE';
    else if (isProcessing) status = 'RUNNING';
    else if (analysisStarted) status = 'QUEUED';

    tab.style.setProperty('--tab-progress', `${Math.round(tabProgress * 100)}%`);
    tab.classList.toggle('is-complete', isComplete);
    tab.classList.toggle('is-processing', isProcessing);
    tab.querySelector('.terminal-tab-state').textContent = status;
  });
}

function showJourney() {
  welcomeScreen.classList.add('is-leaving');
  window.setTimeout(() => {
    welcomeScreen.hidden = true;
    welcomeScreen.classList.remove('is-leaving');
    journeyResults.hidden = false;
    journeyResults.focus({ preventScroll: true });
  }, prefersReducedMotion ? 0 : 1200);
}

function showWelcome() {
  blackScreen.hidden = true;
  welcomeScreen.hidden = false;
  playWelcomeSound();
  window.setTimeout(showJourney, prefersReducedMotion ? 150 : 1900);
}

function closeTerminal() {
  scanStage.hidden = true;
  scanStage.classList.remove('is-closing');
  blackScreen.hidden = false;
  window.setTimeout(showWelcome, prefersReducedMotion ? 0 : 350);
}

function finishAnalysis() {
  window.clearInterval(soundTimer);
  scanStatus.textContent = 'SEQUENCE COMPLETE';
  windowState.textContent = 'COMPLETE · DEMO';
  scanStage.classList.add('is-closing');
  window.setTimeout(closeTerminal, prefersReducedMotion ? 0 : 1200);
}

function startAnalysis() {
  if (analysisStarted) return;
  analysisStarted = true;
  startButton.hidden = true;
  scanStatus.textContent = 'INITIALIZING';
  terminalTabs.classList.add('is-launching');
  window.setTimeout(() => terminalTabs.classList.remove('is-launching'), 1900);
  if (soundEnabled) enableSound();
  selectTab(0);
  updateTabProgress(0);

  const startedAt = performance.now();
  const duration = 5000;
  soundTimer = window.setInterval(() => {
    playTone(420 + Math.random() * 360, 0.02, 0.004);
  }, 520);

  function updateProgress(now) {
    const progress = Math.min(100, Math.max(0, Math.floor(((now - startedAt) / duration) * 100)));
    progressFill.style.width = `${progress}%`;
    progressPercent.textContent = String(progress);
    progressBar.setAttribute('aria-valuenow', String(progress));
    scanStatus.textContent = progress < 100 ? 'SIMULATION RUNNING' : 'SEQUENCE COMPLETE';
    updateTabProgress(progress);

    const stageIndex = Math.min(tabs.length - 1, Math.floor(progress / (100 / tabs.length)));
    if (stageIndex !== currentTab) selectTab(stageIndex);

    if (progress < 100) {
      window.requestAnimationFrame(updateProgress);
      return;
    }

    finishAnalysis();
  }

  window.requestAnimationFrame(updateProgress);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
});

terminalTabs.addEventListener('keydown', (event) => {
  const selectedIndex = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
  let nextIndex = selectedIndex;
  if (event.key === 'ArrowRight') nextIndex = (selectedIndex + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIndex = (selectedIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = tabs.length - 1;
  else return;
  event.preventDefault();
  tabs[nextIndex].focus();
  selectTab(nextIndex);
});

soundToggle.addEventListener('click', async () => {
  if (soundEnabled) {
    soundEnabled = false;
    if (audioContext && audioContext.state === 'running') await audioContext.suspend();
    soundToggle.textContent = 'Sound: Off';
    soundToggle.setAttribute('aria-pressed', 'false');
    return;
  }
  await enableSound();
});

startButton.addEventListener('click', startAnalysis);

if (new URLSearchParams(window.location.search).get('run') === '1') {
  startAnalysis();
} else {
  scanStatus.textContent = 'READY';
  startButton.hidden = false;
}
