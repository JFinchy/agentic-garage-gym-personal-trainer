import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MetronomeController } from './metronome';

class MockAudioContext {
  currentTime = 0;
  state = 'suspended';
  resume = vi.fn().mockResolvedValue(undefined);
  createOscillator = vi.fn().mockReturnValue({
    frequency: { value: 0 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  });
  createGain = vi.fn().mockReturnValue({
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  });
  destination = {};
}

vi.stubGlobal('AudioContext', MockAudioContext);
vi.stubGlobal('window', { AudioContext: MockAudioContext });

describe('MetronomeController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  it('should initialize with correct phases', () => {
    const controller = new MetronomeController('2-1-1');
    expect((controller as any).phases).toEqual([2, 1, 1]);
  });

  it('should play first tone immediately on start', () => {
    const controller = new MetronomeController('2-1-1');
    controller.start();
    
    const audioContext = (controller as any).audioContext;
    expect(audioContext.createOscillator).toHaveBeenCalled();
    expect(audioContext.createOscillator().start).toHaveBeenCalledWith(0);
  });

  it('should schedule next tone after phase duration', () => {
    const controller = new MetronomeController('2-1-1');
    controller.start();
    
    const audioContext = (controller as any).audioContext;
    
    // Initially schedules T=0
    expect(audioContext.createOscillator().start).toHaveBeenCalledWith(0);
    
    // Advance time slightly less than 2s
    audioContext.currentTime = 1.95;
    vi.advanceTimersByTime(100); // Trigger scheduler loop
    
    // Should have scheduled T=2
    expect(audioContext.createOscillator().start).toHaveBeenCalledWith(2);
  });
});
