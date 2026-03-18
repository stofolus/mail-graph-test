"use client";

import { useCallback, useEffect, useState } from "react";
import { UserSelector } from "@/components/user-selector";
import { EmailFiltersBar } from "@/components/email-filters";
import { EmailList } from "@/components/email-list";
import { EmailDetail } from "@/components/email-detail";
import type { EmailMessage, MailFolder, EmailFilters } from "@/lib/types";

export function EmailExplorer() {
  const [userEmail, setUserEmail] = useState("");
  const [folders, setFolders] = useState<MailFolder[]>([]);
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [filters, setFilters] = useState<EmailFilters>({ page: 0 });
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userEmail) {
      setFolders([]);
      return;
    }
    async function fetchFolders() {
      try {
        const res = await fetch(
          `/api/folders?userEmail=${encodeURIComponent(userEmail)}`
        );
        if (res.ok) {
          const data = await res.json();
          setFolders(data.folders);
        }
      } catch (err) {
        console.error("Failed to fetch folders:", err);
      }
    }
    fetchFolders();
  }, [userEmail]);

  const fetchEmails = useCallback(
    async (currentFilters: EmailFilters) => {
      if (!userEmail) return;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("userEmail", userEmail);
        if (currentFilters.folderId)
          params.set("folderId", currentFilters.folderId);
        if (currentFilters.dateFrom)
          params.set("dateFrom", currentFilters.dateFrom);
        if (currentFilters.dateTo)
          params.set("dateTo", currentFilters.dateTo);
        if (currentFilters.sender)
          params.set("sender", currentFilters.sender);
        if (currentFilters.receiver)
          params.set("receiver", currentFilters.receiver);
        if (currentFilters.hasAttachments)
          params.set("hasAttachments", "true");
        if (currentFilters.page)
          params.set("page", String(currentFilters.page));

        const res = await fetch(`/api/emails?${params.toString()}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to fetch emails");
        }
        const data = await res.json();
        setEmails(data.emails);
        setHasNextPage(data.nextPage);
      } catch (err) {
        setError((err as Error).message);
        setEmails([]);
      } finally {
        setLoading(false);
      }
    },
    [userEmail]
  );

  useEffect(() => {
    if (userEmail) {
      fetchEmails(filters);
    }
  }, [fetchEmails, filters, userEmail]);

  const handleUserChange = (email: string) => {
    setUserEmail(email);
    setFilters({ page: 0 });
    setEmails([]);
    setFolders([]);
    setError(null);
    setSelectedEmail(null);
    setDetailOpen(false);
  };

  const handleApply = () => {
    setFilters((prev) => ({ ...prev, page: 0 }));
    fetchEmails({ ...filters, page: 0 });
  };

  const handlePageChange = (page: number) => {
    const updated = { ...filters, page };
    setFilters(updated);
    fetchEmails(updated);
  };

  const handleSelectEmail = (email: EmailMessage) => {
    setSelectedEmail(email);
    setDetailOpen(true);
  };

  return (
    <div className="space-y-4">
      <UserSelector value={userEmail} onChange={handleUserChange} />

      {userEmail && (
        <>
          <EmailFiltersBar
            folders={folders}
            filters={filters}
            onFiltersChange={setFilters}
            onApply={handleApply}
            loading={loading}
          />

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <EmailList
            emails={emails}
            loading={loading}
            page={filters.page || 0}
            hasNextPage={hasNextPage}
            onPageChange={handlePageChange}
            onSelectEmail={handleSelectEmail}
          />

          <EmailDetail
            email={selectedEmail}
            open={detailOpen}
            onOpenChange={setDetailOpen}
            userEmail={userEmail}
          />
        </>
      )}
    </div>
  );
}
