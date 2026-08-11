import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BookmarkIcon, DiscAlbumIcon, PackageIcon, StarIcon } from "lucide-react";
import { useState } from "react";
import { Button, buttonVariants } from "#/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "#/components/ui/empty";
import { VinylCard } from "#/components/vinyl/card";
import type { User, VinylWithGenre } from "#/db/types";
import { STATUS_LABELS, type VinylStatus } from "#/db/vinyl-status";
import { getSessionOptions } from "#/queries/session/query-options";
import { getUserProfileCollectionOptions } from "#/queries/user-vinyl/query-options";

type GroupKey = VinylStatus | "favorite";

type CollectionGroup = {
  key: GroupKey;
  label: string;
  vinyls: VinylWithGenre[];
};

const GROUP_ICONS: Record<GroupKey, typeof DiscAlbumIcon> = {
  collected: DiscAlbumIcon,
  wishlist: BookmarkIcon,
  ordered: PackageIcon,
  favorite: StarIcon,
};

function emptyTitle(key: GroupKey): string {
  switch (key) {
    case "collected":
      return "No vinyls collected yet";
    case "wishlist":
      return "Nothing on the wishlist yet";
    case "ordered":
      return "No vinyls ordered yet";
    case "favorite":
      return "No favorites yet";
  }
}

function emptyDescription(key: GroupKey, isOwner: boolean): string {
  if (isOwner) {
    switch (key) {
      case "collected":
        return "Vinyls you mark as Collected will show up here.";
      case "wishlist":
        return "Vinyls you add to your wishlist will show up here.";
      case "ordered":
        return "Vinyls you mark as Ordered will show up here.";
      case "favorite":
        return "Vinyls you star as favorites will show up here.";
    }
  }
  switch (key) {
    case "collected":
      return "This user hasn't collected any vinyls yet.";
    case "wishlist":
      return "This user hasn't wishlisted any vinyls yet.";
    case "ordered":
      return "This user hasn't ordered any vinyls yet.";
    case "favorite":
      return "This user hasn't favorited any vinyls yet.";
  }
}

function CollectionGrid({ group, isOwner }: { group: CollectionGroup; isOwner: boolean }) {
  if (group.vinyls.length === 0) {
    return (
      <Empty className="min-h-44 border">
        <EmptyHeader>
          <EmptyTitle>{emptyTitle(group.key)}</EmptyTitle>
          <EmptyDescription>{emptyDescription(group.key, isOwner)}</EmptyDescription>
        </EmptyHeader>
        {isOwner && (
          <EmptyContent>
            <Link to="/database/vinyl" className={buttonVariants({ size: "sm" })}>
              Browse the database
            </Link>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  return (
    <div className="flex flex-row flex-wrap gap-2">
      {group.vinyls.map(
        ({ vinyl, genre }) =>
          vinyl.title && (
            <Link
              key={vinyl.id}
              to="/database/vinyl/$vinylTitle"
              params={{ vinylTitle: vinyl.title }}
              className="min-w-xs"
              aria-label={`${vinyl.name} by ${vinyl.artist}`}
            >
              <VinylCard
                id={vinyl.id}
                name={vinyl.name}
                artist={vinyl.artist}
                genre={genre ? { title: genre.title, value: genre.value } : null}
                status={group.key === "favorite" ? null : group.key}
                favorite={group.key === "favorite"}
              />
            </Link>
          ),
      )}
    </div>
  );
}

export function ProfileCollection({ owner }: { owner: User }) {
  const sessionData = useSuspenseQuery(getSessionOptions());
  const collectionData = useSuspenseQuery(getUserProfileCollectionOptions(owner.id));
  const [activeKey, setActiveKey] = useState<GroupKey>("collected");

  const collection = collectionData.data;
  const groups: CollectionGroup[] = [
    { key: "collected", label: STATUS_LABELS.collected, vinyls: collection.collected },
    { key: "wishlist", label: STATUS_LABELS.wishlist, vinyls: collection.wishlist },
    { key: "ordered", label: STATUS_LABELS.ordered, vinyls: collection.ordered },
    { key: "favorite", label: "Favorites", vinyls: collection.favorites },
  ];
  const activeGroup = groups.find((group) => group.key === activeKey) ?? groups[0];
  const isOwner = sessionData.data?.user?.id === owner.id;

  return (
    <section aria-label="Collection" className="space-y-4">
      <h2 className="text-xl font-medium">Collection</h2>
      <div className="flex gap-6">
        <nav aria-label="Collection filters" className="flex w-44 shrink-0 flex-col gap-1">
          {groups.map((group) => {
            const Icon = GROUP_ICONS[group.key];
            const isActive = group.key === activeGroup.key;
            return (
              <Button
                key={group.key}
                type="button"
                variant={isActive ? "default" : "secondary"}
                size="sm"
                className="justify-between"
                onClick={() => setActiveKey(group.key)}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="size-4" />
                  {group.label}
                </span>
                <span className="tabular-nums">{group.vinyls.length}</span>
              </Button>
            );
          })}
        </nav>
        <div className="min-w-0 flex-1">
          <CollectionGrid group={activeGroup} isOwner={isOwner} />
        </div>
      </div>
    </section>
  );
}
