import AIProviderSettings from "@/components/custom/ai/AIProviderSettings";
import CreditsCard from "@/components/custom/dashboard/CreditsCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Coins, Layers, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import React from "react";

const steps = [
  {
    icon: Wand2,
    title: "Connect a provider",
    description:
      "Add an OpenAI-compatible key: OpenAI, OpenRouter, Groq, Gemini, Mistral, DeepSeek, Together, or a local runtime.",
  },
  {
    icon: Layers,
    title: "Open a board",
    description:
      "Boards are where diagrams land. Start a new one or pick an existing board from your dashboard.",
  },
  {
    icon: Sparkles,
    title: "Generate",
    description:
      "Use the AI panel inside the canvas to describe a flow, choose a tool, and insert the result. One credit per generation.",
  },
];

const AIHelperPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="paper-surface p-5 sm:p-6 deckled">
          <div className="flex items-center gap-2 mb-2">
            <span className="fold-number-lg text-[var(--orizuru-gold)]">
              <Sparkles className="size-5" />
            </span>
            <h1 className="font-serif text-2xl font-medium text-[var(--orizuru-sumi)]">AI Helper</h1>
          </div>
          <p className="text-sm text-[var(--orizuru-sumi-muted)]">
            Bring your own model key and let Looma draft diagrams on the canvas.
          </p>
        </div>
        <Button render={<Link href="/dashboard" />} className="w-fit sm:w-auto gap-2">
          Go to boards
          <ArrowRight />
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <AIProviderSettings />

          <section className="paper-surface-elevated deckled border border-[var(--orizuru-crease-light)]">
            <div className="border-b border-[var(--orizuru-crease-light)] px-5 py-4">
              <h2 className="font-medium text-[var(--orizuru-sumi)]">How it works</h2>
              <p className="mt-0.5 text-xs text-[var(--orizuru-sumi-muted)]">
                Three steps from prompt to diagram.
              </p>
            </div>

            <ol className="divide-y divide-[var(--orizuru-crease-light)]">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="flex gap-3 px-5 py-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--orizuru-vermilion)]/10 text-[var(--orizuru-vermilion)]">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--orizuru-sumi)]">
                        <span className="mr-1 text-[var(--orizuru-gold)] font-mono">
                          {index + 1}.
                        </span>
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--orizuru-sumi-muted)]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="flex items-center gap-2 border-t border-[var(--orizuru-crease-light)] px-5 py-3 text-xs text-[var(--orizuru-sumi-muted)]">
              <Coins className="size-3.5 text-[var(--orizuru-gold)]" aria-hidden />
              Credits are only charged when a generation succeeds.
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <CreditsCard />
        </div>
      </div>
    </div>
  );
};

export default AIHelperPage;