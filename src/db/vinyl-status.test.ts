import { describe, expect, it } from "vitest";
import { userVinyl } from "#/db/schema";
import { isVinylStatus, VINYL_STATUSES } from "#/db/vinyl-status";

describe("vinyl status vocabulary", () => {
  it("matches the schema enum exactly", () => {
    expect(VINYL_STATUSES).toEqual(userVinyl.status.enumValues);
  });

  it("accepts every status in the vocabulary", () => {
    for (const status of VINYL_STATUSES) {
      expect(isVinylStatus(status)).toBe(true);
    }
  });

  it("rejects unknown statuses", () => {
    expect(isVinylStatus("sold")).toBe(false);
    expect(isVinylStatus("")).toBe(false);
  });
});
