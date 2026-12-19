import React, { useState } from "react";
import { Link } from "wouter";
import { Check, Copy, ExternalLink } from "lucide-react";

interface SafeMarkdownProps {
  content: string;
}

function isSafeUrl(url: string): { safe: boolean; isInternal: boolean } {
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { safe: true, isInternal: true };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return { safe: true, isInternal: false };
    }
  } catch {
    // Invalid URL
  }
  return { safe: false, isInternal: false };
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  };

  return (
    <div className="my-2 rounded-lg border border-border bg-muted/70 overflow-hidden text-xs">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border bg-muted text-muted-foreground">
        <span className="font-mono uppercase tracking-wider text-[10px]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] font-medium hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1.5 py-0.5"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-500" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto font-mono leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  // Tokenize links [label](url), inline code `...`, bold **...**, italic *...*
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const splitIdx = part.indexOf("](");
      const label = part.slice(1, splitIdx);
      const url = part.slice(splitIdx + 2, -1);
      const { safe, isInternal } = isSafeUrl(url);

      if (!safe) {
        return <span key={key}>{label}</span>;
      }

      if (isInternal) {
        return (
          <Link
            key={key}
            href={url}
            className="text-primary underline underline-offset-2 hover:opacity-80 font-medium"
          >
            {label}
          </Link>
        );
      }

      return (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-primary underline underline-offset-2 hover:opacity-80 font-medium"
        >
          <span>{label}</span>
          <ExternalLink className="w-3 h-3 inline shrink-0" />
        </a>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-muted text-foreground font-mono text-[0.85em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={key} className="font-semibold text-foreground">
          {renderInline(part.slice(2, -2), `${key}-b`)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={key} className="italic">
          {renderInline(part.slice(1, -1), `${key}-i`)}
        </em>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function renderTextSegment(segment: string, segIdx: number): React.ReactNode {
  const lines = segment.split(/\r\n|\r|\n/);
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      nodes.push(
        <ul key={`ul-${segIdx}-${i}`} className="my-1.5 pl-4 list-disc space-y-1">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item, `ul-${segIdx}-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Numbered list (preserve start number if > 1)
    const olStartMatch = trimmed.match(/^(\d+)\.\s+/);
    if (olStartMatch) {
      const startNum = parseInt(olStartMatch[1], 10);
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      nodes.push(
        <ol
          key={`ol-${segIdx}-${i}`}
          start={startNum !== 1 ? startNum : undefined}
          className="my-1.5 pl-4 list-decimal space-y-1"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item, `ol-${segIdx}-${i}-${idx}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Heading lines (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      nodes.push(
        <p
          key={`h-${segIdx}-${i}`}
          className="font-semibold text-foreground mt-2 mb-1 leading-snug"
        >
          {renderInline(headingMatch[2], `h-${segIdx}-${i}`)}
        </p>,
      );
      i += 1;
      continue;
    }

    // Regular paragraph (consume at least 1 line unconditionally to guarantee forward progress)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^#{1,3}\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    nodes.push(
      <p key={`p-${segIdx}-${i}`} className="my-1 leading-relaxed">
        {renderInline(paraLines.join(" "), `p-${segIdx}-${i}`)}
      </p>,
    );
  }

  return nodes;
}

export function SafeMarkdown({ content }: SafeMarkdownProps) {
  // Split on fenced code blocks ```lang\n...\n```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  const segments: Array<
    { type: "text"; value: string } | { type: "code"; lang: string; value: string }
  > = [];

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        value: content.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: "code",
      lang: match[1] || "",
      value: match[2].replace(/\n$/, ""),
    });
    lastIndex = codeBlockRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({ type: "text", value: content.slice(lastIndex) });
  }

  return (
    <div className="text-[13.5px] leading-relaxed break-words">
      {segments.map((seg, idx) =>
        seg.type === "code" ? (
          <CodeBlock key={`code-${idx}`} language={seg.lang} code={seg.value} />
        ) : (
          <React.Fragment key={`txt-${idx}`}>
            {renderTextSegment(seg.value, idx)}
          </React.Fragment>
        ),
      )}
    </div>
  );
}
