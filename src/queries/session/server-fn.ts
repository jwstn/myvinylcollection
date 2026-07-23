import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import * as Effect from "effect/Effect";
import { effectRuntimeMiddleware } from "#/middleware/effect";
import { AuthService } from "#/services/auth";

export const getSessionFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        return yield* authService.getSession(getRequestHeaders());
      }),
    );
  });
