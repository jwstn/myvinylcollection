import { Data, Effect } from "effect"
import * as Context from "effect/Context"

export class UnauthorizedError extends Data.TaggedError("UnauthorizedError")<{
  message: string
}> {}

export interface Interface {
  readonly getSession: () => Effect.Effect<
    { user: { id: string; name: string; email: string } },
    UnauthorizedError
  >
}

export class SessionService extends Context.Service<
  SessionService,
  Interface
>()("SessionService") {}
