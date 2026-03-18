"use client";

import { format } from "date-fns";
import { Paperclip } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { EmailMessage } from "@/lib/types";

interface EmailListProps {
  emails: EmailMessage[];
  loading: boolean;
  page: number;
  hasNextPage: boolean;
  onPageChange: (page: number) => void;
  onSelectEmail: (email: EmailMessage) => void;
}

export function EmailList({
  emails,
  loading,
  page,
  hasNextPage,
  onPageChange,
  onSelectEmail,
}: EmailListProps) {
  if (loading) {
    return (
      <div className="space-y-2 rounded-lg border p-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-2">
            <Skeleton className="h-4 w-[120px]" />
            <Skeleton className="h-4 w-[180px]" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-[80px]" />
          </div>
        ))}
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border text-muted-foreground">
        No emails found. Try adjusting your filters.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[160px]">Date</TableHead>
              <TableHead className="w-[200px]">From</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {emails.map((email) => (
              <TableRow
                key={email.id}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-muted/50",
                  !email.isRead && "bg-primary/2"
                )}
                onClick={() => onSelectEmail(email)}
              >
                <TableCell className="text-sm text-muted-foreground">
                  {format(
                    new Date(email.receivedDateTime),
                    "MMM d, yyyy h:mm a"
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    {!email.isRead && (
                      <span className="inline-block size-1.5 rounded-full bg-primary" />
                    )}
                    <span
                      className={cn(
                        "truncate text-sm",
                        !email.isRead && "font-semibold"
                      )}
                    >
                      {email.from?.emailAddress?.name ||
                        email.from?.emailAddress?.address ||
                        "Unknown"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <span
                      className={cn(
                        "text-sm",
                        !email.isRead && "font-semibold"
                      )}
                    >
                      {email.subject || "(No subject)"}
                    </span>
                    {email.importance === "high" && (
                      <Badge variant="destructive" className="ml-2 text-[10px]">
                        Important
                      </Badge>
                    )}
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {email.bodyPreview}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  {email.hasAttachments && (
                    <Paperclip className="size-3.5 text-muted-foreground" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page + 1}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 0}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={!hasNextPage}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
