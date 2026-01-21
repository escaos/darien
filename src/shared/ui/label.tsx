import { cn } from "@/lib/utils";
import * as React from "react";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(({ className, ...props }, ref) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: shared label component forwards htmlFor
  <label
    ref={ref}
    className={cn(
      "text-sm font-semibold text-[#d9e4ff] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-black",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
