export const VINYL_STATUSES = ["collected", "wishlist", "ordered"] as const;

export type VinylStatus = (typeof VINYL_STATUSES)[number];

export const STATUS_LABELS: Record<VinylStatus, string> = {
  collected: "Collected",
  wishlist: "Wishlist",
  ordered: "Ordered",
};

export function isVinylStatus(value: string): value is VinylStatus {
  return (VINYL_STATUSES as readonly string[]).includes(value);
}
