import { createFileRoute } from "@tanstack/react-router";
import {
  Calendar,
  CheckCircle2,
  CircleUser,
  Disc3,
  SmilePlus,
  Tag,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
  Breadcrumbs,
  BreadcrumbsItem,
  BreadcrumbsSeparator,
} from "#/components/ui/breadcrumbs";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  InboxItem,
  InboxItemActions,
  InboxItemAvatar,
  InboxItemContent,
  InboxItemDescription,
  InboxItemFooter,
  InboxItemHeader,
  InboxItemLink,
  InboxItemTime,
  InboxItemTitle,
} from "#/components/ui/inbox-item";
import {
  Metadata,
  MetadataItem,
  MetadataLabel,
  MetadataValue,
} from "#/components/ui/metadata";
import { Separator } from "#/components/ui/separator";

export const Route = createFileRoute("/component-library")({
  component: RouteComponent,
});

function LibrarySection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold tracking-wider uppercase">{title}</h2>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <Separator />
      {children}
    </section>
  );
}

function VariantLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] tracking-wider text-muted-foreground uppercase">
      {children}
    </span>
  );
}

function RouteComponent() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-12 px-4 py-10 font-mono">
      <header className="flex flex-col gap-1">
        <h1 className="text-lg font-bold tracking-wide uppercase">
          Component Library
        </h1>
        <p className="text-sm text-muted-foreground">
          Promoted components from /components/ui + base component changes.
        </p>
      </header>

      {/* ---------------------------------------------------------- */}
      {/* Avatar                                                     */}
      {/* ---------------------------------------------------------- */}
      <LibrarySection
        title="Avatar / variant=bracket"
        description="Square frame with primary corner ticks via variant='bracket'. Default stays round for photos."
      >
        <div className="flex flex-wrap items-end gap-8">
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>bracket sm</VariantLabel>
            <Avatar variant="bracket" size="sm">
              <AvatarFallback>SU</AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>bracket default</VariantLabel>
            <Avatar variant="bracket">
              <AvatarFallback>SU</AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>bracket lg</VariantLabel>
            <Avatar variant="bracket" size="lg">
              <AvatarFallback>SU</AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>bracket + image</VariantLabel>
            <Avatar variant="bracket" size="lg">
              <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>default (unchanged)</VariantLabel>
            <Avatar size="lg">
              <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </LibrarySection>

      {/* ---------------------------------------------------------- */}
      {/* Metadata                                                   */}
      {/* ---------------------------------------------------------- */}
      <LibrarySection
        title="Metadata"
        description="Metadata / MetadataItem / MetadataLabel / MetadataValue. Icon is a plain child svg, colon from the label."
      >
        <div className="bg-card p-6">
          <Metadata>
            <MetadataItem>
              <Calendar />
              <MetadataLabel>Created</MetadataLabel>
              <MetadataValue>Today 10:18 AM</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <CircleUser />
              <MetadataLabel>Owner</MetadataLabel>
              <MetadataValue>
                <Avatar variant="bracket" size="sm">
                  <AvatarFallback className="text-[10px]">S</AvatarFallback>
                </Avatar>
                Stephen S.
              </MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <CheckCircle2 />
              <MetadataLabel>Status</MetadataLabel>
              <MetadataValue>Active</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <Tag />
              <MetadataLabel>Tags</MetadataLabel>
              <MetadataValue>
                <Badge variant="tag">#Planning</Badge>
              </MetadataValue>
            </MetadataItem>
          </Metadata>
        </div>
        <div className="bg-card p-6">
          <Metadata>
            <MetadataItem>
              <Disc3 />
              <MetadataLabel>Artist</MetadataLabel>
              <MetadataValue>Miles Davis</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <Tag />
              <MetadataLabel>Label</MetadataLabel>
              <MetadataValue>Columbia</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <Calendar />
              <MetadataLabel>Released</MetadataLabel>
              <MetadataValue>17 Aug 1959</MetadataValue>
            </MetadataItem>
          </Metadata>
        </div>
      </LibrarySection>

      {/* ---------------------------------------------------------- */}
      {/* Breadcrumbs                                                */}
      {/* ---------------------------------------------------------- */}
      <LibrarySection
        title="Breadcrumbs"
        description="Chip-style with arrow separators. Separate from ui/breadcrumb.tsx (nav semantics untouched)."
      >
        <div className="flex flex-col items-start gap-3">
          <Breadcrumbs>
            <BreadcrumbsItem>Roadmap</BreadcrumbsItem>
            <BreadcrumbsSeparator />
            <BreadcrumbsItem>Phase 1</BreadcrumbsItem>
            <BreadcrumbsSeparator />
            <BreadcrumbsItem>Planning</BreadcrumbsItem>
          </Breadcrumbs>
          <Breadcrumbs>
            <BreadcrumbsItem>Jazz</BreadcrumbsItem>
            <BreadcrumbsSeparator />
            <BreadcrumbsItem>Modal</BreadcrumbsItem>
          </Breadcrumbs>
          <Breadcrumbs>
            <BreadcrumbsItem>Database</BreadcrumbsItem>
            <BreadcrumbsSeparator />
            <BreadcrumbsItem>Kind of Blue</BreadcrumbsItem>
          </Breadcrumbs>
        </div>
      </LibrarySection>

      {/* ---------------------------------------------------------- */}
      {/* InboxItem                                                  */}
      {/* ---------------------------------------------------------- */}
      <LibrarySection
        title="InboxItem"
        description="Composable list row. InboxItemAvatar uses Avatar variant=bracket under the hood."
      >
        <div className="flex max-w-md flex-col gap-3">
          <InboxItem>
            <InboxItemAvatar>SU</InboxItemAvatar>
            <InboxItemContent>
              <InboxItemHeader>
                <InboxItemTitle>System Update Logged</InboxItemTitle>
                <InboxItemLink>
                  <button type="button">Q4 Product Roadmap</button>
                </InboxItemLink>
              </InboxItemHeader>
              <Breadcrumbs>
                <BreadcrumbsItem>Roadmap</BreadcrumbsItem>
                <BreadcrumbsSeparator />
                <BreadcrumbsItem>Phase 1</BreadcrumbsItem>
              </Breadcrumbs>
              <InboxItemDescription>
                Q4 focus is shifting toward stabilizing the core platform while
                gradually introducing collaborative tooling across teams.
              </InboxItemDescription>
              <InboxItemFooter>
                <InboxItemActions>
                  <Button variant="outline" size="xs">
                    Comment
                  </Button>
                  <Button variant="outline" size="icon-xs">
                    <SmilePlus />
                  </Button>
                </InboxItemActions>
                <InboxItemTime date="Mar 26" time="10:18 AM" />
              </InboxItemFooter>
            </InboxItemContent>
          </InboxItem>

          <InboxItem>
            <InboxItemAvatar>MD</InboxItemAvatar>
            <InboxItemContent>
              <InboxItemHeader>
                <InboxItemTitle>MilesFan_59</InboxItemTitle>
                <InboxItemLink>
                  <button type="button">Kind of Blue</button>
                </InboxItemLink>
              </InboxItemHeader>
              <Breadcrumbs>
                <BreadcrumbsItem>Jazz</BreadcrumbsItem>
                <BreadcrumbsSeparator />
                <BreadcrumbsItem>Modal</BreadcrumbsItem>
              </Breadcrumbs>
              <InboxItemDescription>
                The 1997 remaster fixes the speed issue on side one. Anyone
                compared it to the Classic Records pressing?
              </InboxItemDescription>
              <InboxItemFooter>
                <InboxItemActions>
                  <Button variant="outline" size="xs">
                    Reply
                  </Button>
                  <Button variant="secondary" size="xs">
                    View Vinyl
                  </Button>
                </InboxItemActions>
                <InboxItemTime date="Mar 29" time="09:15 AM" />
              </InboxItemFooter>
            </InboxItemContent>
          </InboxItem>

          <InboxItem>
            <InboxItemAvatar>FR</InboxItemAvatar>
            <InboxItemContent>
              <InboxItemHeader>
                <InboxItemTitle>Minimal: title + body only</InboxItemTitle>
              </InboxItemHeader>
              <InboxItemDescription>
                Slots are optional - compose only what the context needs.
              </InboxItemDescription>
            </InboxItemContent>
          </InboxItem>
        </div>
      </LibrarySection>

      {/* ---------------------------------------------------------- */}
      {/* Base components (now baked in, no className overrides)      */}
      {/* ---------------------------------------------------------- */}
      <LibrarySection
        title="Button"
        description="Uppercase + tracking-wide + rounded-none baked into buttonVariants base."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="xs" variant="outline">
            Size xs
          </Button>
          <Button size="sm" variant="outline">
            Size sm
          </Button>
          <Button size="default" variant="outline">
            Size default
          </Button>
          <Button size="lg" variant="outline">
            Size lg
          </Button>
        </div>
      </LibrarySection>

      <LibrarySection
        title="Badge"
        description="rounded-none base + new tag variant."
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>default</VariantLabel>
            <Badge>Badge</Badge>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>secondary</VariantLabel>
            <Badge variant="secondary">Badge</Badge>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>outline</VariantLabel>
            <Badge variant="outline">Badge</Badge>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>tag</VariantLabel>
            <Badge variant="tag">#Planning</Badge>
          </div>
          <div className="flex flex-col items-start gap-2">
            <VariantLabel>count</VariantLabel>
            <Badge className="bg-primary/15 text-primary">6</Badge>
          </div>
        </div>
      </LibrarySection>

      <LibrarySection
        title="Card"
        description="rounded-none, borderless, shadow-none - flat panel on warm background."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Kind of Blue</CardTitle>
              <CardDescription>Miles Davis</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Flat card: rounded-none, no border, no shadow.
              </p>
            </CardContent>
            <CardFooter className="justify-between text-xs text-muted-foreground uppercase">
              <Breadcrumbs>
                <BreadcrumbsItem>Jazz</BreadcrumbsItem>
                <BreadcrumbsSeparator />
                <BreadcrumbsItem>Modal</BreadcrumbsItem>
              </Breadcrumbs>
              <span>LP</span>
            </CardFooter>
          </Card>
          <Card className="rounded-xl border shadow-sm">
            <CardHeader>
              <CardTitle>Old card</CardTitle>
              <CardDescription>For comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Previous base: rounded-xl border shadow-sm.
              </p>
            </CardContent>
          </Card>
        </div>
      </LibrarySection>
    </div>
  );
}
