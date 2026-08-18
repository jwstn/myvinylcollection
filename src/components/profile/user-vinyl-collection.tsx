import { Link } from "@tanstack/react-router";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "#/components/ui/empty";
import {
  VinylCard,
  VinylCardAction,
  VinylCardDescription,
  VinylCardFooter,
  VinylCardGenre,
  VinylCardHeader,
  VinylCardStatus,
  VinylCardTitle,
} from "#/components/vinyl/card";
import type { VinylWithGenres } from "#/services/vinyl";
import { buttonVariants } from "../ui/button";

type EmptyStateProps = {
  status: "collected" | "wishlist" | "ordered";
};

const emptyTitle = {
  collected: "No vinyls collected yet",
  wishlist: "Nothing on the wishlist yet",
  ordered: "No vinyls ordered yet",
  favorite: "No favorites yet",
};

const emptyDescription = {
  collected: "Vinyls you mark as Collected will show up here.",
  wishlist: "Vinyls you add to your wishlist will show up here.",
  ordered: "Vinyls you mark as Ordered will show up here.",
  favorite: "Vinyls you star as favorites will show up here.",
};

export function EmptyState({ status }: EmptyStateProps) {
  return (
    <Empty className="min-h-44 border">
      <EmptyHeader>
        <EmptyTitle>{emptyTitle[status]}</EmptyTitle>
        <EmptyDescription>{emptyDescription[status]}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link to="/database/vinyl" className={buttonVariants({ size: "sm" })}>
          Browse the database
        </Link>
      </EmptyContent>
    </Empty>
  );
}

type CollectionGridProps = {
  vinyl: VinylWithGenres;
  status: "collected" | "wishlist" | "ordered";
};

export function CollectionGrid({ vinyl, status }: CollectionGridProps) {
  if (!vinyl.title) {
    return;
  }

  return (
    <Link
      to="/database/vinyl/$vinylTitle"
      params={{ vinylTitle: vinyl.title }}
      className="min-w-xs"
      aria-label={`${vinyl.name} by ${vinyl.artist}`}
    >
      <VinylCard>
        <VinylCardHeader>
          <VinylCardTitle>
            {vinyl.name}
            <VinylCardStatus>{status}</VinylCardStatus>
          </VinylCardTitle>
          <VinylCardDescription>{vinyl.artist}</VinylCardDescription>
          <VinylCardAction>Foobar</VinylCardAction>
        </VinylCardHeader>
        <VinylCardFooter>
          <VinylCardGenre genre={vinyl.genre} />
        </VinylCardFooter>
      </VinylCard>
    </Link>
  );
}
