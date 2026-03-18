"use client";

import { Button } from "@/components/ui/button";
import { Download, FileIcon, Loader2 } from "lucide-react";
import type { Attachment } from "@/lib/types";
import { useState } from "react";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface AttachmentListProps {
  emailId: string;
  attachments: Attachment[];
  userEmail: string;
}

export function AttachmentList({
  emailId,
  attachments,
  userEmail,
}: AttachmentListProps) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const nonInline = attachments.filter((a) => !a.isInline);

  if (nonInline.length === 0) return null;

  const handleDownload = async (attachment: Attachment) => {
    setDownloading(attachment.id);
    try {
      const response = await fetch(
        `/api/emails/${emailId}/attachments/${attachment.id}?userEmail=${encodeURIComponent(userEmail)}`
      );
      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = attachment.name;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to download attachment:", error);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-muted-foreground">
        Attachments ({nonInline.length})
      </h4>
      <div className="flex flex-wrap gap-2">
        {nonInline.map((attachment) => (
          <Button
            key={attachment.id}
            variant="outline"
            size="sm"
            className="h-auto gap-2 px-3 py-2"
            onClick={() => handleDownload(attachment)}
            disabled={downloading === attachment.id}
          >
            {downloading === attachment.id ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <FileIcon className="size-3.5" />
            )}
            <div className="text-left">
              <div className="text-xs font-medium">{attachment.name}</div>
              <div className="text-xs text-muted-foreground">
                {formatFileSize(attachment.size)}
              </div>
            </div>
            <Download className="ml-1 size-3" />
          </Button>
        ))}
      </div>
    </div>
  );
}
