"use client";

import { ReactElement } from "react";
import { cn } from "@/utils/utils";
import {
  WifiOff,
  Wifi,
  Server,
  AppWindowMac,
  Orbit,
  Split,
  Home,
} from "lucide-react";

export default function Badge({
  className,
  label,
  extraLabelInfo,
  color,
  nodes,
  nodesClassName,
  online,
  offline,
  mac,
  capacity,
  dataTestId,
  roundedFull,
  l4SplittersConnected,
  homes,
}: {
  className?: string;
  label?: string;
  extraLabelInfo?: string;
  color?: string;
  nodes?: number | string;
  nodesClassName?: string;
  online?: boolean;
  offline?: boolean;
  mac?: boolean;
  capacity?: boolean;
  dataTestId?: string;
  roundedFull?: boolean;
  l4SplittersConnected?: boolean;
  homes?: boolean;
}) {
  interface Dictionary {
    [key: string]: string;
  }
  const DICTIONARY: Dictionary = {
    red: "bg-destructive",
    green: "bg-chart-1 ",
    amber: "bg-amber-600",
    grey: "bg-muted",
    pink: "bg-pink-700",
    cyan: "bg-cyan-500",
    blue: "bg-chart-4",
    purple: "bg-primary",
    orange: "bg-orange-600",
    white: "bg-white",
  };

  interface IconDictionary {
    [key: string]: ReactElement;
  }
  const ICONDICTIONARY: IconDictionary = {
    offline: (
      <div className="pr-1">
        <WifiOff size={13} />
      </div>
    ),
    online: (
      <div className="pr-1">
        <Wifi size={13} />
      </div>
    ),
    mac: (
      <div className="pr-1">
        <AppWindowMac size={13} />
      </div>
    ),
    capacity: (
      <div className="pr-1">
        <Orbit size={13} />
      </div>
    ),
  };

  return (
    <div
      data-testid={dataTestId}
      className={`flex px-1 text-xs font-semibold py-0.5 ${
        color ? `${DICTIONARY[color]}` : null
      } ${roundedFull ? `rounded-full` : `rounded-md`} ${className}`}
    >
      <div>
        {label ? (
          <div className="flex flex-row text-white  items-center justify-center ">
            {ICONDICTIONARY[label.toLowerCase()]}
            <div className="text-xs">{label}</div>
            <div className="text-xs pl-1">{extraLabelInfo}</div>
          </div>
        ) : null}

        {nodes || nodes === 0 ? (
          <div
            className={cn(
              "flex flex-row text-foreground items-center justify-center",
              nodesClassName
            )}
          >
            <div className="pl-1">
              {mac && <AppWindowMac size={13} />}
              {online && <Server size={13} />}
              {offline && <WifiOff size={13} />}
              {capacity && <Orbit size={13} />}
              {l4SplittersConnected && <Split size={13} />}
              {homes && <Home size={13} />}
            </div>
            <p className="font-medium ml-1">{nodes}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
