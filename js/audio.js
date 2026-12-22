/**
 * ============================================================================
 * VELOCITY CREW - WEB AUDIO API MOTORCYCLE ENGINE SYNTHESIZER
 * ============================================================================
 * Synthesizes 3 distinct exhaust notes directly in the browser without
 * requiring external MP3/WAV audio files:
 *  1. Inline-4 Superbike (13,500 RPM screamer)
 *  2. V-Twin Cruiser (6,800 RPM deep bass rumble)
 *  3. Single-Cylinder Thumper (9,200 RPM punchy braap)
 */

let audioCtx = null;
let currentSoundProfile = "inline4";

function playEngineRevSound() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    if (currentSoundProfile === "inline4") {
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc1.type = "sawtooth";
      osc2.type = "sawtooth";

      osc1.frequency.setValueAtTime(80, now);
      osc1.frequency.exponentialRampToValueAtTime(340, now + 0.5);
      osc1.frequency.exponentialRampToValueAtTime(120, now + 1.1);
      osc1.frequency.exponentialRampToValueAtTime(80, now + 1.6);

      osc2.frequency.setValueAtTime(82, now);
      osc2.frequency.exponentialRampToValueAtTime(345, now + 0.5);
      osc2.frequency.exponentialRampToValueAtTime(122, now + 1.1);
      osc2.frequency.exponentialRampToValueAtTime(82, now + 1.6);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(400, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + 0.5);
      filter.frequency.exponentialRampToValueAtTime(500, now + 1.3);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.15);
      gain.gain.linearRampToValueAtTime(0.4, now + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.65);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.7);
      osc2.stop(now + 1.7);

      animateTachometer(13500, 95);
    } else if (currentSoundProfile === "vtwin") {
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc1.type = "triangle";
      osc2.type = "sawtooth";

      osc1.frequency.setValueAtTime(45, now);
      osc1.frequency.exponentialRampToValueAtTime(160, now + 0.6);
      osc1.frequency.exponentialRampToValueAtTime(75, now + 1.3);
      osc1.frequency.exponentialRampToValueAtTime(45, now + 1.8);

      osc2.frequency.setValueAtTime(44, now);
      osc2.frequency.exponentialRampToValueAtTime(158, now + 0.6);
      osc2.frequency.exponentialRampToValueAtTime(74, now + 1.3);
      osc2.frequency.exponentialRampToValueAtTime(44, now + 1.8);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(800, now + 0.6);
      filter.frequency.exponentialRampToValueAtTime(220, now + 1.4);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.45, now + 0.2);
      gain.gain.linearRampToValueAtTime(0.5, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.85);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.9);
      osc2.stop(now + 1.9);

      animateTachometer(6800, 72);
    } else if (currentSoundProfile === "thumper") {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = "square";
      osc.frequency.setValueAtTime(60, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.45);
      osc.frequency.exponentialRampToValueAtTime(95, now + 1.0);
      osc.frequency.exponentialRampToValueAtTime(60, now + 1.5);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(350, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.45);
      filter.frequency.exponentialRampToValueAtTime(400, now + 1.2);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.15);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.55);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 1.6);

      animateTachometer(9200, 84);
    }
  } catch (err) {
    console.warn("Web Audio API unavailable:", err);
  }
}

function animateTachometer(maxRpm, maxBarPercent) {
  const rpmDisplay = document.getElementById("rpmDisplay");
  const rpmBar = document.getElementById("rpmBar");
  if (!rpmDisplay || !rpmBar) return;

  rpmDisplay.innerText = `${maxRpm.toLocaleString()} RPM (PEAK REV)`;
  rpmDisplay.className = "text-racing-red font-bold text-sm animate-pulse";
  rpmBar.style.width = `${maxBarPercent}%`;

  setTimeout(() => {
    rpmDisplay.innerText = `${Math.round(maxRpm * 0.55).toLocaleString()} RPM`;
    rpmDisplay.className = "text-amber-400 font-bold text-sm";
    rpmBar.style.width = `${Math.round(maxBarPercent * 0.55)}%`;
  }, 700);

  setTimeout(() => {
    rpmDisplay.innerText = "1,200 RPM (IDLE)";
    rpmDisplay.className = "text-flame-400 font-bold text-sm";
    rpmBar.style.width = "15%";
  }, 1600);
}
