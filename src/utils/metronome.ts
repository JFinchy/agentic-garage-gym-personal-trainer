import { useEffect, useRef, useCallback } from 'react';

export interface MetronomeOptions {
  tempo: string; // e.g., "2-1-1"
  isActive: boolean;
}

export class MetronomeController {
  private audioContext: AudioContext | null = null;
  private nextNoteTime: number = 0;
  private timerID: any = null;
  private phaseIndex: number = 0;
  private phases: number[] = [];

  constructor(tempo: string) {
    this.phases = tempo.split('-').map(Number);
  }

  start() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    this.nextNoteTime = this.audioContext.currentTime;
    this.phaseIndex = 0;
    this.scheduler();
  }

  stop() {
    if (this.timerID) {
      clearTimeout(this.timerID);
    }
  }

  private playTone(time: number, frequency: number) {
    if (!this.audioContext) return;
    const osc = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();

    osc.frequency.value = frequency;
    envelope.gain.setValueAtTime(1, time);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.connect(envelope);
    envelope.connect(this.audioContext.destination);

    osc.start(time);
    osc.stop(time + 0.1);
  }

  private scheduler() {
    if (!this.audioContext) return;

    // Look ahead 100ms
    while (this.nextNoteTime < this.audioContext.currentTime + 0.1) {
      const frequencies = [880, 440, 660, 550]; // High, Low, Medium, other
      const freq = frequencies[this.phaseIndex] || 440;
      
      this.playTone(this.nextNoteTime, freq);
      
      const currentPhaseDuration = this.phases[this.phaseIndex];
      this.nextNoteTime += currentPhaseDuration;
      
      this.phaseIndex = (this.phaseIndex + 1) % this.phases.length;
    }
    
    this.timerID = setTimeout(() => this.scheduler(), 25);
  }
}

export function useMetronome({ tempo, isActive }: MetronomeOptions) {
  const controllerRef = useRef<MetronomeController | null>(null);

  useEffect(() => {
    if (isActive) {
      if (!controllerRef.current) {
        controllerRef.current = new MetronomeController(tempo);
      }
      controllerRef.current.start();
    } else {
      controllerRef.current?.stop();
    }

    return () => {
      controllerRef.current?.stop();
    };
  }, [isActive, tempo]);

  return null;
}
