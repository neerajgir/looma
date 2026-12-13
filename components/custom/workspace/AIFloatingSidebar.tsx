"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  AI_PROVIDERS,
  detectProvider,
  getProviderPreset,
  type AIProviderId,
} from "@/lib/ai-providers";
import axios from "axios";
import {
  ArrowUpRight,
  Info,
  Loader2,
  Monitor,
  Network,
  PencilRuler,
  Settings2,
  Shapes,
  Smartphone,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";

const aiTools = [
  {
    id: "diagram",
    name: "Diagram",
    desc: "Turn plain text into shapes",
    icon: Shapes,
    tint: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    placeholder:
      "e.g. A four-step sales pipeline: lead, qualified, proposal, closed won.",
    instruction:
      "Name every node and group related items. Keep the layout left to right.",
    examples: [
      "Marketing funnel with 4 stages",
      "Org chart for a 12-person startup",
    ],
  },
  {
    id: "flowchart",
    name: "Flowchart",
    desc: "Step-by-step process flows",
    icon: PencilRuler,
    tint: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    placeholder:
      "e.g. Customer onboarding flow with email verification and a retry path.",
    instruction:
      "Order steps top to bottom, use diamonds for decisions, and label every branch.",
    examples: [
      "Checkout with payment failure handling",
      "Support ticket triage process",
    ],
  },
  {
    id: "workflow",
    name: "Workflow",
    desc: "Ideas into visual flows",
    icon: Workflow,
    tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    placeholder:
      "e.g. Content workflow from draft to publish with review and approval.",
    instruction:
      "Show owners or systems per step and mark handoffs between them.",
    examples: [
      "Design handoff from briefing to launch",
      "Invoice approval workflow",
    ],
  },
  {
    id: "architecture",
    name: "Architecture",
    desc: "System and service maps",
    icon: Network,
    tint: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    placeholder:
      "e.g. Next.js frontend, Node API, Postgres database, Redis cache, S3 storage.",
    instruction:
      "Group by layer or boundary, label protocols on connections, and note the data flow direction.",
    examples: [
      "Microservices for an e-commerce checkout",
      "Event-driven order processing system",
    ],
  },
  {
    id: "web-mockup",
    name: "Web Mockup",
    desc: "Website wireframes",
    icon: Monitor,
    tint: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    placeholder:
      "e.g. SaaS dashboard with sidebar navigation, KPI cards, and a chart area.",
    instruction:
      "Describe the page goal, key sections, and primary action. Use desktop width.",
    examples: [
      "Landing page with hero and pricing table",
      "Admin users table with filters",
    ],
  },
  {
    id: "mobile-mockup",
    name: "Mobile Mockup",
    desc: "Mobile app screens",
    icon: Smartphone,
    tint: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
    placeholder:
      "e.g. Food delivery app home screen with search, categories, and nearby restaurants.",
    instruction:
      "Describe one screen per request, portrait layout, and state the bottom navigation.",
    examples: [
      "Login screen with social sign-in",
      "Fitness app workout summary",
    ],
  },
] as const;

type ToolId = (typeof aiTools)[number]["id"];
type AITool = (typeof aiTools)[number];

type Props = {
  onClose?: () => void;
  loading?: boolean;
  onGenerate?: (payload: {
    mode: ToolId;
    prompt: string;
    instruction: AITool["instruction"];
  }) => void;
};

type ProviderSettings = {
  configured: boolean;
  provider: AIProviderId;
  providerName: string;
  baseUrl: string;
  model: string;
  keyPreview: string | null;
  keyOptional: boolean;
};

const DEFAULT_PROVIDER = AI_PROVIDERS[0];

const AIFloatingSidebar = ({ onClose, loading = false, onGenerate }: Props) => {
  const [mode, setMode] = useState<ToolId>("diagram");
  const [prompt, setPrompt] = useState("");

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [provider, setProvider] = useState<ProviderSettings | null>(null);
  const [settingsForm, setSettingsForm] = useState<{
    providerId: AIProviderId;
    apiKey: string;
    baseUrl: string;
    model: string;
  }>({
    providerId: DEFAULT_PROVIDER.id,
    apiKey: "",
    baseUrl: DEFAULT_PROVIDER.baseUrl,
    model: DEFAULT_PROVIDER.defaultModel,
  });

  const activeTool: AITool =
    aiTools.find((tool) => tool.id === mode) ?? aiTools[0];
  const activePreset = getProviderPreset(settingsForm.providerId);
  const canGenerate = prompt.trim().length > 0 && !loading;
  const canSaveSettings =
    settingsForm.baseUrl.trim().length > 0 &&
    (!!settingsForm.apiKey.trim() ||
      !!activePreset.keyOptional ||
      (provider?.configured && provider.provider === settingsForm.providerId));

  useEffect(() => {
    let cancelled = false;

    axios
      .get<ProviderSettings>("/api/ai")
      .then(({ data }) => {
        if (cancelled) return;
        setProvider(data);
        setSettingsForm((prev) => ({
          ...prev,
          providerId:
            data.provider ?? detectProvider(data.baseUrl).id,
          baseUrl: data.baseUrl || DEFAULT_PROVIDER.baseUrl,
          model: data.model || DEFAULT_PROVIDER.defaultModel,
        }));
        if (!data.configured) setSettingsOpen(true);
      })
      .catch(() => {
        // Settings are optional for rendering; generation reports its own errors.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleProviderChange = (id: AIProviderId) => {
    const preset = getProviderPreset(id);

    setSettingsForm((prev) => ({
      providerId: id,
      // Keep an Azure/custom deployment URL the user already typed.
      baseUrl: preset.baseUrl || (preset.id === "custom" ? prev.baseUrl : ""),
      model: preset.defaultModel,
      // A key is provider-scoped: never carry it across providers.
      apiKey: "",
    }));
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);

    try {
      const { data } = await axios.put<ProviderSettings>("/api/ai", {
        apiKey: settingsForm.apiKey.trim() || undefined,
        baseUrl: settingsForm.baseUrl.trim(),
        model: settingsForm.model.trim(),
      });

      setProvider(data);
      setSettingsForm((prev) => ({ ...prev, apiKey: "" }));
      setSettingsOpen(false);
      toast.add({ type: "success", title: `${data.providerName} connected` });
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message ??
          "Could not save the AI provider settings.")
        : "Could not save the AI provider settings.";

      toast.add({ type: "error", title: "Settings not saved", description: message });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleGenerate = () => {
    if (!canGenerate) return;
    onGenerate?.({
      mode,
      prompt: prompt.trim(),
      instruction: activeTool.instruction,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose?.();
      return;
    }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div
      role="dialog"
      aria-labelledby="ai-helper-title"
      onKeyDown={handleKeyDown}
      className="absolute bottom-16 right-4 z-50 flex w-95 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl"
    >
      <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <div className="space-y-0.5">
            <h2
              id="ai-helper-title"
              className="text-sm font-semibold leading-none"
            >
              AI Helper
            </h2>
            <p className="text-xs text-muted-foreground">
              Turn ideas into visuals in seconds.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={settingsOpen ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label="AI provider settings"
            aria-pressed={settingsOpen}
            onClick={() => setSettingsOpen((open) => !open)}
            className="-mt-1 text-muted-foreground"
          >
            <Settings2 />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close AI helper"
            onClick={onClose}
            className="-mr-1 -mt-1 text-muted-foreground"
          >
            <X />
          </Button>
        </div>
      </header>

      <div className="max-h-[min(40vh,280px)] overflow-y-auto px-4 py-3.5">
        {settingsOpen ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground">
                Your AI provider
              </p>
              {provider?.configured ? (
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                  {provider.providerName}
                  {provider.keyPreview ? ` ${provider.keyPreview}` : ""}
                </span>
              ) : (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  Not connected
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div className="space-y-1">
                <label
                  htmlFor="ai-provider"
                  className="text-[11px] font-medium text-foreground"
                >
                  Provider
                </label>
                <NativeSelect
                  id="ai-provider"
                  className="w-full"
                  size="sm"
                  value={settingsForm.providerId}
                  onChange={(e) =>
                    handleProviderChange(e.target.value as AIProviderId)
                  }
                >
                  {AI_PROVIDERS.map((preset) => (
                    <NativeSelectOption key={preset.id} value={preset.id}>
                      {preset.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <p className="text-[10px] leading-snug text-muted-foreground">
                  {activePreset.description}
                </p>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ai-key"
                  className="flex items-center justify-between gap-2 text-[11px] font-medium text-foreground"
                >
                  API key
                  {activePreset.keyOptional && (
                    <span className="text-[10px] font-normal text-muted-foreground">
                      optional
                    </span>
                  )}
                </label>
                <Input
                  id="ai-key"
                  type="password"
                  autoComplete="off"
                  placeholder={
                    provider?.configured &&
                    provider.provider === settingsForm.providerId
                      ? "Leave blank to keep the stored key"
                      : activePreset.keyHint
                  }
                  value={settingsForm.apiKey}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      apiKey: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ai-base-url"
                  className="text-[11px] font-medium text-foreground"
                >
                  Base URL
                </label>
                <Input
                  id="ai-base-url"
                  placeholder={
                    activePreset.baseUrl ||
                    "https://your-provider.com/v1"
                  }
                  value={settingsForm.baseUrl}
                  onChange={(e) => {
                    const baseUrl = e.target.value;
                    setSettingsForm((prev) => ({
                      ...prev,
                      baseUrl,
                      providerId: detectProvider(baseUrl).id,
                    }));
                  }}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ai-model"
                  className="text-[11px] font-medium text-foreground"
                >
                  Model
                </label>
                <Input
                  id="ai-model"
                  placeholder={
                    activePreset.defaultModel || "model-name"
                  }
                  value={settingsForm.model}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      model: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <p className="text-[11px] leading-snug text-muted-foreground">
              Works with any OpenAI-compatible endpoint. The key is encrypted at
              rest and used only for your requests.
            </p>

            <Button
              type="button"
              size="sm"
              className="w-full gap-1.5"
              onClick={handleSaveSettings}
              disabled={savingSettings || !canSaveSettings}
            >
              {savingSettings && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              )}
              Save provider
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
          {aiTools.map((tool) => {
            const Icon = tool.icon;
            const isSelected = mode === tool.id;

            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setMode(tool.id)}
                className={`group flex flex-col gap-2 rounded-lg border p-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 ${
                  isSelected
                    ? "border-primary/40 bg-primary/5"
                    : "border-border bg-card hover:bg-muted/60"
                }`}
              >
                <span
                  className={`flex size-7 items-center justify-center rounded-md ${tool.tint}`}
                >
                  <Icon className="size-3.5" aria-hidden />
                </span>
                <span className="w-full">
                  <span className="flex items-center gap-1 text-xs font-medium text-foreground">
                    {tool.name}
                    <ArrowUpRight
                      aria-hidden
                      className="ml-auto size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-[11px] leading-tight text-muted-foreground">
                    {tool.desc}
                  </span>
                </span>
              </button>
            );
          })}
          </div>
        )}
      </div>

      {!settingsOpen && (
        <div className="space-y-2.5 border-t border-border bg-muted/30 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ai-prompt"
            className="text-xs font-medium text-foreground"
          >
            Describe what you want to create
          </label>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
            {activeTool.name}
          </span>
        </div>

        <Textarea
          id="ai-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={2}
          placeholder={activeTool.placeholder}
          aria-describedby="ai-prompt-instruction"
          className="resize-none bg-background text-sm"
        />

        <div
          id="ai-prompt-instruction"
          className="flex gap-1.5 text-[11px] leading-snug text-muted-foreground"
        >
          <Info aria-hidden className="mt-0.5 size-3 shrink-0" />
          <p>{activeTool.instruction}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activeTool.examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setPrompt(example)}
              className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {example}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] leading-none text-muted-foreground">
            <kbd className="rounded border border-border bg-background px-1 py-0.5 font-sans text-[10px]">
              Ctrl
            </kbd>
            {" + "}
            <kbd className="rounded border border-border bg-background px-1 py-0.5 font-sans text-[10px]">
              Enter
            </kbd>{" "}
            to generate
          </span>
          <Button
            type="button"
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="gap-1.5"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="size-4" aria-hidden />
            )}
            {loading ? "Generating" : "Generate"}
          </Button>
        </div>
      </div>
      )}
    </div>
  );
};

export default AIFloatingSidebar;
