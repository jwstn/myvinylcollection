# Mission: Idiomatic Effect, one real fix at a time

## Why
The user is a developer on the `myvinylcollection` app (React + TanStack Start + Effect). They keep hitting Effect code that works but "feels wrong" — muddled error channels, silently swallowed failures, misleading types. They want to stop hand-waving and start writing idiomatic Effect: honest types, correct modeling of expected vs unexpected outcomes, clean service boundaries — by fixing real issues in this codebase, one lesson at a time.

## Success looks like
- Spot a misused error channel (an expected state shipped as a `TaggedError`) and fix it with the right primitive (`Option`, `Either`, or a typed error).
- Read an `Effect<A, E, R>` signature and say what each channel means — and when `E` should be `never`.
- Turn a blanket `Effect.catch` into a narrow, deliberate recovery instead of a silent lie.
- Justify every claim against this repo's Effect version (`.opencode/references/effect-smol`) and nearby code, never from memory.

## Constraints
- One lesson = one real fix, small enough to finish in a single session.
- "Teach, then implement": each session produces a short lesson + a merged fix.
- Every Effect claim is verified against the effect-smol source or existing repo code.

## Out of scope
- Fibers and scheduling, React Server Components, RTK Query, database design. Adjacent, but not this mission — protect the zone of proximal development.
