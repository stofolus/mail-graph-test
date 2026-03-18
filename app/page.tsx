import { EmailExplorer } from "@/components/email-explorer";
import { Mail } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
          <Mail className="size-5 text-primary" />
          <h1 className="text-lg font-semibold tracking-tight">
            Email Explorer
          </h1>
          <span className="text-xs text-muted-foreground">
            Microsoft Graph
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <EmailExplorer />
      </main>
    </div>
  );
}
