import { authEffectRuntimeMiddleware } from "#/middleware/effect"
import { SessionService } from "#/services/session"
import { createServerFn } from "@tanstack/react-start"
import * as Effect from "effect/Effect"

export const getSessionFn = createServerFn({ method: "GET" })
  .middleware([authEffectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const sessionServer = yield* SessionService
        return yield* sessionServer.getSession()
      })
    )
  })
