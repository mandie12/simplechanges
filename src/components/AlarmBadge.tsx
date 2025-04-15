import { cn } from "@/utils/utils";
import { BellRing } from "lucide-react";

export default function AlarmBadge({
  className,
  color,
  size = 13,
  dataTestId,
}: {
  className?: string;
  color?: string;
  size?: number;
  dataTestId?: string;
}) {
  interface Dictionary {
    [key: string]: string;
  }
  //red is current node
  //pink is parent node
  //cyan is child node

  const DICTIONARY: Dictionary = {
    red: "bg-destructive", //current node
    pink: "bg-pink-700", //parent node
    cyan: "bg-cyan-500", //child node
  };

  return (
    <div
      data-testid={dataTestId}
      className={`${cn(
        "flex items-center justify-center text-white rounded-full p-1 h-6 w-6",
        className
      )} ${color ? `${DICTIONARY[color]}` : null} `}
    >
      <BellRing size={size} />
    </div>
  );
}
