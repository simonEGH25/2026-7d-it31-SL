import { eq } from 'drizzle-orm'
import type { Item } from '../shared/schemas'
import { items } from './db/schema'
import type { openDb } from './db'
import type { Store } from './store'

type Db = Awaited<ReturnType<typeof openDb>>

export async function createSqliteStore(db: Db, seed: Item[] = []): Promise<Store> {
  if ((await db.select().from(items)).length === 0 && seed.length > 0) {
    await db.insert(items).values(seed)
  }

  return {
    async list() {
      return db.select().from(items)
    },
    async create(input) {
      const [row] = await db
        .insert(items)
        .values({ ...input, done: false, createdAt: new Date().toISOString() })
        .returning()
      return row
    },
    async update(id, patch) {
      const [row] = await db.update(items).set(patch).where(eq(items.id, id)).returning()
      return row
    },
    async remove(id) {
      const rows = await db.delete(items).where(eq(items.id, id)).returning()
      return rows.length > 0
    },
  }
}
