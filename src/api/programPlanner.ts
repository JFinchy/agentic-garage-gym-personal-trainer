import { z } from 'zod';
import { createChatModel } from '../llm/provider';
import { queryPrinciples } from '../rag/retrieval';

const ProgramProposalSchema = z.object({
  name: z.string().describe("Short name for the program, e.g. '4-Week Garage Hypertrophy Split'."),
  focusSummary: z.string().describe('1-2 sentence summary of the training approach and split.'),
  durationWeeks: z.number().describe('Total program length in weeks.'),
  daysPerWeek: z.number().describe('Number of training days per week.'),
  weeklyStructure: z
    .array(
      z.object({
        dayNumber: z.number().describe('Day number within the week (1-indexed).'),
        focus: z.string().describe("Focus for this day, e.g. 'Push', 'Pull', 'Legs'."),
      })
    )
    .describe('One entry per training day in a single week; the same structure repeats every week of the program.'),
  assistantMessage: z.string().describe('A short, conversational explanation of this proposal or what changed, to show the user in the chat.'),
});

export type ProgramProposal = z.infer<typeof ProgramProposalSchema>;

const programPlannerLlm = createChatModel().withStructuredOutput(ProgramProposalSchema);

export interface ProgramChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export async function proposeProgram({
  equipment,
  history,
  latestUserMessage,
}: {
  equipment: string[];
  history: ProgramChatTurn[];
  latestUserMessage: string;
}): Promise<ProgramProposal> {
  const principles = await queryPrinciples(latestUserMessage);
  const principlesText = principles.map((p) => p.pageContent).join('\n\n');
  const historyText = history.map((t) => `${t.role === 'user' ? 'User' : 'Coach'}: ${t.content}`).join('\n');

  const prompt =
    `You are designing a multi-week hypertrophy training program for a home garage gym.\n\n` +
    `Available equipment: ${equipment.length > 0 ? equipment.join(', ') : 'none specified'}\n\n` +
    `Base the program's split, exercise direction, and structure on these training principles:\n${principlesText}\n\n` +
    (historyText ? `Conversation so far:\n${historyText}\n\n` : '') +
    `Latest user message: "${latestUserMessage}"\n\n` +
    `Propose (or revise, if this is a refinement of an earlier proposal in the conversation) a complete program: ` +
    `a name, a short summary, total duration in weeks, training days per week, and the weekly structure ` +
    `(one focus per training day, repeated every week). Also include a short, friendly assistantMessage explaining ` +
    `the proposal, or what you changed based on the user's latest feedback.`;

  return programPlannerLlm.invoke(prompt);
}
