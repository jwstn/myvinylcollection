import { Cause, Effect, Exit, type Layer } from "effect";
import { it as vitestIt } from "vitest";

export function testEffect<R>(
  layer: Layer.Layer<R>,
): <A, E>(name: string, self: Effect.Effect<A, E, R>) => void {
  return (name, self) =>
    vitestIt(name, async () => {
      const exit = await Effect.runPromiseExit(
        Effect.scoped(self.pipe(Effect.provide(layer))),
      );
      if (Exit.isFailure(exit)) {
        const errors = Cause.prettyErrors(exit.cause);
        for (const error of errors) {
          console.error(error);
        }
        throw new Error(
          `Effect test failed:\n${errors.map((e) => e.message).join("\n")}`,
        );
      }
    });
}
