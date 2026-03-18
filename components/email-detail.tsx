"use client";

import { useEffect, useState, useRef } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AttachmentList } from "@/components/attachment-list";
import type { EmailMessage, Attachment } from "@/lib/types";

interface EmailDetailProps {
  email: EmailMessage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userEmail: string;
}

export function EmailDetail({
  email,
  open,
  onOpenChange,
  userEmail,
}: EmailDetailProps) {
  const [fullEmail, setFullEmail] = useState<EmailMessage | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!email || !open) {
      setFullEmail(null);
      setAttachments([]);
      return;
    }

    const controller = new AbortController();
    const ue = encodeURIComponent(userEmail);

    async function fetchDetails() {
      setLoading(true);
      try {
        const [emailRes, attachRes] = await Promise.all([
          fetch(`/api/emails/${email!.id}?userEmail=${ue}`, {
            signal: controller.signal,
          }),
          email!.hasAttachments
            ? fetch(`/api/emails/${email!.id}/attachments?userEmail=${ue}`, {
                signal: controller.signal,
              })
            : Promise.resolve(null),
        ]);

        if (emailRes.ok) {
          setFullEmail(await emailRes.json());
        }
        if (attachRes?.ok) {
          const data = await attachRes.json();
          setAttachments(data.attachments || []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Failed to fetch email details:", err);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchDetails();
    return () => controller.abort();
  }, [email, open, userEmail]);

  useEffect(() => {
    if (!fullEmail?.body?.content || !iframeRef.current) return;

    const iframe = iframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              font-size: 14px;
              line-height: 1.5;
              color: #1a1a1a;
              margin: 0;
              padding: 0;
              overflow-wrap: break-word;
              word-break: break-word;
            }
            img { max-width: 100%; height: auto; }
            a { color: #2563eb; }
            table { max-width: 100%; }
          </style>
        </head>
        <body>${fullEmail.body.content}</body>
      </html>
    `;

    doc.open();
    doc.write(html);
    doc.close();

    const resizeObserver = new ResizeObserver(() => {
      if (doc.body) {
        iframe.style.height = doc.body.scrollHeight + "px";
      }
    });

    if (doc.body) {
      resizeObserver.observe(doc.body);
      iframe.style.height = doc.body.scrollHeight + "px";
    }

    return () => resizeObserver.disconnect();
  }, [fullEmail]);

  const displayEmail = fullEmail || email;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-lg leading-tight">
            {displayEmail?.subject || "(No subject)"}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-auto">
          <div className="space-y-4 px-6 pb-6">
            {loading ? (
              <div className="space-y-3 pt-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : displayEmail ? (
              <>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground w-12">
                      From
                    </span>
                    <span>
                      {displayEmail.from?.emailAddress?.name && (
                        <span className="font-medium">
                          {displayEmail.from.emailAddress.name}{" "}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        &lt;{displayEmail.from?.emailAddress?.address}&gt;
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground w-12">
                      To
                    </span>
                    <span className="text-muted-foreground">
                      {displayEmail.toRecipients
                        ?.map(
                          (r) =>
                            r.emailAddress.name || r.emailAddress.address
                        )
                        .join(", ")}
                    </span>
                  </div>
                  {fullEmail?.ccRecipients &&
                    fullEmail.ccRecipients.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-muted-foreground w-12">
                          Cc
                        </span>
                        <span className="text-muted-foreground">
                          {fullEmail.ccRecipients
                            .map(
                              (r) =>
                                r.emailAddress.name || r.emailAddress.address
                            )
                            .join(", ")}
                        </span>
                      </div>
                    )}
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground w-12">
                      Date
                    </span>
                    <span className="text-muted-foreground">
                      {format(
                        new Date(displayEmail.receivedDateTime),
                        "EEEE, MMMM d, yyyy 'at' h:mm a"
                      )}
                    </span>
                  </div>
                  {displayEmail.importance === "high" && (
                    <Badge variant="destructive" className="mt-1">
                      High importance
                    </Badge>
                  )}
                </div>

                {attachments.length > 0 && (
                  <>
                    <Separator />
                    <AttachmentList
                      emailId={displayEmail.id}
                      attachments={attachments}
                      userEmail={userEmail}
                    />
                  </>
                )}

                <Separator />

                <div className="min-h-[200px]">
                  {fullEmail?.body ? (
                    fullEmail.body.contentType === "html" ? (
                      <iframe
                        ref={iframeRef}
                        className="w-full border-0"
                        sandbox="allow-same-origin"
                        title="Email content"
                        style={{ minHeight: "200px" }}
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap text-sm font-sans">
                        {fullEmail.body.content}
                      </pre>
                    )
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {displayEmail.bodyPreview}
                    </p>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
