import { Annotation, MessagesAnnotation } from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";

export const WorkoutState = Annotation.Root({
  environment: Annotation<any>({
    reducer: (x, y) => y ?? x,
    default: () => ({
      equipment: ["barbell", "squat rack", "cable pulley", "MX100 dumbbells"],
    }),
  }),
  timeRemaining: Annotation<number>({ reducer: (x, y) => y ?? x, default: () => 45 }),
  workoutQueue: Annotation<any[]>({ reducer: (x, y) => y ?? x, default: () => [] }),
  programDayId: Annotation<number | null>({ reducer: (x, y) => y ?? x, default: () => null }),
  weeklyVolume: Annotation<Record<string, number>>({ reducer: (x, y) => y ?? x, default: () => ({}) }),
  messages: MessagesAnnotation.spec.messages,
});
