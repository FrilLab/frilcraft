import type { ComponentProps } from "react";
import { cn } from "cn";

function Badge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn("inline-flex w-fit items-center rounded-md border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Badge };
