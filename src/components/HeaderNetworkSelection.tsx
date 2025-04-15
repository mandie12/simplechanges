"use client";

import * as React from "react";
import { ChevronsUpDown } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function HeaderNetworkSlection() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <span className="px-3 py-[3px] border border-border border-r-0 bg-accent rounded-tl-md rounded-bl-md">
        Network
      </span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-[200px] justify-between p-0 h-8 rounded-tl-none rounded-bl-none"
          >
            <span className="pl-2">XGS PON</span>
            <ChevronsUpDown className="opacity-50 text-sidebar-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0">
          <p className="p-2">XGS PON</p>
        </PopoverContent>
      </Popover>
    </>
  );
}
