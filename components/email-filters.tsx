"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker } from "@/components/date-range-picker";
import { Search, X } from "lucide-react";
import type { MailFolder, EmailFilters } from "@/lib/types";

interface EmailFiltersProps {
  folders: MailFolder[];
  filters: EmailFilters;
  onFiltersChange: (filters: EmailFilters) => void;
  onApply: () => void;
  loading?: boolean;
}

export function EmailFiltersBar({
  folders,
  filters,
  onFiltersChange,
  onApply,
  loading,
}: EmailFiltersProps) {
  const update = (partial: Partial<EmailFilters>) => {
    onFiltersChange({ ...filters, ...partial, page: 0 });
  };

  const clearFilters = () => {
    onFiltersChange({
      folderId: undefined,
      dateFrom: undefined,
      dateTo: undefined,
      sender: undefined,
      receiver: undefined,
      hasAttachments: undefined,
      page: 0,
    });
  };

  const hasActiveFilters =
    filters.folderId ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.sender ||
    filters.receiver ||
    filters.hasAttachments;

  return (
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Folder</Label>
          <Select
            value={filters.folderId || "all"}
            onValueChange={(v) =>
              update({ folderId: v === "all" ? undefined : v ?? undefined })
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All folders" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All folders</SelectItem>
              {folders.map((folder) => (
                <SelectItem key={folder.id} value={folder.id}>
                  {folder.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Date range</Label>
          <DateRangePicker
            from={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
            to={filters.dateTo ? new Date(filters.dateTo) : undefined}
            onFromChange={(d) =>
              update({ dateFrom: d?.toISOString() })
            }
            onToChange={(d) =>
              update({ dateTo: d?.toISOString() })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Sender</Label>
          <Input
            placeholder="sender@example.com"
            value={filters.sender || ""}
            onChange={(e) => update({ sender: e.target.value || undefined })}
            className="w-[200px]"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Recipient</Label>
          <Input
            placeholder="recipient@example.com"
            value={filters.receiver || ""}
            onChange={(e) => update({ receiver: e.target.value || undefined })}
            className="w-[200px]"
          />
        </div>

        <div className="flex items-center gap-2 pb-0.5">
          <Switch
            id="attachments-filter"
            checked={filters.hasAttachments || false}
            onCheckedChange={(checked) =>
              update({ hasAttachments: checked || undefined })
            }
          />
          <Label htmlFor="attachments-filter" className="text-sm">
            Has attachments
          </Label>
        </div>

        <div className="flex items-center gap-2 pb-0.5">
          <Button onClick={onApply} disabled={loading}>
            <Search className="size-3.5" />
            Search
          </Button>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clearFilters();
                setTimeout(onApply, 0);
              }}
            >
              <X className="size-3.5" />
              Clear
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
