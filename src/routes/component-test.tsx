import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CircleUser,
  Copy,
  Ellipsis,
  Folder,
  Inbox,
  ListFilter,
  Plus,
  Search,
  SmilePlus,
  Tag,
  TrendingUp,
} from "lucide-react";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Checkbox } from "#/components/ui/checkbox";
import { Input } from "#/components/ui/input";
import { Kbd } from "#/components/ui/kbd";
import { Separator } from "#/components/ui/separator";
import { cn } from "#/lib/utils.ts";

export const Route = createFileRoute("/component-test")({
  component: RouteComponent,
});

/* ------------------------------------------------------------------ */
/* Inbox list item                                                     */
/* ------------------------------------------------------------------ */

interface InboxItemProps {
  initials: string;
  title: string;
  link: string;
  breadcrumbs: Array<string>;
  body: string;
  date: string;
  time: string;
  actions?: React.ReactNode;
}

function InboxItem({
  initials,
  title,
  link,
  breadcrumbs,
  body,
  date,
  time,
  actions,
}: InboxItemProps) {
  return (
    <div className="flex gap-4 bg-card p-4">
      <div className="relative flex size-10 shrink-0 items-center justify-center border border-primary/40 text-sm font-semibold text-primary">
        <span className="absolute -top-px -left-px size-1.5 border-t border-l border-primary" />
        <span className="absolute -right-px -bottom-px size-1.5 border-r border-b border-primary" />
        {initials}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">
            <span className="mr-1">L</span>
            <button
              type="button"
              className="cursor-pointer font-medium text-primary underline underline-offset-4"
            >
              {link}
            </button>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 bg-secondary px-2 py-1 text-[11px] font-medium tracking-wider text-secondary-foreground uppercase w-fit">
          {breadcrumbs.map((crumb, index) => (
            <span key={crumb} className="inline-flex items-center gap-1">
              {index > 0 && <ArrowRight className="size-3" />}
              {crumb}
            </span>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{body}</p>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {actions ?? (
              <>
                <Button variant="outline" size="xs" className="uppercase">
                  Comment
                </Button>
                <Button variant="outline" size="icon-xs">
                  <SmilePlus />
                </Button>
              </>
            )}
          </div>
          <p className="text-xs text-muted-foreground uppercase">
            {date} <span className="text-primary">●</span> {time}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Detail metadata row                                                 */
/* ------------------------------------------------------------------ */

function MetaRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Icon className="size-4 text-muted-foreground" />
      <span className="w-24 shrink-0 tracking-wide text-muted-foreground uppercase">
        {label}:
      </span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented progress bar                                              */
/* ------------------------------------------------------------------ */

function SegmentedProgress({
  value,
  segments = 18,
}: {
  value: number;
  segments?: number;
}) {
  const filled = Math.round((value / 100) * segments);
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="flex items-end gap-1"
    >
      {Array.from({ length: segments }, (_, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative segments never reorder
          key={index}
          className={cn(
            "h-5 w-1.5",
            index < filled ? "bg-primary" : "bg-muted-foreground/25",
          )}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Task row                                                            */
/* ------------------------------------------------------------------ */

function TaskRow({
  id,
  label,
  done,
}: {
  id: string;
  label: string;
  done?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 py-2 text-sm"
    >
      <Checkbox id={id} defaultChecked={done} />
      <span className={cn(done && "text-muted-foreground line-through")}>
        {label}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function RouteComponent() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 py-10 font-mono">
      <header className="flex items-center justify-between">
        <h1 className="text-lg font-bold tracking-wide uppercase">
          Component Test
        </h1>
        <Button variant="outline" size="sm" className="uppercase">
          Share
        </Button>
      </header>

      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        {/* ---------------------------------------------------------- */}
        {/* Left column: search + inbox list                           */}
        {/* ---------------------------------------------------------- */}
        <section className="flex flex-col gap-4">
          {/* Search field with shortcut hint */}
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="SEARCH"
              className="bg-card pl-9 pr-16 uppercase placeholder:tracking-wider"
            />
            <div className="absolute top-1/2 right-2 flex -translate-y-1/2 gap-1">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </div>
          </div>

          {/* Inbox header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-wider uppercase">
              <Inbox className="size-4" />
              Inbox
              <Badge className="rounded-none bg-primary/15 text-primary">
                6
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="xs" className="uppercase">
                Primary
                <ChevronDown />
              </Button>
              <Button variant="ghost" size="icon-xs">
                <ListFilter />
              </Button>
            </div>
          </div>

          {/* Inbox items */}
          <div className="flex flex-col gap-3">
            <InboxItem
              initials="SU"
              title="System Update Logged"
              link="Q4 Product Roadmap"
              breadcrumbs={["Roadmap", "Phase 1", "Planning"]}
              body="Q4 focus is shifting toward stabilizing the core platform while gradually introducing collaborative tooling across teams."
              date="Mar 26"
              time="10:18 AM"
            />
            <InboxItem
              initials="UA"
              title="Update Added By Design Team"
              link="Design System Updates"
              breadcrumbs={["Design", "Component Library"]}
              body="Typography scale has been refined and spacing adjustments improve readability across dashboard layouts."
              date="Mar 27"
              time="11:45 AM"
            />
            <InboxItem
              initials="FR"
              title="Feedback Recorded"
              link="Acme Corp"
              breadcrumbs={["External", "Product Review"]}
              body="Client requested updates to dashboard structure, with emphasis on improving data clarity and visualization hierarchy."
              date="Mar 29"
              time="09:15 AM"
              actions={
                <>
                  <Button variant="outline" size="xs" className="uppercase">
                    View Details
                  </Button>
                  <Button variant="secondary" size="xs" className="uppercase">
                    Respond
                  </Button>
                </>
              }
            />
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* Right column: detail view                                  */}
        {/* ---------------------------------------------------------- */}
        <section className="flex flex-col gap-8 bg-card p-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-wider uppercase">
              <Folder className="size-4" />
              System Update Logged
            </div>
            <Button variant="ghost" size="icon-xs">
              <Ellipsis />
            </Button>
          </div>

          <h2 className="text-xl font-bold tracking-wide uppercase">
            Q4 Product Roadmap: Phase 1
          </h2>

          {/* Metadata */}
          <div className="flex flex-col gap-3">
            <MetaRow icon={Calendar} label="Created">
              <span className="uppercase">Today 10:18 AM</span>
            </MetaRow>
            <MetaRow icon={CircleUser} label="Owner">
              <span className="flex items-center gap-2">
                <Avatar className="size-5 rounded-none">
                  <AvatarFallback className="rounded-none bg-foreground text-[10px] text-background">
                    S
                  </AvatarFallback>
                </Avatar>
                <span className="uppercase">Stephen S.</span>
              </span>
            </MetaRow>
            <MetaRow icon={CheckCircle2} label="Status">
              <span className="uppercase">Active</span>
            </MetaRow>
            <MetaRow icon={Tag} label="Tags">
              <span className="flex items-center gap-3">
                <Badge className="rounded-none bg-primary/15 font-semibold text-primary uppercase">
                  #Planning
                </Badge>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs tracking-wide text-muted-foreground uppercase hover:text-foreground"
                >
                  <Plus className="size-3" /> Add
                </button>
              </span>
            </MetaRow>
          </div>

          <p className="text-sm leading-relaxed text-foreground/80">
            This phase focuses on strengthening system stability while gradually
            introducing collaborative capabilities across teams. Coordination
            across engineering and marketing is required to align delivery
            timelines.
          </p>

          {/* Activity log block */}
          <div className="relative bg-secondary p-4 text-sm">
            <Button
              variant="ghost"
              size="xs"
              className="absolute top-2 right-2 uppercase"
            >
              <Copy /> Copy
            </Button>
            <p>[Created roadmap]</p>
            <p className="flex items-center gap-2">
              <ArrowRight className="size-3.5" /> [Design updated system]
            </p>
            <p className="flex items-center gap-2">
              <ArrowRight className="size-3.5" /> [Engineering added notes]
            </p>
            <p className="flex items-center gap-2">
              <ArrowRight className="size-3.5" /> [You viewing now]
            </p>
          </div>

          {/* Progress card */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold tracking-wider uppercase">
              Progress
            </h3>
            <Card className="max-w-xs gap-3 rounded-none py-5 shadow-xs">
              <CardHeader className="px-5">
                <CardTitle className="text-3xl font-bold">63%</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 px-5">
                <p className="flex items-center gap-2 text-sm">
                  <TrendingUp className="size-4 text-chart-2" />
                  <span className="font-medium text-chart-2">+8.4%</span>
                  <span className="text-muted-foreground">Completion</span>
                </p>
                <SegmentedProgress value={63} />
              </CardContent>
            </Card>
          </div>

          {/* Tasks */}
          <div className="flex flex-col gap-2 bg-secondary/60 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold tracking-wider uppercase">
                Tasks
              </h3>
              <span className="text-xs tracking-wide text-muted-foreground uppercase">
                2/3 Completed
              </span>
            </div>
            <Separator />
            <div className="flex flex-col">
              <TaskRow id="task-1" label="Design a daily UI" done />
              <TaskRow id="task-2" label="Align delivery timelines" done />
              <TaskRow id="task-3" label="Prepare security audit checklist" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
