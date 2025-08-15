// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Get elements
  const timeDisplay = document.getElementById('time-display');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const lapBtn = document.getElementById('lapBtn');
  const totalTimeEl = document.getElementById('totalTime');
  const bestLapEl = document.getElementById('bestLap');
  const avgLapEl = document.getElementById('avgLap');
  const lapCountEl = document.getElementById('lapCount');
  const lapsList = document.getElementById('laps');

  // Stopwatch state
  let startTime = null;
  let elapsed = 0;
  let running = false;
  let laps = [];
  let rafId = null;

  // Format milliseconds to HH:MM:SS.CC or MM:SS.CC if under 1 hour
  function formatTime(ms) {
    let centi = Math.floor((ms % 1000) / 10);
    let sec = Math.floor((ms / 1000) % 60);
    let min = Math.floor((ms / (60*1000)) % 60);
    let hr  = Math.floor(ms / (3600*1000));
    return (
      (hr>0?hr.toString().padStart(2,'0')+':':'') +
      min.toString().padStart(2,'0') + ':' +
      sec.toString().padStart(2,'0') + '.' +
      centi.toString().padStart(2,'0')
    );
  }

  // Update the time displays
  function update() {
    let now = running ? Date.now() : startTime || 0;
    let diff = running ? (elapsed + (now - startTime)) : elapsed;
    timeDisplay.textContent = formatTime(diff);
    totalTimeEl.textContent = formatTime(diff);
  }

  // The animation loop when running
  function animate() {
    update();
    if (running) rafId = requestAnimationFrame(animate);
  }

  function enableButtons({start, pause, reset, lap}) {
    startBtn.disabled = !start;
    pauseBtn.disabled = !pause;
    resetBtn.disabled = !reset;
    lapBtn.disabled = !lap;
  }

  // Start the stopwatch
  function start() {
    if (!running) {
      startTime = Date.now();
      running = true;
      animate();
      enableButtons({start: false, pause: true, reset: true, lap: true});
      pauseBtn.textContent = "Pause";
    }
  }

  // Pause (or resume) the stopwatch
  function pause() {
    if (running) {
      elapsed += Date.now() - startTime;
      running = false;
      pauseBtn.textContent = "Resume";
      if (rafId) cancelAnimationFrame(rafId);
    } else {
      startTime = Date.now();
      running = true;
      pauseBtn.textContent = "Pause";
      animate();
    }
  }

  // Reset to initial state
  function reset() {
    running = false;
    elapsed = 0;
    startTime = null;
    laps = [];
    if (rafId) cancelAnimationFrame(rafId);
    enableButtons({start: true, pause: false, reset: false, lap: false});
    pauseBtn.textContent = "Pause";
    renderLaps();
    update();
  }

  // Record a lap
  function addLap() {
    let lapElapsed = running ? elapsed + (Date.now() - startTime) : elapsed;
    let lastLapSum = laps.length ? laps.reduce((a, b) => a + b, 0) : 0;
    let lapTime = lapElapsed - lastLapSum;
    if (lapTime <= 0) return;
    laps.push(lapTime);
    renderLaps();
  }

  // Display lap info and stats
  function renderLaps() {
    lapsList.innerHTML = '';
    laps.forEach((lap, idx) => {
      let li = document.createElement('li');
      li.textContent = `Lap ${idx + 1}: ${formatTime(lap)}`;
      lapsList.appendChild(li);
    });
    lapCountEl.textContent = laps.length;
    if (laps.length) {
      let best = Math.min(...laps);
      let avg = Math.round(laps.reduce((a, b) => a + b, 0) / laps.length);
      bestLapEl.textContent = formatTime(best);
      avgLapEl.textContent = formatTime(avg);
    } else {
      bestLapEl.textContent = '--';
      avgLapEl.textContent = '--';
    }
  }

  // Initialize UI on page load
  function initialize() {
    enableButtons({start: true, pause: false, reset: false, lap: false});
    pauseBtn.textContent = "Pause";
    renderLaps();
    update();
  }

  // Bind events
  startBtn.onclick = start;
  pauseBtn.onclick = pause;
  resetBtn.onclick = reset;
  lapBtn.onclick = addLap;

  // Do initial setup
  initialize();
});
