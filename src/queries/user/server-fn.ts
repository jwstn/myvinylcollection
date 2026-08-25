import { createServerFn } from "@tanstack/react-start";
import * as Effect from "effect/Effect";
import * as z from "zod";
import { effectRuntimeMiddleware } from "#/middleware/effect";
import { UserService } from "#/services/user";

const GetUserSchema = z.object({
  username: z.string(),
});

export const getUserFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const userService = yield* UserService;
        return yield* userService.getUser(data.username);
      }),
    );
  });

export const getUsesrFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const userService = yield* UserService;
        return yield* userService.getUsers();
      }),
    );
  });

const UpdateUserSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string(),
  image: z.string(),
});

export const updateUserFn = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator(UpdateUserSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const userService = yield* UserService;
        return yield* userService.updateUser(data.id, data.username, data.email, data.image);
      }),
    );
  });
