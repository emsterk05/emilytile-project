import { AblyAiTransport } from "@ably-labs/ai-transport";
import type { View, Run } from "@ably-labs/ai-transport";

const TURNS_TO_LOAD = 20;

export interface ConversationTurn {
  runId: string;
  role: "user" | "assistant";
  text: string;
  createdAt: number;
}

/**
 * Opens a view on the conversation channel and back-fills the most recent
 * conversation turns so the UI can render scrollback before live updates begin.
 */
export async function loadRecentTurns(
  transport: AblyAiTransport,
  conversationId: string,
): Promise<ConversationTurn[]> {
  const view: View = await transport.attachView(conversationId);

  // Pull the last N turns of history so the user sees prior context.
  await view.loadOlder(TURNS_TO_LOAD);

  const runs: Run[] = view.runs;
  return runs.map((run) => ({
    runId: run.id,
    role: run.role,
    text: run.messages.map((m) => m.content).join("\n"),
    createdAt: run.timestamp,
  }));
}

export async function summarizeContext(
  transport: AblyAiTransport,
  conversationId: string,
): Promise<string> {
  const turns = await loadRecentTurns(transport, conversationId);
  return turns
    .map((t) => `${t.role}: ${t.text}`)
    .join("\n---\n");
}
