"use client";

import { Button } from "@/components/ui/button";
import axios from "axios";
import { Coins, RefreshCw } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

type UserSummary = {
  credits: number | null;
  name?: string | null;
  email?: string;
};

const CreditsCard = () => {
  const [credits, setCredits] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const { data } = await axios.get<UserSummary>("/api/users");
      setCredits(data.credits ?? null);
    } catch {
      setCredits(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Coins className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-sm font-semibold">Credits</h2>
            <p className="text-xs text-muted-foreground">
              1 credit per AI diagram generation.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Refresh credits"
          onClick={load}
          disabled={loading}
          className="text-muted-foreground"
        >
          <RefreshCw className={loading ? "animate-spin" : undefined} />
        </Button>
      </div>

      <p className="mt-4 text-3xl font-semibold tabular-nums">
        {loading ? "—" : (credits ?? "—")}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {credits === null
          ? "Account not synced yet. Open a board to sync."
          : credits > 0
            ? "Ready to generate diagrams."
            : "Out of credits. Generations are blocked until you top up."}
      </p>
    </section>
  );
};

export default CreditsCard;
