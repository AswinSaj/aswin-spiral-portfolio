import { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// Web Audio API Synth drone & chimes
class SoundEngine {
  private ctx: AudioContext | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private noiseNode: AudioWorkletNode | ScriptProcessorNode | null = null;
  private filter: BiquadFilterNode | null = null;

  init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    } catch (e) {
      console.warn('Web Audio not supported');
    }
  }

  isInitialized() {
    return !!this.ctx;
  }

  async startAmbient() {
    this.init();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    // 1. Create a deep, high-fidelity ambient drone (55Hz / 110Hz low sine)
    if (!this.droneOsc) {
      this.droneOsc = this.ctx.createOscillator();
      this.droneGain = this.ctx.createGain();
      this.filter = this.ctx.createBiquadFilter();

      this.droneOsc.type = 'sine';
      // Low F-note drone (55Hz and 110Hz)
      this.droneOsc.frequency.setValueAtTime(55, this.ctx.currentTime);

      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(120, this.ctx.currentTime);

      // Low volume for comfortable, futuristic background
      this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 2);

      this.droneOsc.connect(this.filter);
      this.filter.connect(this.droneGain);
      this.droneGain.connect(this.ctx.destination);

      this.droneOsc.start();
    } else {
      this.droneGain?.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.3);
    }
  }

  stopAmbient() {
    if (this.ctx && this.droneGain) {
      this.droneGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
    }
  }

  // Play a beautiful metallic space-chime (sci-fi layout feedback)
  playChime(freq = 523.25) { // default C5
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    // Create high-frequency fm chime
    const mainCtx = this.ctx;
    const osc = mainCtx.createOscillator();
    const subOsc = mainCtx.createOscillator();
    const gainNode = mainCtx.createGain();
    const bandpass = mainCtx.createBiquadFilter();

    osc.type = 'sine';
    subOsc.type = 'triangle';

    osc.frequency.setValueAtTime(freq, mainCtx.currentTime);
    subOsc.frequency.setValueAtTime(freq * 1.5, mainCtx.currentTime);

    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1200, mainCtx.currentTime);
    bandpass.Q.setValueAtTime(1.0, mainCtx.currentTime);

    gainNode.gain.setValueAtTime(0, mainCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.08, mainCtx.currentTime + 0.02);
    // Exponential decaying sound
    gainNode.gain.exponentialRampToValueAtTime(0.00001, mainCtx.currentTime + 1.2);

    osc.connect(bandpass);
    subOsc.connect(bandpass);
    bandpass.connect(gainNode);
    gainNode.connect(mainCtx.destination);

    osc.start();
    subOsc.start();

    osc.stop(mainCtx.currentTime + 1.5);
    subOsc.stop(mainCtx.currentTime + 1.5);
  }

  // Soft hover click sound
  playTick() {
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const mainCtx = this.ctx;
    const osc = mainCtx.createOscillator();
    const gainNode = mainCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, mainCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, mainCtx.currentTime + 0.05);

    gainNode.gain.setValueAtTime(0.015, mainCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, mainCtx.currentTime + 0.05);

    osc.connect(gainNode);
    gainNode.connect(mainCtx.destination);

    osc.start();
    osc.stop(mainCtx.currentTime + 0.06);
  }
}

export const soundService = new SoundEngine();

interface MuteButtonProps {
  unmutedState: boolean;
  onToggle: (unmuted: boolean) => void;
}

export default function MuteButton({ unmutedState, onToggle }: MuteButtonProps) {
  const toggleSound = () => {
    const nextState = !unmutedState;
    onToggle(nextState);

    if (nextState) {
      soundService.startAmbient().then(() => {
        soundService.playChime(659.25); // E5 chime
      });
    } else {
      soundService.stopAmbient();
    }
  };

  return (
    <button
      id="bottom-right-mute-toggle"
      onClick={toggleSound}
      className={`w-11 h-11 flex items-center justify-center rounded-full shadow-lg border border-transparent hover:scale-110 active:scale-95 transition-all duration-300 ${
        unmutedState
          ? 'bg-white text-black hover:bg-neutral-100'
          : 'bg-neutral-900 border-neutral-800 text-white/50 hover:text-white hover:border-neutral-700'
      }`}
      aria-label="Toggle Sound"
    >
      {unmutedState ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
}
