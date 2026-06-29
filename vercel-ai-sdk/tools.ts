import { tool } from "ai"
import { z } from "zod"

import { db } from "./lib/db"

/** Looks up an order by id for the support agent. */
export const lookupOrder = tool({
  description: "Look up an order by its id and return status and line items.",
  inputSchema: z.object({ orderId: z.string() }),
  execute: async ({ orderId }) => {
    const order = await db.orders.findById(orderId)
    if (!order) return { found: false as const }
    return {
      found: true as const,
      status: order.status,
      items: order.items.map((i) => ({ sku: i.sku, name: i.name, qty: i.qty })),
    }
  },
})

/** Searches the help-center articles to ground the agent's answer. */
export const searchKnowledgeBase = tool({
  description: "Search help-center articles relevant to the customer's question.",
  inputSchema: z.object({ query: z.string() }),
  execute: async ({ query }) => {
    const articles = await db.articles.search(query, { limit: 3 })
    return articles.map((a) => ({ title: a.title, url: a.url, excerpt: a.excerpt }))
  },
})
