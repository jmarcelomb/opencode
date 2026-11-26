import { Effect } from "effect"
import { sql } from "drizzle-orm"
import type { DatabaseMigration } from "../migration.js"

const migration: DatabaseMigration.Migration = {
  id: "20261126143000_drop_v1_legacy_tables",
  up(tx) {
    return Effect.gen(function* () {
      // The V1 store stopped being written when the event-sourced v2 schema took over and the v1-v2 import
      // projected its data into session_v2/session_message/session_part (up to the deltas the import records as
      // warnings), so these tables are dead weight measured in gigabytes. The rename path of
      // 20260804233008_loose_psylocke already moved its history before deleting the old session table, so any
      // of the five can survive alone: legacy tables without `session` can never import later (the import gates
      // on the session table), while tables with `session` guard on the import's completion state, because the
      // import runs after migrations at server start and a fresh bootstrap never executes this migration at all.
      const legacy = yield* tx.all<{ name: string }>(
        sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('session', 'message', 'part', 'todo', 'session_share')`,
      )
      if (legacy.length === 0) return
      let imported = true
      if (legacy.some((row) => row.name === "session")) {
        const kvTable = yield* tx.get<{ name: string }>(sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'kv'`)
        imported =
          kvTable !== undefined &&
          (yield* tx.get<{ phase: string }>(sql`
            SELECT json_extract(value, '$.phase') AS phase
            FROM kv
            WHERE key = 'migration.v1-v2' AND json_valid(value) AND json_extract(value, '$.phase') = 'completed'
          `)) !== undefined
      }
      if (!imported) {
        yield* Effect.logWarning(
          "keeping the V1 store tables because the v1-v2 import has not completed. This migration does not retry once journaled: after the import completes, drop session, message, part, todo, and session_share by hand",
          { migration: "20261126143000_drop_v1_legacy_tables" },
        )
        return
      }
      // Children before parents: DROP runs an implicit DELETE FROM, which enforces live foreign keys.
      yield* tx.run(`DROP TABLE IF EXISTS \`part\`;`)
      yield* tx.run(`DROP TABLE IF EXISTS \`message\`;`)
      yield* tx.run(`DROP TABLE IF EXISTS \`todo\`;`)
      yield* tx.run(`DROP TABLE IF EXISTS \`session_share\`;`)
      yield* tx.run(`DROP TABLE IF EXISTS \`session\`;`)
    })
  },
}

export default migration
