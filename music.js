(() => {
  const toggleBtn = document.getElementById("music-toggle");
  const nextBtn = document.getElementById("music-next");
  const volumeSlider = document.getElementById("music-volume");
  const labelEl = document.getElementById("music-label");
  const pillEl = document.getElementById("music-controls");

  if (!toggleBtn || !nextBtn || !volumeSlider || !labelEl || !pillEl) return;

  // Convert scientific pitch notation (e.g. "C4", "Bb4", "F#5") to frequency in Hz
  const NOTE_INDEX = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11,
  };

  function noteToFreq(note) {
    const match = /^([A-G])([#b]?)(\d)$/.exec(note);
    if (!match) return 440;
    const [, letter, accidental, octaveStr] = match;
    let semitone = NOTE_INDEX[letter];
    if (accidental === "#") semitone += 1;
    if (accidental === "b") semitone -= 1;
    const midi = (parseInt(octaveStr, 10) + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Public-domain holiday classics arranged for warm felt piano, soft celesta, and strings
  // Times and durations are in eighth-note beats.
  const TRACKS = [
    {
      title: "Silent Night",
      eighthSec: 0.45,
      totalBeats: 76, // 12 bars of 6/8 (72 beats) + 4 beats quiet breath
      melody: [
        // Bar 1-2: Silent night, holy night
        { t: 0, n: "G4", d: 1.5, v: 0.78 },
        { t: 1.5, n: "A4", d: 0.5, v: 0.72 },
        { t: 2, n: "G4", d: 1, v: 0.74 },
        { t: 3, n: "E4", d: 3, v: 0.7 },

        { t: 6, n: "G4", d: 1.5, v: 0.78 },
        { t: 7.5, n: "A4", d: 0.5, v: 0.72 },
        { t: 8, n: "G4", d: 1, v: 0.74 },
        { t: 9, n: "E4", d: 3, v: 0.7 },

        // Bar 3-4: All is calm, all is bright
        { t: 12, n: "D5", d: 2, v: 0.82 },
        { t: 14, n: "D5", d: 1, v: 0.74 },
        { t: 15, n: "B4", d: 3, v: 0.76 },

        { t: 18, n: "C5", d: 2, v: 0.82 },
        { t: 20, n: "C5", d: 1, v: 0.74 },
        { t: 21, n: "G4", d: 3, v: 0.72 },

        // Bar 5-6: Round yon Virgin, Mother and Child
        { t: 24, n: "A4", d: 2, v: 0.8 },
        { t: 26, n: "A4", d: 1, v: 0.74 },
        { t: 27, n: "C5", d: 1.5, v: 0.82 },
        { t: 28.5, n: "B4", d: 0.5, v: 0.74 },
        { t: 29, n: "A4", d: 1, v: 0.72 },

        { t: 30, n: "G4", d: 1.5, v: 0.76 },
        { t: 31.5, n: "A4", d: 0.5, v: 0.72 },
        { t: 32, n: "G4", d: 1, v: 0.72 },
        { t: 33, n: "E4", d: 3, v: 0.68 },

        // Bar 7-8: Holy Infant so tender and mild
        { t: 36, n: "A4", d: 2, v: 0.8 },
        { t: 38, n: "A4", d: 1, v: 0.74 },
        { t: 39, n: "C5", d: 1.5, v: 0.84 },
        { t: 40.5, n: "B4", d: 0.5, v: 0.74 },
        { t: 41, n: "A4", d: 1, v: 0.72 },

        { t: 42, n: "G4", d: 1.5, v: 0.76 },
        { t: 43.5, n: "A4", d: 0.5, v: 0.72 },
        { t: 44, n: "G4", d: 1, v: 0.72 },
        { t: 45, n: "E4", d: 3, v: 0.68 },

        // Bar 9-10: Sleep in heavenly peace
        { t: 48, n: "D5", d: 2, v: 0.84 },
        { t: 50, n: "D5", d: 1, v: 0.76 },
        { t: 51, n: "F5", d: 1.5, v: 0.88 },
        { t: 52.5, n: "D5", d: 0.5, v: 0.78 },
        { t: 53, n: "B4", d: 1, v: 0.74 },

        { t: 54, n: "C5", d: 3, v: 0.82 },
        { t: 57, n: "E5", d: 3, v: 0.78 },

        // Bar 11-12: Sleep in heavenly peace
        { t: 60, n: "C5", d: 1, v: 0.76 },
        { t: 61, n: "G4", d: 1, v: 0.72 },
        { t: 62, n: "E4", d: 1, v: 0.7 },
        { t: 63, n: "G4", d: 1.5, v: 0.74 },
        { t: 64.5, n: "F4", d: 0.5, v: 0.68 },
        { t: 65, n: "D4", d: 1, v: 0.66 },

        { t: 66, n: "C4", d: 6, v: 0.72 },
      ],
      chords: [
        { t: 0, notes: ["C3", "G3", "B3", "E4"], d: 6 },
        { t: 6, notes: ["C3", "G3", "C4", "E4"], d: 6 },
        { t: 12, notes: ["G2", "D3", "G3", "B3"], d: 6 },
        { t: 18, notes: ["C3", "G3", "C4", "E4"], d: 6 },
        { t: 24, notes: ["F2", "C3", "E3", "A3"], d: 6 },
        { t: 30, notes: ["C3", "G3", "C4", "E4"], d: 6 },
        { t: 36, notes: ["F2", "C3", "F3", "A3"], d: 6 },
        { t: 42, notes: ["C3", "G3", "B3", "E4"], d: 6 },
        { t: 48, notes: ["G2", "D3", "F3", "B3"], d: 6 },
        { t: 54, notes: ["C3", "G3", "C4", "E4"], d: 6 },
        { t: 60, notes: ["G2", "C3", "E3", "G3"], d: 3 },
        { t: 63, notes: ["G2", "D3", "F3", "B3"], d: 3 },
        { t: 66, notes: ["C2", "G2", "C3", "E3", "G3"], d: 7 },
      ],
    },
    {
      title: "O Christmas Tree",
      eighthSec: 0.42,
      totalBeats: 102, // 2-beat pickup + 16 bars (96 beats) + 4 beats breath
      melody: [
        // Pickup + Bar 1-4
        { t: 0, n: "C4", d: 2, v: 0.7 },
        { t: 2, n: "F4", d: 1.5, v: 0.78 },
        { t: 3.5, n: "F4", d: 0.5, v: 0.72 },
        { t: 4, n: "F4", d: 2, v: 0.76 },
        { t: 6, n: "G4", d: 2, v: 0.78 },

        { t: 8, n: "A4", d: 1.5, v: 0.82 },
        { t: 9.5, n: "A4", d: 0.5, v: 0.74 },
        { t: 10, n: "A4", d: 3, v: 0.8 },
        { t: 13, n: "A4", d: 1, v: 0.72 },

        { t: 14, n: "G4", d: 1, v: 0.74 },
        { t: 15, n: "A4", d: 1, v: 0.78 },
        { t: 16, n: "Bb4", d: 2, v: 0.82 },
        { t: 18, n: "E4", d: 2, v: 0.74 },

        { t: 20, n: "G4", d: 2, v: 0.76 },
        { t: 22, n: "F4", d: 2, v: 0.74 },
        { t: 24, n: "C4", d: 2, v: 0.68 },

        // Bar 5-8
        { t: 26, n: "F4", d: 1.5, v: 0.78 },
        { t: 27.5, n: "F4", d: 0.5, v: 0.72 },
        { t: 28, n: "F4", d: 2, v: 0.76 },
        { t: 30, n: "G4", d: 2, v: 0.78 },

        { t: 32, n: "A4", d: 1.5, v: 0.82 },
        { t: 33.5, n: "A4", d: 0.5, v: 0.74 },
        { t: 34, n: "A4", d: 3, v: 0.8 },
        { t: 37, n: "A4", d: 1, v: 0.72 },

        { t: 38, n: "G4", d: 1, v: 0.74 },
        { t: 39, n: "A4", d: 1, v: 0.78 },
        { t: 40, n: "Bb4", d: 2, v: 0.82 },
        { t: 42, n: "E4", d: 2, v: 0.74 },

        { t: 44, n: "G4", d: 2, v: 0.76 },
        { t: 46, n: "F4", d: 2, v: 0.74 },
        { t: 48, n: "C5", d: 2, v: 0.8 },

        // Bar 9-12: Middle bridge
        { t: 50, n: "C5", d: 1, v: 0.82 },
        { t: 51, n: "A4", d: 1, v: 0.76 },
        { t: 52, n: "D5", d: 3, v: 0.86 },
        { t: 55, n: "C5", d: 1, v: 0.76 },

        { t: 56, n: "C5", d: 1, v: 0.8 },
        { t: 57, n: "Bb4", d: 1, v: 0.76 },
        { t: 58, n: "Bb4", d: 3, v: 0.8 },
        { t: 61, n: "Bb4", d: 1, v: 0.74 },

        { t: 62, n: "Bb4", d: 1, v: 0.78 },
        { t: 63, n: "G4", d: 1, v: 0.74 },
        { t: 64, n: "C5", d: 3, v: 0.84 },
        { t: 67, n: "Bb4", d: 1, v: 0.74 },

        { t: 68, n: "Bb4", d: 1, v: 0.76 },
        { t: 69, n: "A4", d: 1, v: 0.74 },
        { t: 70, n: "A4", d: 2, v: 0.74 },
        { t: 72, n: "C4", d: 2, v: 0.68 },

        // Bar 13-16: Final refrain
        { t: 74, n: "F4", d: 1.5, v: 0.78 },
        { t: 75.5, n: "F4", d: 0.5, v: 0.72 },
        { t: 76, n: "F4", d: 2, v: 0.76 },
        { t: 78, n: "G4", d: 2, v: 0.78 },

        { t: 80, n: "A4", d: 1.5, v: 0.82 },
        { t: 81.5, n: "A4", d: 0.5, v: 0.74 },
        { t: 82, n: "A4", d: 3, v: 0.8 },
        { t: 85, n: "A4", d: 1, v: 0.72 },

        { t: 86, n: "G4", d: 1, v: 0.74 },
        { t: 87, n: "A4", d: 1, v: 0.76 },
        { t: 88, n: "Bb4", d: 2, v: 0.8 },
        { t: 90, n: "E4", d: 2, v: 0.72 },

        { t: 92, n: "G4", d: 2, v: 0.74 },
        { t: 94, n: "F4", d: 4, v: 0.72 },
      ],
      chords: [
        { t: 2, notes: ["F2", "C3", "F3", "A3"], d: 6 },
        { t: 8, notes: ["F2", "C3", "E3", "A3"], d: 6 },
        { t: 14, notes: ["G2", "D3", "F3", "Bb3"], d: 4 },
        { t: 18, notes: ["C3", "G3", "Bb3", "E4"], d: 2 },
        { t: 20, notes: ["F2", "C3", "F3", "A3"], d: 6 },

        { t: 26, notes: ["F2", "C3", "F3", "A3"], d: 6 },
        { t: 32, notes: ["F2", "C3", "E3", "A3"], d: 6 },
        { t: 38, notes: ["G2", "D3", "F3", "Bb3"], d: 4 },
        { t: 42, notes: ["C3", "G3", "Bb3", "E4"], d: 2 },
        { t: 44, notes: ["F2", "C3", "F3", "A3"], d: 6 },

        { t: 50, notes: ["D2", "A2", "D3", "F3"], d: 6 },
        { t: 56, notes: ["Bb2", "F3", "Bb3", "D4"], d: 6 },
        { t: 62, notes: ["C3", "G3", "Bb3", "E4"], d: 6 },
        { t: 68, notes: ["F2", "C3", "F3", "A3"], d: 6 },

        { t: 74, notes: ["F2", "C3", "F3", "A3"], d: 6 },
        { t: 80, notes: ["F2", "C3", "E3", "A3"], d: 6 },
        { t: 86, notes: ["G2", "D3", "F3", "Bb3"], d: 4 },
        { t: 90, notes: ["C3", "G3", "Bb3", "E4"], d: 2 },
        { t: 92, notes: ["F2", "C3", "F3", "A3"], d: 7 },
      ],
    },
    {
      title: "What Child Is This",
      eighthSec: 0.43,
      totalBeats: 101, // 1-beat pickup + 16 bars (96 beats) + 4 beats breath
      melody: [
        // Verse (Greensleeves in A minor)
        { t: 0, n: "A4", d: 1, v: 0.72 },
        { t: 1, n: "C5", d: 2, v: 0.8 },
        { t: 3, n: "D5", d: 1, v: 0.76 },
        { t: 4, n: "E5", d: 1.5, v: 0.84 },
        { t: 5.5, n: "F5", d: 0.5, v: 0.76 },
        { t: 6, n: "E5", d: 1, v: 0.76 },

        { t: 7, n: "D5", d: 2, v: 0.78 },
        { t: 9, n: "B4", d: 1, v: 0.72 },
        { t: 10, n: "G4", d: 1.5, v: 0.74 },
        { t: 11.5, n: "A4", d: 0.5, v: 0.7 },
        { t: 12, n: "B4", d: 1, v: 0.72 },

        { t: 13, n: "C5", d: 2, v: 0.78 },
        { t: 15, n: "A4", d: 1, v: 0.72 },
        { t: 16, n: "A4", d: 1.5, v: 0.74 },
        { t: 17.5, n: "G#4", d: 0.5, v: 0.7 },
        { t: 18, n: "A4", d: 1, v: 0.72 },

        { t: 19, n: "B4", d: 2, v: 0.76 },
        { t: 21, n: "G#4", d: 1, v: 0.7 },
        { t: 22, n: "E4", d: 2, v: 0.68 },
        { t: 24, n: "A4", d: 1, v: 0.72 },

        { t: 25, n: "C5", d: 2, v: 0.8 },
        { t: 27, n: "D5", d: 1, v: 0.76 },
        { t: 28, n: "E5", d: 1.5, v: 0.84 },
        { t: 29.5, n: "F5", d: 0.5, v: 0.76 },
        { t: 30, n: "E5", d: 1, v: 0.76 },

        { t: 31, n: "D5", d: 2, v: 0.78 },
        { t: 33, n: "B4", d: 1, v: 0.72 },
        { t: 34, n: "G4", d: 1.5, v: 0.74 },
        { t: 35.5, n: "A4", d: 0.5, v: 0.7 },
        { t: 36, n: "B4", d: 1, v: 0.72 },

        { t: 37, n: "C5", d: 1.5, v: 0.78 },
        { t: 38.5, n: "B4", d: 0.5, v: 0.72 },
        { t: 39, n: "A4", d: 1, v: 0.72 },
        { t: 40, n: "G#4", d: 1.5, v: 0.72 },
        { t: 41.5, n: "F#4", d: 0.5, v: 0.68 },
        { t: 42, n: "G#4", d: 1, v: 0.7 },

        { t: 43, n: "A4", d: 6, v: 0.74 },

        // Chorus
        { t: 49, n: "G5", d: 3, v: 0.86 },
        { t: 52, n: "G5", d: 1.5, v: 0.82 },
        { t: 53.5, n: "F#5", d: 0.5, v: 0.76 },
        { t: 54, n: "E5", d: 1, v: 0.76 },

        { t: 55, n: "D5", d: 2, v: 0.78 },
        { t: 57, n: "B4", d: 1, v: 0.72 },
        { t: 58, n: "G4", d: 1.5, v: 0.74 },
        { t: 59.5, n: "A4", d: 0.5, v: 0.7 },
        { t: 60, n: "B4", d: 1, v: 0.72 },

        { t: 61, n: "C5", d: 2, v: 0.78 },
        { t: 63, n: "A4", d: 1, v: 0.72 },
        { t: 64, n: "A4", d: 1.5, v: 0.74 },
        { t: 65.5, n: "G#4", d: 0.5, v: 0.7 },
        { t: 66, n: "A4", d: 1, v: 0.72 },

        { t: 67, n: "B4", d: 2, v: 0.76 },
        { t: 69, n: "G#4", d: 1, v: 0.7 },
        { t: 70, n: "E4", d: 3, v: 0.68 },

        { t: 73, n: "G5", d: 3, v: 0.86 },
        { t: 76, n: "G5", d: 1.5, v: 0.82 },
        { t: 77.5, n: "F#5", d: 0.5, v: 0.76 },
        { t: 78, n: "E5", d: 1, v: 0.76 },

        { t: 79, n: "D5", d: 2, v: 0.78 },
        { t: 81, n: "B4", d: 1, v: 0.72 },
        { t: 82, n: "G4", d: 1.5, v: 0.74 },
        { t: 83.5, n: "A4", d: 0.5, v: 0.7 },
        { t: 84, n: "B4", d: 1, v: 0.72 },

        { t: 85, n: "C5", d: 1.5, v: 0.78 },
        { t: 86.5, n: "B4", d: 0.5, v: 0.72 },
        { t: 87, n: "A4", d: 1, v: 0.72 },
        { t: 88, n: "G#4", d: 1.5, v: 0.72 },
        { t: 89.5, n: "F#4", d: 0.5, v: 0.68 },
        { t: 90, n: "G#4", d: 1, v: 0.7 },

        { t: 91, n: "A4", d: 6, v: 0.72 },
      ],
      chords: [
        { t: 1, notes: ["A2", "E3", "A3", "C4"], d: 6 },
        { t: 7, notes: ["G2", "D3", "G3", "B3"], d: 6 },
        { t: 13, notes: ["F2", "C3", "F3", "A3"], d: 6 },
        { t: 19, notes: ["E2", "B2", "E3", "G#3"], d: 6 },
        { t: 25, notes: ["A2", "E3", "A3", "C4"], d: 6 },
        { t: 31, notes: ["G2", "D3", "G3", "B3"], d: 6 },
        { t: 37, notes: ["F2", "C3", "A3"], d: 3 },
        { t: 40, notes: ["E2", "B2", "E3", "G#3"], d: 3 },
        { t: 43, notes: ["A2", "E3", "A3", "C4"], d: 6 },

        { t: 49, notes: ["C3", "G3", "C4", "E4"], d: 6 },
        { t: 55, notes: ["G2", "D3", "G3", "B3"], d: 6 },
        { t: 61, notes: ["A2", "E3", "A3", "C4"], d: 6 },
        { t: 67, notes: ["E2", "B2", "E3", "G#3"], d: 6 },
        { t: 73, notes: ["C3", "G3", "C4", "E4"], d: 6 },
        { t: 79, notes: ["G2", "D3", "G3", "B3"], d: 6 },
        { t: 85, notes: ["F2", "C3", "A3"], d: 3 },
        { t: 88, notes: ["E2", "B2", "E3", "G#3"], d: 3 },
        { t: 91, notes: ["A2", "E3", "A3", "C4"], d: 7 },
      ],
    },
  ];

  // Audio state
  let audioCtx = null;
  let masterGain = null;
  let dryGain = null;
  let wetGain = null;
  let reverbNode = null;
  let currentSongBus = null;

  let isPlaying = false;
  let trackIndex = 0;
  let volume = parseFloat(volumeSlider.value) || 0.65;

  // Lookahead scheduler state
  let schedulerTimer = null;
  let trackStartTime = 0;
  let nextMelodyIdx = 0;
  let nextChordIdx = 0;

  function createWarmReverbImpulse(ctx, seconds = 3.2, decay = 2.6) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // One-pole low-pass inside impulse for silky, non-metallic winter-hall decay
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  function ensureAudioContext() {
    if (audioCtx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    audioCtx = new AudioCtx();

    // Warm master EQ
    const warmth = audioCtx.createBiquadFilter();
    warmth.type = "lowshelf";
    warmth.frequency.value = 180;
    warmth.gain.value = 2.2;

    const silkyHigh = audioCtx.createBiquadFilter();
    silkyHigh.type = "highshelf";
    silkyHigh.frequency.value = 3400;
    silkyHigh.gain.value = -4.5;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = volume * 0.55;

    dryGain = audioCtx.createGain();
    dryGain.gain.value = 0.72;

    wetGain = audioCtx.createGain();
    wetGain.gain.value = 0.44;

    reverbNode = audioCtx.createConvolver();
    reverbNode.buffer = createWarmReverbImpulse(audioCtx, 3.3, 2.7);

    dryGain.connect(warmth);
    reverbNode.connect(wetGain);
    wetGain.connect(warmth);

    warmth.connect(silkyHigh);
    silkyHigh.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }

  function createSongBus() {
    const bus = audioCtx.createGain();
    bus.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    bus.gain.linearRampToValueAtTime(1.0, audioCtx.currentTime + 0.18);
    bus.connect(dryGain);
    bus.connect(reverbNode);
    return bus;
  }

  function fadeOutAndDropSongBus() {
    if (!currentSongBus || !audioCtx) return;
    const oldBus = currentSongBus;
    currentSongBus = null;
    const now = audioCtx.currentTime;
    try {
      oldBus.gain.cancelScheduledValues(now);
      oldBus.gain.setValueAtTime(Math.max(oldBus.gain.value, 0.0001), now);
      oldBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      setTimeout(() => {
        try {
          oldBus.disconnect();
        } catch {
          // ignore
        }
      }, 320);
    } catch {
      // ignore
    }
  }

  // Warm felt piano + gentle winter music-box overtone for melody
  function scheduleMelodyNote(bus, freq, startTime, durationSec, velocity = 0.78) {
    const humanOffset = (Math.random() - 0.5) * 0.012;
    const t0 = Math.max(audioCtx.currentTime + 0.005, startTime + humanOffset);
    const tail = Math.min(2.6, Math.max(1.15, durationSec * 1.35));

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2500, t0);
    filter.frequency.exponentialRampToValueAtTime(820, t0 + tail);
    filter.Q.value = 0.7;

    const env = audioCtx.createGain();
    const peak = 0.22 * velocity;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + 0.018);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, t0 + durationSec * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);

    // Fundamental sine (warm felt core)
    const osc1 = audioCtx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, t0);

    // Soft 2nd harmonic triangle (piano body)
    const osc2 = audioCtx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, t0);
    const osc2Gain = audioCtx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, t0);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, t0 + Math.min(0.9, tail * 0.6));

    // Delicate celesta shimmer (3rd harmonic, very brief)
    const osc3 = audioCtx.createOscillator();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 3, t0);
    const osc3Gain = audioCtx.createGain();
    osc3Gain.gain.setValueAtTime(0.045, t0);
    osc3Gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    osc3.connect(osc3Gain);
    osc3Gain.connect(filter);

    filter.connect(env);
    env.connect(bus);

    const stopAt = t0 + tail + 0.06;
    osc1.start(t0);
    osc2.start(t0);
    osc3.start(t0);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  // Gently rolled piano accompaniment chord + velvety warm string pad
  function scheduleChord(bus, notes, startTime, durationSec) {
    const t0 = Math.max(audioCtx.currentTime + 0.005, startTime);

    notes.forEach((noteName, idx) => {
      const freq = noteToFreq(noteName);
      const rollTime = t0 + idx * 0.065;
      const tail = Math.min(3.4, durationSec + 0.9);

      // Soft rolled felt-piano chord voice
      const pianoFilter = audioCtx.createBiquadFilter();
      pianoFilter.type = "lowpass";
      pianoFilter.frequency.setValueAtTime(1150, rollTime);
      pianoFilter.frequency.exponentialRampToValueAtTime(420, rollTime + tail);

      const pianoEnv = audioCtx.createGain();
      const peak = idx === 0 ? 0.09 : 0.065;
      pianoEnv.gain.setValueAtTime(0.0001, rollTime);
      pianoEnv.gain.linearRampToValueAtTime(peak, rollTime + 0.032);
      pianoEnv.gain.exponentialRampToValueAtTime(0.0001, rollTime + tail);

      const pOsc = audioCtx.createOscillator();
      pOsc.type = idx === 0 ? "sine" : "triangle";
      pOsc.frequency.setValueAtTime(freq, rollTime);

      pOsc.connect(pianoFilter);
      pianoFilter.connect(pianoEnv);
      pianoEnv.connect(bus);

      pOsc.start(rollTime);
      pOsc.stop(rollTime + tail + 0.06);

      // Velvety low string pad breathing underneath
      if (idx < 3) {
        const padFilter = audioCtx.createBiquadFilter();
        padFilter.type = "lowpass";
        padFilter.frequency.setValueAtTime(540, t0);

        const padEnv = audioCtx.createGain();
        const padPeak = idx === 0 ? 0.036 : 0.028;
        const attack = Math.min(0.85, durationSec * 0.35);
        const releaseEnd = t0 + durationSec + 0.9;

        padEnv.gain.setValueAtTime(0.0001, t0);
        padEnv.gain.linearRampToValueAtTime(padPeak, t0 + attack);
        padEnv.gain.setValueAtTime(padPeak * 0.85, t0 + Math.max(attack + 0.05, durationSec - 0.25));
        padEnv.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

        const sOsc = audioCtx.createOscillator();
        sOsc.type = "triangle";
        sOsc.frequency.setValueAtTime(freq, t0);
        sOsc.detune.setValueAtTime(idx % 2 === 0 ? -3.5 : 3.5, t0);

        sOsc.connect(padFilter);
        padFilter.connect(padEnv);
        padEnv.connect(bus);

        sOsc.start(t0);
        sOsc.stop(releaseEnd + 0.05);
      }
    });
  }

  function updateUI() {
    const track = TRACKS[trackIndex];
    pillEl.classList.toggle("is-playing", isPlaying);
    toggleBtn.classList.toggle("is-active", isPlaying);
    toggleBtn.setAttribute("aria-pressed", String(isPlaying));
    toggleBtn.setAttribute(
      "aria-label",
      isPlaying ? `Pause ${track.title}` : "Play peaceful holiday music"
    );
    labelEl.textContent = isPlaying ? track.title : "Play Music";
  }

  function startTrack(index) {
    trackIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    fadeOutAndDropSongBus();
    currentSongBus = createSongBus();

    trackStartTime = audioCtx.currentTime + 0.08;
    nextMelodyIdx = 0;
    nextChordIdx = 0;
    updateUI();
    scheduleLookahead();
  }

  function scheduleLookahead() {
    if (!isPlaying || !audioCtx || !currentSongBus) return;

    const track = TRACKS[trackIndex];
    const now = audioCtx.currentTime;
    // 1.6s lookahead keeps playback smooth even when background tabs throttle timers to 1s
    const lookaheadSec = 1.6;
    const horizon = now + lookaheadSec;

    while (nextMelodyIdx < track.melody.length) {
      const ev = track.melody[nextMelodyIdx];
      const evTime = trackStartTime + ev.t * track.eighthSec;
      if (evTime > horizon) break;
      if (evTime >= now - 0.15) {
        scheduleMelodyNote(
          currentSongBus,
          noteToFreq(ev.n),
          evTime,
          ev.d * track.eighthSec,
          ev.v
        );
      }
      nextMelodyIdx++;
    }

    while (nextChordIdx < track.chords.length) {
      const ch = track.chords[nextChordIdx];
      const chTime = trackStartTime + ch.t * track.eighthSec;
      if (chTime > horizon) break;
      if (chTime >= now - 0.2) {
        scheduleChord(currentSongBus, ch.notes, chTime, ch.d * track.eighthSec);
      }
      nextChordIdx++;
    }

    const trackEndTime = trackStartTime + track.totalBeats * track.eighthSec;
    if (now >= trackEndTime - 0.25) {
      startTrack(trackIndex + 1);
    }
  }

  async function play() {
    ensureAudioContext();
    if (!audioCtx) return;

    if (audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch {
        return;
      }
    }

    isPlaying = true;
    startTrack(trackIndex);

    if (schedulerTimer === null) {
      schedulerTimer = window.setInterval(scheduleLookahead, 90);
    }
  }

  function pause() {
    isPlaying = false;
    if (schedulerTimer !== null) {
      window.clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    fadeOutAndDropSongBus();
    updateUI();
  }

  function nextTrack() {
    if (!isPlaying) {
      trackIndex = (trackIndex + 1) % TRACKS.length;
      play();
      return;
    }
    startTrack(trackIndex + 1);
  }

  toggleBtn.addEventListener("click", () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  });

  nextBtn.addEventListener("click", () => {
    nextTrack();
  });

  volumeSlider.addEventListener("input", () => {
    volume = parseFloat(volumeSlider.value);
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(volume * 0.55, audioCtx.currentTime, 0.04);
    }
  });

  // Expose minimal read-only state for accessibility/debugging if needed
  updateUI();
})();
