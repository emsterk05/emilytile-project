import { generateText, stepCountIs } from "ai"
import { openai } from "@ai-sdk/openai"

import { lookupOrder, searchKnowledgeBase } from "./tools"

export interface AssistantReply {
  /** Content parts the chat UI renders as the assistant's message bubble. */
  parts: unknown[]
  /** Plain-text fallback for notifications and logging. */
  text: string
}

const SYSTEM_PROMPT = [
  "You are Acme's customer support agent.",
  "Use the tools to look up orders and help-center articles before answering.",
  "Answer concisely and only with information you have verified via tools.",
].join(" ")

/**
 * Handles a single support turn. The model may take several tool steps
 * (look up the order, search the KB) before producing its final reply; we
 * return that reply so the chat UI can render it in the customer's thread.
 */
export async function runSupportTurn(userMessage: string): Promise<AssistantReply> {
  const result = await generateText({
    model: openai("gpt-4o"),
    system: SYSTEM_PROMPT,
    tools: { lookupOrder, searchKnowledgeBase },
    stopWhen: stepCountIs(5),
    prompt: userMessage,
  })

  // Render the assistant's answer to the customer.
  return { parts: result.content, text: result.text }
}
