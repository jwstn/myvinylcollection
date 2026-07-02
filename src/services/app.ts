import * as Layer from "effect/Layer";
import { Database } from "#/services/database";
import { SentryLive } from "#/services/sentry";
import { VinylService } from "#/services/vinyl";

export const AppLayer = Layer.mergeAll(
	VinylService.Live.pipe(Layer.provide(Database.Live)),
	SentryLive,
);
