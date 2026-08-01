import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import { effectRuntimeMiddleware } from "#/middleware/effect";
import { AuthService } from "#/services/auth";

export const getSessionFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const session = yield* authService.getSession(getRequestHeaders());
        return Option.getOrNull(session);
      }),
    );
  });
