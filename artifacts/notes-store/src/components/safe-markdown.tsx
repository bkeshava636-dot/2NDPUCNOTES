import React from "react";

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl, "https://2ndpuc.in");
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches: [label](url), `code`, **bold**, *italic*, or bare https:// URLs
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|(https?:\/\/[^\s<)]+))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${idx++}`;

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3];
      if (isSafeHttpUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 dark:text-cyan-400 underline underline-offset-2 hover:text-sky-700 dark:hover:text-cyan-300"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (match[4] !== undefined) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/80 font-mono text-[0.85em] text-slate-800 dark:text-slate-200"
        >
          {match[4]}
        </code>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <strong key={key} className="font-bold text-[#0f172a] dark:text-white">
          {renderInline(match[5], `${key}-b`)}
        </strong>
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(match[6], `${key}-i`)}
        </em>
      );
    } else if (match[7] !== undefined) {
      const href = match[7];
      if (isSafeHttpUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 dark:text-cyan-400 underline underline-offset-2 hover:text-sky-700 dark:hover:text-cyan-300 break-all"
          >
            {href}
          </a>
        );
      } else {
        nodes.push(href);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableDivider(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(trimmed);
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

/**
 * Safely renders a subset of Markdown into React elements without using
 * dangerouslySetInnerHTML, preventing XSS from untrusted markup.
 */
export function SafeMarkdown({ content, className = "" }: SafeMarkdownProps) {
  const lines = (content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={`b-${blockKey++}`}
          className="overflow-x-auto rounded-xl bg-slate-900 dark:bg-[#050814] text-slate-100 p-4 text-xs font-mono border border-slate-800"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`b-${blockKey++}`}
          className="border-t border-[#e2e8f0] dark:border-slate-800 my-4"
        />
      );
      i++;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const key = `b-${blockKey++}`;
      if (level === 1) {
        blocks.push(
          <h2
            key={key}
            className="text-lg sm:text-xl font-bold text-[#0f172a] dark:text-white pt-2"
          >
            {renderInline(text, key)}
          </h2>
        );
      } else if (level === 2) {
        blocks.push(
          <h3
            key={key}
            className="text-base sm:text-lg font-bold text-[#0f172a] dark:text-white pt-1.5"
          >
            {renderInline(text, key)}
          </h3>
        );
      } else {
        blocks.push(
          <h4
            key={key}
            className="text-sm sm:text-base font-bold text-[#0f172a] dark:text-white pt-1"
          >
            {renderInline(text, key)}
          </h4>
        );
      }
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <blockquote
          key={key}
          className="border-l-4 border-sky-500 dark:border-cyan-400 pl-4 py-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300 bg-sky-50/50 dark:bg-cyan-950/20 rounded-r-lg"
        >
          {renderInline(quoteLines.join(" "), key)}
        </blockquote>
      );
      continue;
    }

    // Markdown table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableDivider(lines[i + 1])
    ) {
      const headers = parseTableRow(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <div
          key={key}
          className="overflow-x-auto rounded-xl border border-[#e2e8f0] dark:border-slate-800"
        >
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#f8fafc] dark:bg-[#060a19] border-b border-[#e2e8f0] dark:border-slate-800">
                {headers.map((h, hIdx) => (
                  <th
                    key={`${key}-h-${hIdx}`}
                    className="px-3.5 py-2.5 font-bold text-[#0f172a] dark:text-white"
                  >
                    {renderInline(h, `${key}-h-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
              {rows.map((row, rIdx) => (
                <tr key={`${key}-r-${rIdx}`}>
                  {headers.map((_, cIdx) => (
                    <td
                      key={`${key}-r-${rIdx}-c-${cIdx}`}
                      className="px-3.5 py-2.5 text-[#334155] dark:text-slate-300"
                    >
                      {renderInline(row[cIdx] || "", `${key}-r-${rIdx}-c-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i++;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <ul
          key={key}
          className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#334155] dark:text-slate-300"
        >
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`} className="leading-relaxed">
              {renderInline(item, `${key}-li-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    const olMatch = /^(\d+)\.\s+/.exec(trimmed);
    if (olMatch) {
      const startNum = parseInt(olMatch[1], 10);
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <ol
          key={key}
          start={startNum !== 1 ? startNum : undefined}
          className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-[#334155] dark:text-slate-300"
        >
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`} className="leading-relaxed">
              {renderInline(item, `${key}-li-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect contiguous non-empty, non-block lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith("```") ||
        /^#{1,4}\s+/.test(cur) ||
        cur.startsWith(">") ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(cur) ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i++;
    }
    if (paraLines.length === 0) {
      paraLines.push(trimmed);
      i++;
    }
    const key = `b-${blockKey++}`;
    blocks.push(
      <p
        key={key}
        className="text-xs sm:text-sm text-[#334155] dark:text-slate-300 leading-relaxed"
      >
        {renderInline(paraLines.join(" "), key)}
      </p>
    );
  }

  return <div className={`space-y-3 ${className}`}>{blocks}</div>;
}
