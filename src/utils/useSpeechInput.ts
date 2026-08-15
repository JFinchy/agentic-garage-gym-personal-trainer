import { useState } from 'react';

// One recognized utterance = one submitted turn, immediately passed to onResult.
export function useSpeechInput(onResult: (transcript: string) => void) {
  const [isListening, setIsListening] = useState(false);

  function toggleListening() {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    recognition.start();
  }

  return { isListening, toggleListening };
}
