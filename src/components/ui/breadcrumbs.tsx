import { ArrowRight } from "lucide-react";
import { cn } from "#/lib/utils.ts";

function Breadcrumbs({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="breadcrumbs"
      className={cn(
        "flex w-fit flex-wrap items-center gap-1 bg-secondary px-2 py-1 text-[11px] font-medium tracking-wider text-secondary-foreground uppercase",
        className,
      )}
      {...props}
    />
  );
}

function BreadcrumbsItem({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumbs-item"
      className={cn("inline-flex items-center", className)}
      {...props}
    />
  );
}

function BreadcrumbsSeparator({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumbs-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("inline-flex items-center [&>svg]:size-3", className)}
      {...props}
    >
      {children ?? <ArrowRight />}
    </span>
  );
}

export { Breadcrumbs, BreadcrumbsItem, BreadcrumbsSeparator };
