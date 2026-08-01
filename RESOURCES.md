# Effect Resources

## Knowledge

- [Effect: "Two Types of Errors"](https://effect.website/docs/error-management/two-error-types/)
  The core split: expected (typed, in the `E` channel, part of the domain) vs unexpected (defects, outside the type). Use for: any decision about where a failure belongs.
- [Effect: "Unexpected Errors"](https://effect.website/docs/error-management/unexpected-errors/)
  Defects, `Effect.die`, `catchAllDefect`. Use for: distinguishing real bugs from recoverable domain failures.
- [Effect Option module — effect-smol source](.opencode/references/effect-smol/packages/effect/src/Option.ts)
  The repo's source of truth for `fromNullishOr`, `match`, `getOrNull`, `isSome`/`isNone`. Use for: verifying any Option API before using it.
- [Ethan Niser: "Effect Best Practices"](https://ethanniser.dev/blog/effect-best-practices/)
  Covers the `Effect.catch`-swallows-errors trap and the `Option`-is-always-truthy trap. Use for: common anti-patterns that look like working code.
- [Better Auth: Session Management](https://better-auth.com/docs/concepts/session-management)
  `auth.api.getSession` returns `Session | null`; `null` is the normal "not logged in" signal, not an error. Use for: the library contract this codebase wraps.
- [Better Auth FAQ: "getSession not working"](https://www.better-auth.com/docs/reference/faq)
  Community-documented failure modes where `getSession` returns `null` for config reasons. Use for: debugging why a session lookup genuinely fails.

## Wisdom (Communities)

- [Effect Discord](https://discord.gg/effect-ts)
  Official community; high signal on idiomatic modeling questions. Use for: "is this idiomatic?" sanity checks and design discussions.
- [Better Auth GitHub Discussions](https://github.com/better-auth/better-auth/discussions)
  Library maintainers + active users. Use for: library-contract questions (cookies, session caching) that no repo pattern answers.

## Gaps

- No repo-internal doc on this codebase's error-modeling conventions (where services put `TaggedError`s vs values). A `reference/` sheet is filling this — candidates for future lessons.
