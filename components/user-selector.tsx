"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GraphUser } from "@/lib/types";

interface UserSelectorProps {
  value: string;
  onChange: (email: string) => void;
}

export function UserSelector({ value, onChange }: UserSelectorProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GraphUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedName, setSelectedName] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const search = useCallback(async (term: string) => {
    if (term.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/users?search=${encodeURIComponent(term)}`
      );
      if (res.ok) {
        const data = await res.json();
        setResults(data.users);
      }
    } catch (err) {
      console.error("Failed to search users:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (val: string) => {
    setQuery(val);
    setOpen(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 300);
  };

  const handleSelect = (user: GraphUser) => {
    const email = user.mail || user.userPrincipalName;
    onChange(email);
    setSelectedName(user.displayName);
    setQuery("");
    setOpen(false);
    setResults([]);
  };

  const handleClear = () => {
    onChange("");
    setSelectedName("");
    setQuery("");
    setResults([]);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (value) {
    return (
      <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5">
        <Users className="size-4 text-muted-foreground" />
        <div className="text-sm">
          {selectedName && (
            <span className="font-medium">{selectedName} </span>
          )}
          <span className="text-muted-foreground">{value}</span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={handleClear}
          className="ml-auto"
        >
          <X className="size-3" />
        </Button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">
          Select a user mailbox to explore
        </Label>
        <div className="relative">
          <Users className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={query}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            className="pl-8 w-[400px]"
          />
          {loading && (
            <Loader2 className="absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-[400px] rounded-lg border bg-popover p-1 shadow-md">
          {results.map((user) => (
            <button
              key={user.id}
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted"
              onClick={() => handleSelect(user)}
            >
              <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                {user.displayName?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{user.displayName}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {user.mail || user.userPrincipalName}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {open && query.length >= 2 && !loading && results.length === 0 && (
        <div className="absolute z-50 mt-1 w-[400px] rounded-lg border bg-popover p-4 text-center text-sm text-muted-foreground shadow-md">
          No users found
        </div>
      )}
    </div>
  );
}
