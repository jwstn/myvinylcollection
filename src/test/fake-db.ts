import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type * as schema from "#/db/schema";

class Query<T> extends Promise<T> {
  leftJoin(): this {
    return this;
  }

  innerJoin(): this {
    return this;
  }

  where(): this {
    return this;
  }

  orderBy(): this {
    return this;
  }

  limit(): this {
    return this;
  }

  onConflictDoUpdate(): this {
    return this;
  }

  onConflictDoNothing(): this {
    return this;
  }

  returning(): this {
    return this;
  }
}

function query<T>(value: T | Error): Query<T> {
  return new Query((resolve, reject) => {
    if (value instanceof Error) {
      reject(value);
    } else {
      resolve(value);
    }
  });
}

export function transientError(message = "read ECONNRESET", code: string | null = "ECONNRESET"): Error {
  return Object.assign(new Error(message), code ? { code } : {});
}

export function fakeDb(options: { select: () => unknown; write?: () => unknown }): {
  db: PostgresJsDatabase<typeof schema>;
  selectCalls: () => number;
  writeCalls: () => number;
} {
  let selectCalls = 0;
  let writeCalls = 0;
  const write = options.write ?? (() => transientError());

  function countWrite(): unknown {
    writeCalls += 1;
    return query(write());
  }

  const db = {
    select() {
      return {
        from() {
          selectCalls += 1;
          return query(options.select());
        },
      };
    },
    insert() {
      return {
        values: countWrite,
      };
    },
    update() {
      return {
        set: countWrite,
      };
    },
    delete() {
      return {
        where: countWrite,
      };
    },
    async transaction(fn: (tx: unknown) => Promise<unknown>) {
      writeCalls += 1;
      return fn({
        insert: () => ({
          values: () => query(write()),
        }),
      });
    },
  };

  return {
    db: db as unknown as PostgresJsDatabase<typeof schema>,
    selectCalls: () => selectCalls,
    writeCalls: () => writeCalls,
  };
}
