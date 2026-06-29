// Minimal data-access stub for the support-agent example.

export interface OrderItem {
  sku: string
  name: string
  qty: number
}

export interface Order {
  id: string
  status: "processing" | "shipped" | "delivered" | "cancelled"
  items: OrderItem[]
}

export interface Article {
  title: string
  url: string
  excerpt: string
}

export const db = {
  orders: {
    async findById(id: string): Promise<Order | null> {
      // Replaced by the real ORM in production.
      return { id, status: "shipped", items: [{ sku: "ACME-1", name: "Widget", qty: 1 }] }
    },
  },
  articles: {
    async search(query: string, opts: { limit: number }): Promise<Article[]> {
      return [{ title: `Help: ${query}`, url: "https://help.acme.test/a/1", excerpt: "..." }].slice(
        0,
        opts.limit,
      )
    },
  },
}
