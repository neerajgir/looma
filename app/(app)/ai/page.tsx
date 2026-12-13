import AIProviderSettings from "@/components/custom/ai/AIProviderSettings";
import CreditsCard from "@/components/custom/dashboard/CreditsCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Coins, Layers, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import React from "react";

export const metadata = {
  title: "AI Helper · Looma",
};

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
        <div>
          <h1 className="text-2xl font-bold">AI Helper</h1>
          <p className="text-sm text-muted-foreground">
            Bring your own model key and let Looma draft diagrams on the canvas.
          </p>
        </div>
        <Button render={<Link href="/dashboard" />} className="w-fit">
          Go to boards
          <ArrowRight aria-hidden />
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <AIProviderSettings />

          <section className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4">
              <h2 className="text-sm font-semibold">How it works</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Three steps from prompt to diagram.
              </p>
            </div>

            <ol className="divide-y">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <li key={step.title} className="flex gap-3 px-5 py-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        <span className="mr-1 text-muted-foreground">
                          {index + 1}.
                        </span>
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="flex items-center gap-2 border-t px-5 py-3 text-xs text-muted-foreground">
              <Coins className="size-3.5" aria-hidden />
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
