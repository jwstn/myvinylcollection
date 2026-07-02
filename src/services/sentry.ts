import * as Sentry from "@sentry/effect"
import * as Logger from "effect/Logger"
import * as Layer from "effect/Layer"
import * as Tracer from "effect/Tracer"

export const SentryLive = Layer.mergeAll(
  Sentry.effectLayer({
    dsn: process.env.VITE_SENTRY_DSN!,
    // Set tracesSampleRate to 1.0 to capture 100%
    // of transactions for tracing.
    // We recommend adjusting this value in production.
    tracesSampleRate: 1.0,
    // Enable logs to be sent to Sentry
    enableLogs: true,
  }),
  // Enable Effect tracing
  Layer.succeed(Tracer.Tracer, Sentry.SentryEffectTracer),
  // Forward Effect logs to Sentry
  Logger.layer([Sentry.SentryEffectLogger]),
  // Forward Effect metrics to Sentry
  Sentry.SentryEffectMetricsLayer
)
