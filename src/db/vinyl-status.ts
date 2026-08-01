export const VINYL_STATUSES = ["collected", "wishlist", "ordered", "favorite"] as const;

export type VinylStatus = (typeof VINYL_STATUSES)[number];

export function isVinylStatus(value: string): value is VinylStatus {
  return (VINYL_STATUSES as readonly string[]).includes(value);
}
