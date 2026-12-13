"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { toast } from "@/components/ui/toast";
import {
  AI_PROVIDERS,
  detectProvider,
  getProviderPreset,
  type AIProviderId,
} from "@/lib/ai-providers";
import axios from "axios";
import { Loader2, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";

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

const AIProviderSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [summary, setSummary] = useState<ProviderSettings | null>(null);
  const [form, setForm] = useState<{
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

  const preset = getProviderPreset(form.providerId);
  const canSave =
    form.baseUrl.trim().length > 0 &&
    (!!form.apiKey.trim() ||
      !!preset.keyOptional ||
      (summary?.configured && summary.provider === form.providerId));

  useEffect(() => {
    let cancelled = false;

    axios
      .get<ProviderSettings>("/api/ai")
      .then(({ data }) => {
        if (cancelled) return;
        setSummary(data);
        setForm((prev) => ({
          ...prev,
          providerId: data.provider ?? detectProvider(data.baseUrl).id,
          baseUrl: data.baseUrl || DEFAULT_PROVIDER.baseUrl,
          model: data.model || DEFAULT_PROVIDER.defaultModel,
        }));
      })
      .catch(() => {
        toast.add({
          type: "error",
          title: "Could not load AI settings",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const changeProvider = (id: AIProviderId) => {
    const next = getProviderPreset(id);

    setForm((prev) => ({
      providerId: id,
      baseUrl: next.baseUrl || (id === "custom" ? prev.baseUrl : ""),
      model: next.defaultModel,
      apiKey: "",
    }));
  };

  const save = async () => {
    setSaving(true);

    try {
      const { data } = await axios.put<ProviderSettings>("/api/ai", {
        apiKey: form.apiKey.trim() || undefined,
        baseUrl: form.baseUrl.trim(),
        model: form.model.trim(),
      });

      setSummary(data);
      setForm((prev) => ({ ...prev, apiKey: "" }));
      toast.add({ type: "success", title: `${data.providerName} connected` });
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message ?? "Could not save the provider.")
        : "Could not save the provider.";

      toast.add({ type: "error", title: "Settings not saved", description: message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setRemoving(true);

    try {
      await axios.delete("/api/ai");
      setSummary(null);
      setForm({
        providerId: DEFAULT_PROVIDER.id,
        apiKey: "",
        baseUrl: DEFAULT_PROVIDER.baseUrl,
        model: DEFAULT_PROVIDER.defaultModel,
      });
      toast.add({ type: "success", title: "Provider key removed" });
    } catch {
      toast.add({ type: "error", title: "Could not remove the key" });
    } finally {
      setRemoving(false);
    }
  };

  return (
    <section className="rounded-xl border bg-card">
      <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold">AI provider</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Bring your own key. Stored encrypted, used only for your requests.
          </p>
        </div>
        {summary?.configured ? (
          <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            {summary.providerName}
            {summary.keyPreview ? ` ${summary.keyPreview}` : ""}
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Not connected
          </span>
        )}
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="provider" className="text-xs font-medium">
            Provider
          </label>
          <NativeSelect
            id="provider"
            className="w-full"
            value={form.providerId}
            disabled={loading}
            onChange={(e) =>
              changeProvider(e.target.value as AIProviderId)
            }
          >
            {AI_PROVIDERS.map((item) => (
              <NativeSelectOption key={item.id} value={item.id}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <p className="text-xs text-muted-foreground">{preset.description}</p>
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="api-key" className="text-xs font-medium">
            API key
            {preset.keyOptional && (
              <span className="ml-1 font-normal text-muted-foreground">
                (optional)
              </span>
            )}
          </label>
          <Input
            id="api-key"
            type="password"
            autoComplete="off"
            disabled={loading}
            placeholder={
              summary?.configured && summary.provider === form.providerId
                ? "Leave blank to keep the stored key"
                : preset.keyHint
            }
            value={form.apiKey}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, apiKey: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="base-url" className="text-xs font-medium">
            Base URL
          </label>
          <Input
            id="base-url"
            disabled={loading}
            placeholder={preset.baseUrl || "https://your-provider.com/v1"}
            value={form.baseUrl}
            onChange={(e) => {
              const baseUrl = e.target.value;
              setForm((prev) => ({
                ...prev,
                baseUrl,
                providerId: detectProvider(baseUrl).id,
              }));
            }}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="model" className="text-xs font-medium">
            Model
          </label>
          <Input
            id="model"
            disabled={loading}
            placeholder={preset.defaultModel || "model-name"}
            value={form.model}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, model: e.target.value }))
            }
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t px-5 py-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!summary?.configured || removing}
          onClick={remove}
          className="text-muted-foreground hover:text-destructive"
        >
          {removing ? <Loader2 className="animate-spin" /> : <Trash2 />}
          Remove key
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={save}
          disabled={loading || saving || !canSave}
        >
          {saving && <Loader2 className="animate-spin" />}
          Save provider
        </Button>
      </div>
    </section>
  );
};

export default AIProviderSettings;
