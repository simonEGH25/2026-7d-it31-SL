import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

export async function openDb(url = `file:${process.env.DATABASE_PATH ?? './data/app.db'}`) {
  if (url.startsWith('file:')) {
    mkdirSync(dirname(url.slice('file:'.length)), { recursive: true })
  }

  const db = drizzle(createClient({ url }))
  await migrate(db, { migrationsFolder: './drizzle' })
  return db
}
