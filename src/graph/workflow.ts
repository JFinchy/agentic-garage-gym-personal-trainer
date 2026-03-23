import { StateGraph, START, END } from "@langchain/langgraph";
import { WorkoutState } from "./state";
import { routineGeneratorNode, feedbackNode } from "./nodes";

function router(state: typeof WorkoutState.State) {
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage?.content?.toString().toLowerCase().includes('done')) {
    return 'feedback_processor';
  }
  return 'routine_generator';
}

const workflow = new StateGraph(WorkoutState)
  .addNode("routine_generator", routineGeneratorNode)
  .addNode("feedback_processor", feedbackNode)
  .addConditionalEdges(START, router)
  .addEdge("routine_generator", END)
  .addEdge("feedback_processor", END);

export const graph = workflow.compile();
