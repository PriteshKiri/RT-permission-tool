"use client";

import type { Selection } from "@/components/SelectionForm";
import { faults } from "@/data/faults";

interface BreadcrumbProps {
  selection: Selection;
}

export function Breadcrumb({ selection }: BreadcrumbProps) {
  const parts: string[] = [];
  if (selection.environment === "kubernetes") parts.push("Kubernetes");
  if (selection.environment === "aws") parts.push("AWS");

  if (selection.faultId) {
    const f = faults.find((x) => x.id === selection.faultId);
    if (f) parts.push(f.name);
  }

  if (selection.environment === "kubernetes" && selection.scope) {
    parts.push(
      selection.scope === "cluster" ? "Cluster-wide" : "Namespace scope",
    );
  }

  if (selection.environment === "aws" && selection.auth) {
    parts.push(selection.auth === "irsa" ? "IRSA" : "Kubernetes Secret");
  }

  if (parts.length === 0) {
    return (
      <p className="font-mono text-xs text-zinc-500">No selection yet</p>
    );
  }

  return (
    <nav aria-label="Current selection" className="font-mono text-xs">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {parts.map((part, idx) => (
          <li key={idx} className="flex items-center gap-1.5">
            {idx > 0 ? (
              <span className="text-zinc-700" aria-hidden>
                /
              </span>
            ) : null}
            <span
              className={
                idx === parts.length - 1
                  ? "text-zinc-100"
                  : "text-zinc-400"
              }
            >
              {part}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
