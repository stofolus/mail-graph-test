"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  from?: Date;
  to?: Date;
  onFromChange: (date: Date | undefined) => void;
  onToChange: (date: Date | undefined) => void;
}

export function DateRangePicker({
  from,
  to,
  onFromChange,
  onToChange,
}: DateRangePickerProps) {
  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-[150px] justify-start text-left font-normal",
            !from && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-1.5 size-3.5" />
          {from ? format(from, "MMM d, yyyy") : "From date"}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={from}
            onSelect={onFromChange}
          />
        </PopoverContent>
      </Popover>
      <span className="text-muted-foreground text-sm">–</span>
      <Popover>
        <PopoverTrigger
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-[150px] justify-start text-left font-normal",
            !to && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-1.5 size-3.5" />
          {to ? format(to, "MMM d, yyyy") : "To date"}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={to}
            onSelect={onToChange}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
