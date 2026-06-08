"use client";

import { useState } from "react";
import { tokenize, type Language, type TokenKind } from "@/lib/highlight";

interface CodeBlockProps {
  code: string;
  language: Language;
  label?: string;
  filename?: string;
}

const tokenClass: Record<TokenKind, string> = {
  placeholder:
    "rounded-[3px] bg-amber-500/15 px-1 py-px text-amber-300 ring-1 ring-amber-400/40 font-medium",
  key: "text-sky-300",
  string: "text-emerald-300",
  number: "text-orange-300",
  boolean: "text-purple-300",
  comment: "text-zinc-500 italic",
  command: "text-fuchsia-300 font-medium",
  flag: "text-amber-200",
  punct: "text-zinc-500",
  plain: "text-zinc-200",
};

export function CodeBlock({ code, language, label, filename }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = tokenize(code.replace(/\n$/, ""), language);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-md border border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/60 px-3 py-2">
        <div className="flex items-center gap-3 text-xs">
          {label ? (
            <span className="font-medium text-zinc-200">{label}</span>
          ) : null}
          {filename ? (
            <span className="font-mono text-zinc-500">{filename}</span>
          ) : null}
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1.5 rounded border border-zinc-700 bg-zinc-800/60 px-2 py-1 text-xs font-medium text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800"
          aria-label="Copy to clipboard"
        >
          <CopyIcon copied={copied} />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-[28rem] overflow-auto px-4 py-3 text-[13px] leading-relaxed">
        <code className="font-mono">
          {lines.map((tokens, lineIdx) => (
            <span key={lineIdx} className="block">
              {tokens.length === 0 ? (
                <span>&nbsp;</span>
              ) : (
                tokens.map((token, tIdx) => (
                  <span key={tIdx} className={tokenClass[token.kind]}>
                    {token.value}
                  </span>
                ))
              )}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg
        viewBox="0 0 16 16"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-emerald-400"
      >
        <path d="M3 8.5L6.5 12L13 4.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <rect x="5" y="5" width="8" height="9" rx="1.5" />
      <path d="M3 11V3.5C3 2.67 3.67 2 4.5 2H11" />
    </svg>
  );
}
