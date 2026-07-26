import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";

const contentBoxGroupAddonVariants = cva(
  "flex h-auto items-center bg-accent justify-center gap-2 py-1.5 font-medium text-foreground select-none [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 has-[>button]:ml-[-0.45rem]",
        "inline-end": "order-last pr-3 has-[>button]:mr-[-0.45rem]",
        "block-start": "order-first w-full justify-start px-3 pt-3 [.border-b]:pb-3",
        "block-end": "order-last w-full justify-start px-3 pb-3 [.border-t]:pt-3",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

const contentBoxGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
      sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
      "icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});

function ContentBoxGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="content-box-group"
      role="group"
      className={cn(
        "group/box-group relative flex w-full items-center border border-border shadow-xs transition-[color,box-shadow] outline-none dark:bg-primary/30",
        "h-auto min-h-0",

        // variants based on alignment
        "has-[>[data-align=inline-start]]:pl-2",
        "has-[>[data-align=inline-end]]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function ContentBoxGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof contentBoxGroupAddonVariants>) {
  const handleInteract = (e: React.MouseEvent | React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("button")) {
      return;
    }
    e.currentTarget.parentElement?.querySelector("input")?.focus();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      data-slot="content-box-group-addon"
      data-align={align}
      className={cn(
        contentBoxGroupAddonVariants({ align }),
        className,
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
      )}
      onClick={handleInteract}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleInteract(e);
        }
      }}
      {...props}
    />
  );
}

function ContentBoxGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> & VariantProps<typeof contentBoxGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(contentBoxGroupButtonVariants({ size }), className)}
      {...props}
    />
  );
}

function ContentBoxGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-base text-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}

function ContentBoxGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="content-box-group-button"
      className={cn("flex-1 size-full border-0 bg-secondary p-3 shadow-none", className)}
      {...props}
    />
  );
}

export { ContentBoxGroup, ContentBoxGroupAddon, ContentBoxGroupButton, ContentBoxGroupText, ContentBoxGroupContent };
