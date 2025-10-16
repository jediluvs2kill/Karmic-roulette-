// Create a single AudioContext instance. It may start in a 'suspended' state and needs to be resumed on user interaction.
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
let spinSourceNode: AudioBufferSourceNode | null = null;

// Helper to create a quick sound tone
const playTone = (type: OscillatorType, startFreq: number, endFreq: number, duration: number, volume: number) => {
  // Resume AudioContext if it's suspended (e.g., due to browser autoplay policies)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = type;
  gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
  oscillator.frequency.setValueAtTime(startFreq, audioContext.currentTime);

  gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
  if (startFreq !== endFreq) {
    oscillator.frequency.exponentialRampToValueAtTime(endFreq, audioContext.currentTime + duration);
  }

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
};

export const playBetSound = () => {
  playTone('triangle', 900, 900, 0.1, 0.2);
};

export const playSpinSound = () => {
  stopSpinSound(); // Ensure no sound is currently playing
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  // Create a buffer for white noise
  const bufferSize = audioContext.sampleRate * 2; // 2 seconds buffer
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1; // Generate random noise samples
  }

  const gainNode = audioContext.createGain();
  gainNode.gain.setValueAtTime(0.07, audioContext.currentTime);

  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gainNode);
  gainNode.connect(audioContext.destination);
  source.start();
  
  spinSourceNode = source;
};

export const stopSpinSound = () => {
  if (spinSourceNode) {
    // A short fade-out to prevent clicking
    const gain = audioContext.createGain();
    spinSourceNode.disconnect();
    spinSourceNode.connect(gain);
    gain.connect(audioContext.destination);
    gain.gain.setValueAtTime(0.07, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.1);
    spinSourceNode.stop(audioContext.currentTime + 0.1);
    spinSourceNode = null;
  }
};

export const playLandSound = () => {
  playTone('sine', 200, 100, 0.2, 0.4);
};

export const playWinSound = () => {
  setTimeout(() => playTone('sine', 523, 523, 0.1, 0.3), 0);
  setTimeout(() => playTone('sine', 659, 659, 0.1, 0.3), 120);
  setTimeout(() => playTone('sine', 783, 783, 0.15, 0.3), 240);
};

export const playLoseSound = () => {
  playTone('sawtooth', 150, 100, 0.4, 0.2);
};

export const playErrorSound = () => {
  playTone('square', 200, 200, 0.15, 0.2);
}
