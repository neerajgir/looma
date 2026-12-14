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
    <section className="paper-surface-elevated deckled p-5 border border-[var(--orizuru-crease-light)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--orizuru-gold)]/10 text-[var(--orizuru-gold)]">
            <Coins className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="font-medium text-[var(--orizuru-sumi)]">Credits</h2>
            <p className="text-xs text-[var(--orizuru-sumi-muted)]">
              1 credit per AI diagram generation.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Refresh credits"
          onClick={load}
          disabled={loading}
          className="text-[var(--orizuru-sumi-muted)] hover:text-[var(--orizuru-vermilion)] hover:bg-[var(--orizuru-vermilion)]/10"
        >
          <RefreshCw className={loading ? "animate-spin" : undefined} size={16} />
        </Button>
      </div>

      <p className="mt-4 text-3xl font-semibold tabular-nums text-[var(--orizuru-sumi)]">
        {loading ? (
          <span className="text-[var(--orizuru-sumi-muted)]">—</span>
        ) : credits === null ? (
          <span className="text-[var(--orizuru-sumi-muted)]">—</span>
        ) : (
          credits
        )}
      </p>
      <p className="mt-1 text-xs text-[var(--orizuru-sumi-muted)]">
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