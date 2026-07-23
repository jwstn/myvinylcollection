import * as Sentry from "@sentry/effect";
import * as Layer from "effect/Layer";
import * as Logger from "effect/Logger";
import * as Tracer from "effect/Tracer";

export const SentryLive = Layer.mergeAll(
  // Enable Effect tracing
  Layer.succeed(Tracer.Tracer, Sentry.SentryEffectTracer),
  // Forward Effect logs to Sentry
  Logger.layer([Sentry.SentryEffectLogger]),
  // Forward Effect metrics to Sentry
  Sentry.SentryEffectMetricsLayer,
);
