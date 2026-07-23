import type * as React from "react";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { cn } from "#/lib/utils.ts";

function InboxItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="inbox-item"
      className={cn("flex gap-4 bg-card p-4", className)}
      {...props}
    />
  );
}

function InboxItemAvatar({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Avatar> & { variant?: never }) {
  return (
    <Avatar variant="bracket" size="lg" className={className} {...props}>
      <AvatarFallback className="text-sm">{children}</AvatarFallback>
    </Avatar>
  );
}

function InboxItemContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="inbox-item-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-3", className)}
      {...props}
    />
  );
}

function InboxItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="inbox-item-header"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    />
  );
}

function InboxItemTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="inbox-item-title"
      className={cn("text-sm font-semibold", className)}
      {...props}
    />
  );
}

function InboxItemLink({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="inbox-item-link"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    >
      <span aria-hidden className="mr-1">
        L
      </span>
      <span className="*:cursor-pointer *:font-medium *:text-primary *:underline *:underline-offset-4">
        {children}
      </span>
    </p>
  );
}

function InboxItemDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="inbox-item-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function InboxItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="inbox-item-footer"
      className={cn("flex items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

function InboxItemActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="inbox-item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  );
}

function InboxItemTime({
  className,
  date,
  time,
  ...props
}: React.ComponentProps<"p"> & { date: string; time: string }) {
  return (
    <p
      data-slot="inbox-item-time"
      className={cn(
        "text-xs whitespace-nowrap text-muted-foreground uppercase",
        className,
      )}
      {...props}
    >
      {date} <span className="text-primary">●</span> {time}
    </p>
  );
}

export {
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
};
