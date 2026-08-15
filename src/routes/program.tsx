import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getProgramState, saveEquipmentProfile, refineProgram, confirmProgram } from '../utils/program';
import { useSpeechInput } from '../utils/useSpeechInput';
import type { ProgramProposal } from '../api/programs';
import type { ProgramChatTurn } from '../api/programPlanner';

export const Route = createFileRoute('/program')({
  component: ProgramComponent,
});

const EQUIPMENT_OPTIONS = [
  'barbell',
  'squat rack',
  'cable pulley',
  'MX100 dumbbells',
  'pull-up bar',
  'resistance bands',
  'bench',
  'kettlebells',
];

function ProgramComponent() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['programState'], queryFn: () => getProgramState() });

  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [otherEquipment, setOtherEquipment] = useState('');

  const [proposal, setProposal] = useState<ProgramProposal | null>(null);
  const [history, setHistory] = useState<ProgramChatTurn[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [hasRequestedInitialProposal, setHasRequestedInitialProposal] = useState(false);

  const saveProfileMutation = useMutation({
    mutationFn: saveEquipmentProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['programState'] }),
  });

  const refineMutation = useMutation({
    mutationFn: refineProgram,
    onSuccess: (result, variables) => {
      setProposal(result);
      setHistory((h) => [
        ...h,
        { role: 'user' as const, content: variables.data.latestUserMessage },
        { role: 'assistant' as const, content: result.assistantMessage },
      ]);
      setChatInput('');
    },
  });

  const confirmMutation = useMutation({
    mutationFn: confirmProgram,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['programState'] }),
  });

  const { isListening, toggleListening } = useSpeechInput((transcript) => sendRefinement(transcript));

  function sendRefinement(message: string) {
    if (!data) return;
    refineMutation.mutate({
      data: {
        equipment: data.profile?.equipment || [],
        history,
        latestUserMessage: message,
      },
    });
  }

  // Kick off the first proposal automatically once a profile exists and no program is active yet.
  useEffect(() => {
    if (data?.profile && !data.activeProgram && !proposal && !hasRequestedInitialProposal && !refineMutation.isPending) {
      setHasRequestedInitialProposal(true);
      sendRefinement("I'd like to start a new training program.");
    }
  }, [data, proposal, hasRequestedInitialProposal, refineMutation.isPending]);

  function toggleEquipment(item: string) {
    setSelectedEquipment((prev) => (prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]));
  }

  function submitEquipment() {
    const equipment = [...selectedEquipment, ...(otherEquipment.trim() ? [otherEquipment.trim()] : [])];
    saveProfileMutation.mutate({ data: { equipment } });
  }

  if (isLoading || !data) {
    return <div className="max-w-md mx-auto p-6 text-slate-900">Loading...</div>;
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-slate-50 text-slate-900 min-h-screen">
      <h1 className="text-3xl font-black mb-8 tracking-tighter uppercase italic">Your Program</h1>

      {!data.profile ? (
        <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm text-slate-500">What equipment do you have in your garage?</p>
          <div className="grid grid-cols-2 gap-2">
            {EQUIPMENT_OPTIONS.map((item) => (
              <button
                key={item}
                onClick={() => toggleEquipment(item)}
                className={`text-left px-3 py-2 rounded-xl border-2 text-sm font-medium transition-colors ${
                  selectedEquipment.includes(item) ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 text-slate-600'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Other equipment</label>
            <input
              type="text"
              className="border-2 border-slate-100 rounded-xl p-3 w-full focus:border-blue-500 outline-none transition-colors"
              value={otherEquipment}
              onChange={(e) => setOtherEquipment(e.target.value)}
              placeholder="e.g. jump rope"
            />
          </div>
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
            onClick={submitEquipment}
            disabled={saveProfileMutation.isPending || selectedEquipment.length === 0}
          >
            {saveProfileMutation.isPending ? 'SAVING...' : 'SAVE EQUIPMENT'}
          </button>
        </div>
      ) : !data.activeProgram ? (
        <div className="space-y-6">
          {proposal && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <span className="block text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">Proposed Program</span>
              <h2 className="text-2xl font-black mb-2">{proposal.name}</h2>
              <p className="text-sm text-slate-600 mb-4">{proposal.focusSummary}</p>
              <p className="text-xs text-slate-400 mb-4">
                {proposal.durationWeeks} weeks &middot; {proposal.daysPerWeek}x/week
              </p>
              <div className="space-y-2">
                {proposal.weeklyStructure.map((day) => (
                  <div key={day.dayNumber} className="flex justify-between text-sm bg-slate-50 rounded-lg px-3 py-2">
                    <span className="font-medium">Day {day.dayNumber}</span>
                    <span className="text-slate-600">{day.focus}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {history.map((turn, i) => (
              <div
                key={i}
                className={`text-sm px-4 py-2 rounded-2xl max-w-[85%] ${
                  turn.role === 'user' ? 'bg-blue-600 text-white ml-auto' : 'bg-white border border-slate-200 mr-auto'
                }`}
              >
                {turn.content}
              </div>
            ))}
            {refineMutation.isPending && <div className="text-sm text-slate-400">Thinking...</div>}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              className="border-2 border-slate-100 rounded-xl p-3 flex-1 focus:border-blue-500 outline-none transition-colors"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && chatInput.trim()) sendRefinement(chatInput.trim());
              }}
              placeholder="e.g. swap leg day for an upper day"
            />
            <button
              onClick={() => chatInput.trim() && sendRefinement(chatInput.trim())}
              disabled={refineMutation.isPending || !chatInput.trim()}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm"
            >
              Send
            </button>
            <button
              onClick={toggleListening}
              className={`px-4 py-2 rounded-xl font-bold text-sm ${isListening ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {isListening ? 'Listening...' : 'Mic'}
            </button>
          </div>

          {proposal && (
            <button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
              onClick={() => confirmMutation.mutate({ data: { proposal } })}
              disabled={confirmMutation.isPending}
            >
              {confirmMutation.isPending ? 'STARTING...' : 'START THIS PROGRAM'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-black mb-1">{data.activeProgram.name}</h2>
            <p className="text-sm text-slate-500 mb-4">{data.activeProgram.focus_summary}</p>
            {data.nextProgramDay && (
              <Link
                to="/workout"
                search={{ programDayId: data.nextProgramDay.id }}
                className="block text-center w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
              >
                START TODAY'S SESSION: {data.nextProgramDay.focus}
              </Link>
            )}
          </div>

          <div className="space-y-2">
            {data.calendar.map((day) => (
              <div
                key={day.id}
                className={`flex justify-between items-center px-4 py-3 rounded-xl border ${
                  day.displayStatus === 'completed'
                    ? 'bg-green-50 border-green-200'
                    : day.displayStatus === 'missed'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-white border-slate-100'
                }`}
              >
                <div>
                  <span className="block text-xs text-slate-400">{day.scheduled_date}</span>
                  <span className="font-bold text-slate-700">{day.focus}</span>
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{day.displayStatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
