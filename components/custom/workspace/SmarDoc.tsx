"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { WORKSPACE_EVENTS } from "@/lib/workspace-events";
import axios from "axios";
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Props = {
  projectId?: string;
  shareToken?: string;
  active?: boolean;
};

type Doc = {
  title: string;
  markdown: string;
  updatedAt: string | null;
};

function inlineNodes(text: string, keyPrefix: string): React.ReactNode[] {
  const pattern =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern).filter((part) => part !== "");

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={key}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = link[2].trim();
      const safeHref = /^(https?:\/\/|mailto:|\/|#)/i.test(href)
        ? href
        : null;

      if (!safeHref) {
        return <React.Fragment key={key}>{link[1]}</React.Fragment>;
      }

      return (
        <a
          key={key}
          href={safeHref}
          target="_blank"
          rel="noreferrer noopener"
          className="font-medium text-primary underline underline-offset-2"
        >
          {link[1]}
        </a>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function Markdown({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => {
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const rendered: React.ReactNode[] = [];
    let index = 0;

    while (index < lines.length) {
      const line = lines[index];

      if (!line.trim()) {
        index += 1;
        continue;
      }

      if (line.trim().startsWith("```")) {
        const code: string[] = [];
        index += 1;

        while (index < lines.length && !lines[index].trim().startsWith("```")) {
          code.push(lines[index]);
          index += 1;
        }

        index += 1;
        rendered.push(
          <pre
            key={`code-${index}`}
            className="overflow-x-auto rounded-lg border bg-muted/60 p-3 text-sm"
          >
            <code>{code.join("\n")}</code>
          </pre>
        );
        continue;
      }

      const heading = line.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        const level = heading[1].length;
        const content = inlineNodes(heading[2], `h-${index}`);
        const className =
          level === 1
            ? "mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
            : level === 2
              ? "mt-6 text-lg font-semibold tracking-tight sm:text-xl"
              : "mt-5 text-base font-semibold";

        rendered.push(
          level === 1 ? (
            <h1 key={`h-${index}`} className={className}>
              {content}
            </h1>
          ) : level === 2 ? (
            <h2 key={`h-${index}`} className={className}>
              {content}
            </h2>
          ) : (
            <h3 key={`h-${index}`} className={className}>
              {content}
            </h3>
          )
        );
        index += 1;
        continue;
      }

      if (/^[-*+]\s+/.test(line)) {
        const items: string[] = [];

        while (index < lines.length && /^[-*+]\s+/.test(lines[index])) {
          items.push(lines[index].replace(/^[-*+]\s+/, ""));
          index += 1;
        }

        rendered.push(
          <ul key={`ul-${index}`} className="list-disc space-y-1.5 pl-5">
            {items.map((item, itemIndex) => (
              <li key={`li-${index}-${itemIndex}`}>
                {inlineNodes(item, `li-${index}-${itemIndex}`)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        const items: string[] = [];

        while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
          items.push(lines[index].replace(/^\d+\.\s+/, ""));
          index += 1;
        }

        rendered.push(
          <ol key={`ol-${index}`} className="list-decimal space-y-1.5 pl-5">
            {items.map((item, itemIndex) => (
              <li key={`oli-${index}-${itemIndex}`}>
                {inlineNodes(item, `oli-${index}-${itemIndex}`)}
              </li>
            ))}
          </ol>
        );
        continue;
      }

      if (line.trim().startsWith(">")) {
        rendered.push(
          <blockquote
            key={`quote-${index}`}
            className="border-l-2 border-primary/50 pl-4 text-muted-foreground"
          >
            {inlineNodes(line.replace(/^>\s?/, ""), `q-${index}`)}
          </blockquote>
        );
        index += 1;
        continue;
      }

      if (/^-{3,}$/.test(line.trim())) {
        rendered.push(<hr key={`hr-${index}`} />);
        index += 1;
        continue;
      }

      const paragraph: string[] = [];

      while (
        index < lines.length &&
        lines[index].trim() &&
        !/^(#{1,4})\s+/.test(lines[index]) &&
        !/^[-*+]\s+/.test(lines[index]) &&
        !/^\d+\.\s+/.test(lines[index]) &&
        !lines[index].trim().startsWith("```") &&
        !lines[index].trim().startsWith(">")
      ) {
        paragraph.push(lines[index].trim());
        index += 1;
      }

      rendered.push(
        <p key={`p-${index}`}>
          {inlineNodes(paragraph.join(" "), `p-${index}`)}
        </p>
      );
    }

    return rendered;
  }, [markdown]);

  return <div className="space-y-3 leading-relaxed">{blocks}</div>;
}

const SmarDoc = ({ projectId, shareToken, active = true }: Props) => {
  const params = useParams<{ projectid?: string }>();
  const boardId = projectId ?? params?.projectid;

  const [doc, setDoc] = useState<Doc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const firstLoadRef = useRef(true);

  const load = useCallback(
    async (silent = false) => {
      if (!boardId) {
        setLoading(false);
        return;
      }

      if (silent) setRefreshing(true);

      try {
        const { data } = await axios.get<{ doc: Doc | null }>("/api/docs", {
          params: { projectId: boardId, token: shareToken },
        });

        setDoc(data.doc);
        setError(null);
      } catch {
        if (!silent) setError("Could not load this doc.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [boardId, shareToken]
  );

  useEffect(() => {
    if (!active) return;

    load(!firstLoadRef.current);
    firstLoadRef.current = false;
  }, [active, load]);

  useEffect(() => {
    const handleUpdate = () => load(true);
    window.addEventListener(WORKSPACE_EVENTS.docUpdated, handleUpdate);

    return () =>
      window.removeEventListener(WORKSPACE_EVENTS.docUpdated, handleUpdate);
  }, [load]);

  useEffect(() => {
    if (!boardId || !active) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) load(true);
    }, 5000);

    return () => clearInterval(timer);
  }, [active, boardId, load]);

  const copy = async () => {
    if (!doc) return;

    try {
      await navigator.clipboard.writeText(doc.markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      toast.add({ type: "success", title: "Doc copied" });
    } catch {
      toast.add({ type: "error", title: "Could not copy the doc" });
    }
  };

  const download = () => {
    if (!doc) return;

    const slug =
      doc.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "looma-doc";
    const blob = new Blob([doc.markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `${slug}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Loading doc...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <FileText className="size-8 text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button variant="outline" size="sm" onClick={() => load()}>
          <RefreshCw aria-hidden />
          Try again
        </Button>
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <FileText className="size-6" aria-hidden />
        </span>
        <div className="space-y-1">
          <h2 className="font-semibold">No doc yet</h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            Open the AI helper on the whiteboard and generate a diagram. Looma
            writes a companion doc here at the same time.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => load(true)}>
          <RefreshCw aria-hidden />
          Check again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Doc
          </p>
          <h2 className="truncate text-sm font-semibold">{doc.title}</h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {doc.updatedAt && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Updated {new Date(doc.updatedAt).toLocaleString()}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => load(true)}
            disabled={refreshing}
            aria-label="Refresh doc"
          >
            <RefreshCw
              aria-hidden
              className={refreshing ? "animate-spin" : undefined}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="outline" size="sm" onClick={copy}>
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            <span className="hidden sm:inline">Copy</span>
          </Button>
          <Button variant="outline" size="sm" onClick={download}>
            <Download aria-hidden />
            <span className="hidden sm:inline">Download</span>
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <article className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
          <Markdown markdown={doc.markdown} />
        </article>
      </div>
    </div>
  );
};

export default SmarDoc;
