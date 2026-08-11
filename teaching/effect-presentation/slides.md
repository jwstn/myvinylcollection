---
theme: bricks
title: Why Effect
info: |
  Why Effect — TypeScript types your data. Effect types your program.
class: text-left
mdc: true
transition: slide-up
layout: cover
---

# Why Effect

TypeScript types your **data**. Effect types your **program**.

---
layout: section
---

# What I'm going to talk about today

::right::

- Five problems plain TypeScript can't solve well — and what Effect does about them.

- *this is not a pitch, just a comparison


---

# The premise

TypeScript is brilliant at one thing: describing **data shapes**.

```ts
interface Vinyl {
  id: string
  title: string
  artist: string
}

// -> Promise<Vinyl | undefined>
const byId = (id: string) => ...
```

But a real program is more than shapes — it's **failure, retries, dependencies, cleanup, concurrency, time**.

TypeScript is silent about all of it. Effect makes the type system describe the **whole program**.

<!--
- generic types helfen auch nicht zu 100%
-->

---
layout: section
---

# The five things plain TypeScript is bad at


::right::
1. **Failure** — `throw` is invisible to the compiler
2. **Time & retries** — you re-implement them by hand, every project
3. **Dependencies** — not expressible in the type system
4. **Cleanup** — `try/finally`, and trust the developer
5. **Concurrency** — the wild west

Each one gets the same treatment: *the pain in TS* → *what Effect does*.

---

# 1 · Failure

```ts
// -> Promise<Receipt>
async function chargeCard(user: User, amount: number) {
  const res = await fetch("/charge", { /* ... */ })
  if (!res.ok) throw new Error("charge failed") // what failed? why? who knows
  return res.json()
}
```

- `throw` is **invisible to the type checker** — nothing forces the caller to handle it
- Errors **unwind** — they can't be composed, retried, or recovered elegantly
- `try/catch` **scatters** control flow through your business logic
- You find out what can fail at **2am in the logs**, not at compile time

---
layout: items
cols: 2
class: text-left! grid-cols-2
---

# 1 · What Effect does: errors become values

::items::

```ts
class ChargeError extends Data.TaggedError("ChargeError")<{...}> {}
class UserNotFound extends Data.TaggedError("UserNotFound")<{...}> {}
const charge = (user: User, amount: number) =>   Effect.gen(function* () {...})
// the CALLER sees the exact error union — the compiler forces a decision:
// -> Effect<Receipt, ChargeError | UserNotFound, CardProcessor>
const checkout = Effect.fnUntraced((user: User, amount: number) => 
    Effect.gen(function* () {
        yield* charge(user, amount).pipe(
            Effect.catchTag("ChargeError", (err) =>
                Effect.fail(new ChargeError({... })),
            ),
            Effect.catchTag("UserNotFound", () =>
                Effect.fail(new UserNotFound({ ... })),
            ),
        )
    )
)    
```

- **The compiler knows** every error `charge` can produce — and refuses to let you ignore it
- `Effect.catchTag("...")` matches errors by `_tag` — no `instanceof` chains, and the compiler tells you if a tag is unhandled


<!--
- The two error classes are `Data.TaggedError` — they carry a `_tag` field that lets
  Effect tell them apart at runtime (and in the compiler).
- Look at the CALLER: `charge` promises a `ChargeError | UserNotFound` union, so
  `checkout` is forced to handle both before the effect type allows it to return.
- The compiler checks exhaustively: add a third error to `charge`, and `checkout`
  stops compiling until you handle it. With `instanceof` nothing would change.
-->


---
layout: items
cols: 2
class: text-left!
---

# 1 · What Effect does: errors become values

::items::

```ts
class ChargeError extends Data.TaggedError("ChargeError")<{...}> {}
class UserNotFound extends Data.TaggedError("UserNotFound")<{...}> {}
const charge = (user: User, amount: number) =>   Effect.gen(function* () {...})
// the CALLER sees the exact error union — the compiler forces a decision:
// -> Effect<Receipt, ChargeError | UserNotFound, CardProcessor>
const checkout = Effect.fnUntraced((user: User, amount: number) => 
    Effect.gen(function* () {
        yield* charge(user, amount).pipe(
            Effect.catchTag("ChargeError", (err) =>
                Effect.fail(new ChargeError({... })),
            ),
            Effect.catchTag("UserNotFound", () =>
                Effect.fail(new UserNotFound({ ... })),
            ),
        )
    )
)    
```

- Errors are **data** → they can be `retry`ed, `timeout`ed, logged, serialized
- No `try/catch` anywhere — failure is just a value flowing through the type

---

# 2 · Time & retries


```ts
// hand-rolled: timeout + retry + backoff, rebuilt (badly) in every project:
// -> Promise<string>
async function fetchWithRetry(url: string) {
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController()   // 1. timeout wiring, per attempt
    const timer = setTimeout(() => controller.abort(), 5_000)
    try {
      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)
      if (res.ok) return await res.text()
    } catch {
      // 2. this catches the abort TOO — a timeout looks like a failure
    }
    await sleep(100 * 2 ** attempt)            // 3. backoff: 100ms, 200ms, 400ms...
  }
}
```

- `Promise` has **no timeout, no retry, no backoff** — those are yours to write
- The backoff (`100 * 2 ** attempt`) doubles on each try — and nothing stops this loop from going **forever**

<!--
Walk the loop with the presenter:
- the backoff is "100ms × 2^attempt": 100ms, 200ms, 400ms, 800ms — it doubles each retry.
- the loop has NO upper bound on attempts: if the server stays down, this retries
  forever, sleeping longer and longer between tries.
- the catch() also swallows the AbortController's abort(): a timeout and a real
  failure are indistinguishable here — you can't even decide whether to retry.
- if fetch() throws before clearTimeout runs, the timer leaks.
Each of these is a real production bug, and the plain-TS version can't tell you
any of them exist.
-->

---

# 2 · Time & retries

```ts
// hand-rolled: timeout + retry + backoff, rebuilt (badly) in every project:
// -> Promise<string>
async function fetchWithRetry(url: string) {
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController()   // 1. timeout wiring, per attempt
    const timer = setTimeout(() => controller.abort(), 5_000)
    try {
      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)
      if (res.ok) return await res.text()
    } catch {
      // 2. this catches the abort TOO — a timeout looks like a failure
    }
    await sleep(100 * 2 ** attempt)            // 3. backoff: 100ms, 200ms, 400ms...
  }
}
```

- The `catch` swallows **both** real errors and our own `abort` — you can't tell them apart
- None of it composes — want "timeout the whole retry loop"? Rewrite it

<!--
Walk the loop with the presenter:
- the backoff is "100ms × 2^attempt": 100ms, 200ms, 400ms, 800ms — it doubles each retry.
- the loop has NO upper bound on attempts: if the server stays down, this retries
  forever, sleeping longer and longer between tries.
- the catch() also swallows the AbortController's abort(): a timeout and a real
  failure are indistinguishable here — you can't even decide whether to retry.
- if fetch() throws before clearTimeout runs, the timer leaks.
Each of these is a real production bug, and the plain-TS version can't tell you
any of them exist.
-->


---

# 2 · What Effect does: time is a combinator


```ts
// -> Effect<string>
const getPage = Effect.tryPromise(() => fetch(url).then((r) => r.text()))
// exponential backoff — capped: 100ms, 200ms, 400ms, max 3 retries
const schedule = Schedule.max([
  Schedule.exponential("100 millis"),
  Schedule.recurs(3),
])
// the attempts: 1 call + 3 retries, backoff between each:
//   req1 ─[≤5s]─✗ ─100ms→ req2 ─[≤5s]─✗ ─200ms→ req3 ─[≤5s]─✗ ─400ms→ req4 ─[≤5s]─✗ give up
//   └─────────────────────────────── whole loop capped at 15s ───────────────────────────────┘
const robust = getPage.pipe(
  Effect.timeout("5 seconds"),  // cap EACH attempt at 5s
  Effect.retry(schedule),       // retry max 3×, with backoff
  Effect.timeout("15 seconds"), // cap the WHOLE retry loop at 15s
)
```

- Timeouts, retries, backoff, and repetition are **composable primitives**
- `Schedule.exponential` alone retries **forever** — `Schedule.recurs(3)` puts a cap on it

<!--
Answer the two questions this slide raises:
- "Does it retry forever?" — Schedule.exponential alone WOULD retry forever. We cap it
  with Schedule.recurs(3): at most 3 retries, even though the backoff keeps growing.
  Schedule.max means "both constraints must hold" (never more than 3, never skip the
  growing delay).
- "Why two timeouts?" — the inner Effect.timeout("5 seconds") caps ONE attempt: a
  request that hangs 5s is aborted and becomes retry material. The outer
  Effect.timeout("15 seconds") caps the ENTIRE sequence, wall-clock, including the
  backoff sleeps. It's a RACE: whichever constraint is hit first wins.
  - If the schedule burns its 3 retries before 15s → the effect fails with the last error.
  - If 15s comes first → the effect is interrupted and the schedule is abandoned
    mid-flight (it does NOT get to finish its remaining attempts). Worst case the
    sequence needs 4 × 5s + (0.1 + 0.2 + 0.4)s = 20.7s, so the cap fires first.
  That is the composition the plain-TS loop can't do — adding "give up after 15s"
  there meant rewriting the loop.
-->

---

# 2 · What Effect does: time is a combinator


```ts
// -> Effect<string>
const getPage = Effect.tryPromise(() => fetch(url).then((r) => r.text()))
// exponential backoff — capped: 100ms, 200ms, 400ms, max 3 retries
const schedule = Schedule.max([
  Schedule.exponential("100 millis"),
  Schedule.recurs(3),
])
// the attempts: 1 call + 3 retries, backoff between each:
//   req1 ─[≤5s]─✗ ─100ms→ req2 ─[≤5s]─✗ ─200ms→ req3 ─[≤5s]─✗ ─400ms→ req4 ─[≤5s]─✗ give up
//   └─────────────────────────────── whole loop capped at 15s ───────────────────────────────┘
const robust = getPage.pipe(
  Effect.timeout("5 seconds"),  // cap EACH attempt at 5s
  Effect.retry(schedule),       // retry max 3×, with backoff
  Effect.timeout("15 seconds"), // cap the WHOLE retry loop at 15s
)
```

- Two timeouts, two jobs: the inner one kills a single hanging attempt, the outer one kills the whole retry sequence
- Cancellation actually stops the underlying work (no leaked timers)

<!--
Answer the two questions this slide raises:
- "Does it retry forever?" — Schedule.exponential alone WOULD retry forever. We cap it
  with Schedule.recurs(3): at most 3 retries, even though the backoff keeps growing.
  Schedule.max means "both constraints must hold" (never more than 3, never skip the
  growing delay).
- "Why two timeouts?" — the inner Effect.timeout("5 seconds") caps ONE attempt: a
  request that hangs 5s is aborted and becomes retry material. The outer
  Effect.timeout("15 seconds") caps the ENTIRE sequence, wall-clock, including the
  backoff sleeps. It's a RACE: whichever constraint is hit first wins.
  - If the schedule burns its 3 retries before 15s → the effect fails with the last error.
  - If 15s comes first → the effect is interrupted and the schedule is abandoned
    mid-flight (it does NOT get to finish its remaining attempts). Worst case the
    sequence needs 4 × 5s + (0.1 + 0.2 + 0.4)s = 20.7s, so the cap fires first.
  That is the composition the plain-TS loop can't do — adding "give up after 15s"
  there meant rewriting the loop.
-->

---

# 3 · Dependencies

```ts
// thread it through every layer by hand...
// -> Promise<Vinyl[]>
async function listVinyls(db: Database, limit: number) { /* ... */ }
// -> Promise<Vinyl[]>
async function listUserVinyls(db: Database, userId: string) { /* ... */ }

// ...or reach for a global singleton (testable? good luck)
```

- TypeScript can't express **"this code needs a database"** — it isn't in any type
- So you thread config objects through six layers, or use globals
- Testing means **mock frameworks** and fragile `vi.mock()` plumbing

<!--
- dependencies als type weitergeben ist nervig und aufwendig. verwendet die funktion den jetzt wirklich oder gibt die function es nur weiter?
- mock service worker fuer api tests und um api requests tief im code abzufangen?
-->

---

# 3 · What Effect does: dependencies are part of the type

```ts
class Database extends Context.Service<Database, Interface>()("app/Database") {}

// -> Effect<Vinyl[], never, Database>
const listVinyls = (limit: number) =>
  Effect.gen(function* () {
    const db = yield* Database // require it — the compiler checks
    return yield* db.query(...)
  })

// testing: one line, no mocks
const test = Effect.provideService(Database, stubDatabase)
```

- The type **declares what it needs** — `Effect<A, E, R>` where `R` is "requirements"
- Providing is explicit and simple: `Layer.effect(...)`, `Effect.provideService(...)`
- Swap a real Postgres for a stub in tests; the business code doesn't change

---

# 4 · Cleanup

```ts
// scenario: check out a cart while holding an exclusive lock
// -> Promise<Receipt>
async function checkout(cart: Cart, lock: Lock) {
  await lock.acquire()          // 1. acquire the resource
  try {
    return await process(cart)  // 2. do the work
  } finally {
    lock.release()              // 3. release it — easy to forget, no compiler help
  }
}
```

- Every caller of a resource re-writes this same `try/finally` — and the compiler can't tell you if you forgot it
- Nested resources → nested `try/finally` → bugs
- Errors in cleanup **shadow** the original error

<!--
Why does cleanup matter? Concrete cases where forgetting the finally is the
difference between working and broken software:
- locks / semaphores — forget release -> lock held forever -> deadlock
- DB connections & transactions — forget commit/rollback, forget to return the
  connection to the pool -> pool exhausts, connections leak
- file handles / temp files — forget close/delete → "too many open files", disk fills
- listeners / intervals / subscriptions — forget to unregister -> memory leaks
- servers / timers — forget teardown -> ports and handles stay open

The point to land: ALL of this lives on "remember to", i.e. runtime discipline.
Effect moves the cleanup into the type of the resource itself.
-->

---

# 4 · What Effect does: cleanup is owned by the effect

```ts
// the lock comes WITH its cleanup attached — callers can't forget it:
// -> Effect<Lock>
const useLock = Effect.acquireRelease(lock.acquire, (lock) => lock.release)

// -> Effect<Receipt>
const program = Effect.gen(function* () {
  const lock = yield* useLock  // the lock is held here...
  return yield* process(cart)  // ...and released automatically afterwards
})
```

- **Acquire/release is a primitive** — cleanup is attached to the resource, not to the caller
- Composes: nested scopes just work
- Runs on success, failure, **and interruption** — including when a fiber is killed

<!--
- Effect.acquireRelease binds the cleanup to the resource itself: you hand it the
  acquire action and the release function, and holding the resource guarantees
  release.
- Runs on success, on error AND on cancellation — including when the fiber is
  interrupted. async/await's finally does NOT run on every interruption path.
- Nested resources compose: inner scopes close before outer ones, in order.
-->

---

# 5 · Concurrency

```ts
// fetch ten pages in parallel:
await Promise.all(urls.map(fetch))
// cancel all on first error? fail together? cap parallelism?
// timeout the WHOLE group? — all hand-written, all different per project
```

- `Promise.all` gives you parallel — but **nothing else**
- No structured cancellation, no fail-fast semantics, no racing
- Parallel code that aborts cleanly is the #1 source of subtle prod bugs

---

# 5 · What Effect does: fibers & structured concurrency

```ts
// -> Effect<string[]>
const results = Effect.all(urls.map(fetchText), {
  concurrency: "unbounded", // parallel
  onError: "fail",          // one failure fails the group
}).pipe(
  Effect.timeout("10 seconds"), // the whole group is cancelled
)
```

- **Fibers** are cheap, structured, interruptible units of work
- `Effect.all`, `race`, `firstSuccessOf` — parallel work is one expression
- Cancel the group → every fiber is interrupted, resources released

---

# So why does it make sense?

TypeScript removed `undefined` chaos at the type level.
Effect does the same for the **rest** of the program:

|  | plain TypeScript | Effect |
| --- | --- | --- |
| data | typed | typed |
| failure | untyped chaos | typed values |
| time & retries | hand-rolled | combinators |
| dependencies | globals / threading | typed requirements |
| cleanup | trust the developer | owned by the effect |
| concurrency | hard to implement yourself | structured fibers |

Correctness moves from **runtime discipline** → **compile-time guarantee**.

---
class: demo-code
---

# Before / after: process an order

Same task, written the realistic way — watch what the error handling costs.

```ts
// -> Promise<Receipt>
async function processOrder(order: Order, db: DB, pay: Pay) {
  const user = await db.findUser(order.userId) // undefined? null? throw?
  if (!user) throw new UserNotFound(order.userId)
  // retry the charge by hand — watch the instanceof guessing:
  let receipt: Receipt
  for (let attempt = 0; ; attempt++) {
    try {
      receipt = await pay.charge(user, order.total)
      break
    } catch (err) {
      if (attempt >= 3) throw err
      if (err instanceof NetworkError) await sleep(100 * 2 ** attempt)
      else if (err instanceof CardDeclined) await sleep(500)
      else if (err instanceof InsufficientFunds) throw new PaymentError({ cause: err })
      else throw err                 // ??? the compiler can't tell you what's missing
    }
  }
  try {
    await db.saveReceipt(receipt)    // can hang forever
  } catch (err) {
    // was it saved? refund only when we can't be sure:
    if (err instanceof SaveConflict) await pay.refund(user, receipt)
    throw err
  }
  sendEmail(receipt)                 // fire-and-forget — is it sent? who knows
  return receipt
}
```

<!--
Point at the error handling and make the pain visible:
- `err` is `unknown` — every branch is a hand-written instanceof check.
- ORDER matters: a subclass must be checked before its parent class, or it never matches.
- there is no list of possible errors anywhere: add a new error type and nothing
  breaks (silently) — it just never gets handled.
- "stop after 3 tries" and "don't retry this kind of error" are mixed into the same
  if/else soup — the code can't even distinguish the two ideas.
- the refund happens for one guessed error type (SaveConflict) — whether that's right
  is a judgment call you can't see in any type.
- sendEmail is fired and forgotten: no timeout, no guarantee, and it can throw.
Land it: compare with the next slide — every `err instanceof X` maps to a catchTag,
and the hand-rolled backoff maps to one Schedule.
-->

---
class: demo-code
---

# Before / after: the same order in Effect

```ts
class PaymentError extends Data.TaggedError("PaymentError")<{
  readonly cause: unknown
}> {}
// -> Effect<Receipt, UserNotFound | PaymentError, Database | CardProcessor | Email>
const processOrder = Effect.fn("processOrder")((order: Order) =>
  Effect.gen(function* () {
    const db = yield* Database
    const pay = yield* CardProcessor
    const user = yield* findUser(db, order.userId)   // UserNotFound, typed
    const receipt = yield* pay.charge(user, order.total).pipe(
      Effect.retry(
        Schedule.max([
          Schedule.exponential("100 millis"), // backoff — one line
          Schedule.recurs(3),                 // max 3 retries
        ]),
      ),
      Effect.mapError((err) => new PaymentError({ cause: err })), // Network / CardDeclined
    )
    yield* db.saveReceipt(receipt).pipe(
      Effect.catchTag("SaveConflict", () => pay.refund(user, receipt)), // refund only when unsure
      Effect.mapError((err) => new PaymentError({ cause: err })),
    )
    yield* sendEmail(receipt).pipe(Effect.timeout("10 seconds"))
    return receipt
  })
)
```

Every decision is **visible in the type** and **composable** — not scattered hope.

<!--
Walk the parallels with the previous slide:
- retry with exponential backoff: one Schedule, capped at 3 retries. No loop, no
  hand-rolled 100 * 2^attempt.
- instanceof chain → catchTag / mapError: the compiler checks that every error in
  the union is accounted for. Unhandled ones (here: UserNotFound) stay in the type
  and surface to the caller — you can see the remaining failure modes at a glance.
- refund only on the specific SaveConflict error — the "refund if we're unsure"
  business rule, expressed as data, not a guessed instanceof in a catch.
- the email is fire-and-forget WITH a 10s timeout — the thing the TS version just
  didn't do. Everything you'd want to add to the TS loop would be a rewrite; here
  it's one combinator.
-->

---
layout: quote
---

# TypeScript describes your *data*. Effect describes the *whole program*.

---

# Where it fits

- **A library, not a framework** — adopt it file by file in an existing codebase
- You can start with typed errors alone and never touch fibers
- The cost: a real learning curve, unfamiliar signatures for a week
- The payoff: one vocabulary for everything, and dramatically simpler tests

## One more thing — the ecosystem

`@effect/sql` · `@effect/schema` · `@effect/platform` (http) · Redis · Kafka · RPC · Cluster

They all share the **same error / DI / observability model** — typed errors, dependency injection, and tracing for free, everywhere.

---

# Thank you

## Questions? Feedback? 

**Let's talk!**

Contact me at: 

- github.com/jwstn
- @jwstn.bsky.social
