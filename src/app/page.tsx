"use client";

import { useState, useMemo } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { OutputPanel } from "@/components/OutputPanel";
import { SelectionForm, type Selection } from "@/components/SelectionForm";
import { faults } from "@/data/faults";

const emptySelection: Selection = {
  environment: null,
  faultId: null,
  scope: null,
  auth: null,
};

export default function HomePage() {
  const [selection, setSelection] = useState<Selection>(emptySelection);

  const fault = useMemo(
    () =>
      selection.faultId
        ? faults.find((f) => f.id === selection.faultId)
        : undefined,
    [selection.faultId],
  );

  const isComplete = fault
    ? fault.environment === "kubernetes"
      ? selection.scope !== null
      : selection.auth !== null
    : false;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-900 bg-zinc-950/95 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
                Chaos Permissions Helper
              </h1>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                Harness Chaos Engineering
              </p>
            </div>
          </div>
          <a
            href="https://developer.harness.io/docs/chaos-engineering/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-xs text-zinc-400 hover:text-zinc-200 sm:inline"
          >
            developer.harness.io
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between gap-3 rounded-md border border-zinc-900 bg-zinc-950/60 px-4 py-3">
          <div className="min-w-0">
            <p className="mb-1 text-[11px] uppercase tracking-wider text-zinc-500">
              Selection
            </p>
            <Breadcrumb selection={selection} />
          </div>
          <button
            type="button"
            onClick={() => setSelection(emptySelection)}
            disabled={selection.environment === null}
            className="shrink-0 rounded-md border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <section
            aria-label="Configure"
            className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5"
          >
            <div className="mb-5">
              <h2 className="text-sm font-semibold text-zinc-100">
                Configure
              </h2>
              <p className="mt-1 text-[13px] text-zinc-400">
                Answer a few questions and the right permissions appear on the
                right. Nothing leaves your browser.
              </p>
            </div>
            <SelectionForm selection={selection} onChange={setSelection} />
          </section>

          <section
            aria-label="Output"
            className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">
                  Required permissions
                </h2>
                <p className="mt-1 text-[13px] text-zinc-400">
                  Copy the artifacts below and apply them before running the
                  experiment.
                </p>
              </div>
            </div>

            {fault && isComplete ? (
              <OutputPanel
                fault={fault}
                scope={selection.scope}
                auth={selection.auth}
              />
            ) : (
              <EmptyState selection={selection} />
            )}
          </section>
        </div>

        <footer className="mt-12 border-t border-zinc-900 pt-5 text-[11px] text-zinc-600">
          <p>
            Permission data is bundled at build time from the public Harness
            docs. Every output panel links back to its source page so you can
            verify before applying.
          </p>
        </footer>
      </main>
    </div>
  );
}

function EmptyState({ selection }: { selection: Selection }) {
  const message = (() => {
    if (!selection.environment) {
      return "Start by picking a target environment.";
    }
    if (!selection.faultId) {
      return "Pick a fault to see the permissions it needs.";
    }
    if (selection.environment === "kubernetes" && !selection.scope) {
      return "Choose Cluster-wide or Namespace to render the RBAC manifest.";
    }
    if (selection.environment === "aws" && !selection.auth) {
      return "Pick an authentication method to render setup steps.";
    }
    return "Almost there.";
  })();

  return (
    <div className="flex min-h-[24rem] items-center justify-center rounded-md border border-dashed border-zinc-800 bg-zinc-950/60 px-6 py-10 text-center">
      <div className="space-y-1">
        <p className="text-sm text-zinc-300">No output yet</p>
        <p className="text-[13px] text-zinc-500">{message}</p>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div
      aria-hidden
      className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="text-sky-400"
      >
        <path d="M3 6L8 2L13 6V10L8 14L3 10V6Z" strokeLinejoin="round" />
        <path d="M8 6V14" />
        <path d="M3 6L8 10L13 6" />
      </svg>
    </div>
  );
}
