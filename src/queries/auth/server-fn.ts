import { authEffectRuntimeMiddleware } from "#/middleware/effect"
import { AuthenticationService } from "#/services/authentication"

import { createServerFn } from "@tanstack/react-start"
import * as Effect from "effect/Effect"
import { z } from "zod"

const SignInUserSchema = z.object({
  email: z.email(),
  password: z.string(),
})

export const signInUser = createServerFn({ method: "GET" })
  .middleware([authEffectRuntimeMiddleware])
  .validator(SignInUserSchema)
  .handler(async ({ data, context }) => {
    await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthenticationService
        return yield* authService.signIn(data.email, data.password)
      })
    )
  })

const SignUpUserSchema = z.object({
  username: z.string(),
  email: z.email(),
  password: z.string(),
})

export const signUpUser = createServerFn({ method: "GET" })
  .middleware([authEffectRuntimeMiddleware])
  .validator(SignUpUserSchema)
  .handler(async ({ data, context }) => {
    await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthenticationService
        return yield* authService.signUp(
          data.username,
          data.email,
          data.password
        )
      })
    )
  })

export const signOutUser = createServerFn({ method: "GET" })
  .middleware([authEffectRuntimeMiddleware])
  .handler(async ({ context }) => {
    await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthenticationService
        yield* authService.signOut()
      })
    )
  })
