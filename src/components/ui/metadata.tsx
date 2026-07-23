import { cn } from "#/lib/utils.ts";

function Metadata({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="metadata"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  );
}

function MetadataItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="metadata-item"
      className={cn(
        "flex items-center gap-3 text-sm [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function MetadataLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="metadata-label"
      className={cn(
        "w-24 shrink-0 tracking-wide text-muted-foreground uppercase after:content-[':']",
        className,
      )}
      {...props}
    />
  );
}

function MetadataValue({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="metadata-value"
      className={cn("flex min-w-0 items-center gap-2 uppercase", className)}
      {...props}
    />
  );
}

export { Metadata, MetadataItem, MetadataLabel, MetadataValue };
