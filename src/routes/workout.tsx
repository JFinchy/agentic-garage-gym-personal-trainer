import { createFileRoute } from '@tanstack/react-router';
import { useState, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { initializeWorkout, processSetFeedback } from '../utils/workout';
import { useMetronome } from '../utils/metronome';

export const Route = createFileRoute('/workout')({
  component: WorkoutComponent,
});

function WorkoutComponent() {
  const [focus, setFocus] = useState('Push Day');
  const [timeLimit, setTimeLimit] = useState(45);
  const [queue, setQueue] = useState<any[]>([]);
  const [currentState, setCurrentState] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isMetronomeEnabled, setIsMetronomeEnabled] = useState(false);

  const currentExercise = queue[currentIndex];

  useMetronome({
    tempo: currentExercise?.tempo || '2-1-1',
    isActive: isMetronomeEnabled && !!currentState,
  });

  const startWorkout = useMutation({
    mutationFn: initializeWorkout,
    onSuccess: (data) => {
      setQueue(data.queue);
      setCurrentState(data.state);
      setCurrentIndex(0);
      speak(`Starting ${focus}. First exercise is ${data.queue[0].exercise_name}. ${data.queue[0].target_reps} reps at ${data.queue[0].weight} pounds.`);
    },
  });

  const sendFeedback = useMutation({
    mutationFn: processSetFeedback,
    onSuccess: (data) => {
      // In a real app, the graph might update the queue
      setQueue(data.queue || queue);
      setCurrentState(data.state);
      const nextIndex = currentIndex + 1;
      if (nextIndex < queue.length) {
        setCurrentIndex(nextIndex);
        speak(`Next is ${queue[nextIndex].exercise_name}.`);
      } else {
        speak("Workout complete! Great job in the garage today.");
      }
    },
  });

  function speak(text: string) {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  }

  function toggleListening() {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log('Result:', transcript);
      sendFeedback.mutate({ data: { transcript, currentState } });
    };

    recognition.start();
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-slate-50 min-h-screen">
      <h1 className="text-3xl font-black mb-8 tracking-tighter uppercase italic">GarageGraph</h1>
      
      {!currentState ? (
        <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Session Focus</label>
            <input 
              type="text" 
              className="border-2 border-slate-100 rounded-xl p-3 w-full focus:border-blue-500 outline-none transition-colors" 
              value={focus} 
              onChange={(e) => setFocus(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Time Available (mins)</label>
            <input 
              type="number" 
              className="border-2 border-slate-100 rounded-xl p-3 w-full focus:border-blue-500 outline-none transition-colors" 
              value={timeLimit} 
              onChange={(e) => setTimeLimit(parseInt(e.target.value))} 
            />
          </div>
          <button 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]" 
            onClick={() => startWorkout.mutate({ data: { focus, timeLimit } })}
            disabled={startWorkout.isPending}
          >
            {startWorkout.isPending ? 'CONSULTING NIPPARD...' : 'INITIALIZE SESSION'}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600" />
            <span className="block text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">Current Set</span>
            <h2 className="text-4xl font-black text-slate-900 leading-tight mb-4">{currentExercise.exercise_name}</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">Target Reps</span>
                <span className="text-2xl font-black">{currentExercise.target_reps}</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">Weight</span>
                <span className="text-2xl font-black">{currentExercise.weight} <span className="text-sm font-normal text-slate-400">lbs</span></span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-slate-500">Tempo: {currentExercise.tempo}</span>
              </div>
              <button 
                onClick={() => setIsMetronomeEnabled(!isMetronomeEnabled)}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${isMetronomeEnabled ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}
              >
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
                </svg>
                {isMetronomeEnabled ? 'Metronome ON' : 'Metronome OFF'}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <button 
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl ${isListening ? 'bg-red-500 scale-110 shadow-red-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'}`}
              onClick={toggleListening}
              disabled={sendFeedback.isPending}
            >
              {isListening ? (
                <div className="flex gap-1">
                  <div className="w-1.5 h-4 bg-white rounded-full animate-bounce" />
                  <div className="w-1.5 h-6 bg-white rounded-full animate-bounce [animation-delay:0.1s]" />
                  <div className="w-1.5 h-4 bg-white rounded-full animate-bounce [animation-delay:0.2s]" />
                </div>
              ) : (
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </button>
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              {isListening ? 'Listening...' : 'Tap to log set'}
            </span>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Up Next</h3>
            {queue.slice(currentIndex + 1).map((item, i) => (
              <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 flex justify-between items-center opacity-60">
                <span className="font-bold text-slate-700">{item.exercise_name}</span>
                <span className="text-sm text-slate-400">{item.target_reps} reps</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
