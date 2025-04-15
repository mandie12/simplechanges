import { cn } from "@/utils/utils";
import { CircleAlert } from "lucide-react";

export default function AlertBadge({
  className,
  color,
  size = 20,
}: {
  className?: string;
  color?: string;
  size?: number;
}) {
  const COLOR_CLASSES: Record<string, string> = {
    red: "bg-destructive", // Current node
    cyan: "bg-cyan-500", // Child node
    purple: "bg-primary",
  };

  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center border-white text-white w-6 h-6",
        color ? COLOR_CLASSES[color] : null,
        className
      )}
    >
      <CircleAlert size={size} />
    </div>
  );
}
