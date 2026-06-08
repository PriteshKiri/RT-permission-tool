"use client";

import type {
  AwsAuth,
  Environment,
  Fault,
  K8sScope,
  KubernetesFault,
} from "@/lib/types";
import { faults } from "@/data/faults";

export interface Selection {
  environment: Environment | null;
  faultId: string | null;
  scope: K8sScope | null;
  auth: AwsAuth | null;
}

interface SelectionFormProps {
  selection: Selection;
  onChange: (next: Selection) => void;
}

export function SelectionForm({ selection, onChange }: SelectionFormProps) {
  const selectedFault: Fault | undefined = selection.faultId
    ? faults.find((f) => f.id === selection.faultId)
    : undefined;

  const setEnvironment = (env: Environment) => {
    onChange({
      environment: env,
      faultId: null,
      scope: null,
      auth: null,
    });
  };

  const setFault = (id: string) => {
    const f = faults.find((x) => x.id === id);
    if (!f) return;
    if (f.environment === "kubernetes") {
      const defaultScope: K8sScope = f.supportedScopes.includes("namespace")
        ? "namespace"
        : "cluster";
      onChange({
        environment: "kubernetes",
        faultId: id,
        scope: defaultScope,
        auth: null,
      });
    } else {
      onChange({
        environment: "aws",
        faultId: id,
        scope: null,
        auth: "irsa",
      });
    }
  };

  const setScope = (scope: K8sScope) => {
    onChange({ ...selection, scope });
  };

  const setAuth = (auth: AwsAuth) => {
    onChange({ ...selection, auth });
  };

  return (
    <div className="space-y-7">
      <Step
        n={1}
        title="Target environment"
        hint="Pick the platform you will execute the fault on."
      >
        <div className="grid grid-cols-2 gap-2">
          <EnvCard
            label="Kubernetes"
            sublabel="RBAC: Role, ClusterRole"
            selected={selection.environment === "kubernetes"}
            onClick={() => setEnvironment("kubernetes")}
          />
          <EnvCard
            label="AWS"
            sublabel="IAM policy + auth setup"
            selected={selection.environment === "aws"}
            onClick={() => setEnvironment("aws")}
          />
        </div>
      </Step>

      {selection.environment ? (
        <Step
          n={2}
          title="Fault"
          hint={
            selection.environment === "kubernetes"
              ? "Which Kubernetes chaos fault are you running?"
              : "Which AWS chaos fault are you running?"
          }
        >
          <FaultDropdown
            environment={selection.environment}
            value={selection.faultId}
            onChange={setFault}
          />
        </Step>
      ) : null}

      {selectedFault && selectedFault.environment === "kubernetes" ? (
        <Step n={3} title="Scope" hint="Where should the role apply?">
          <ScopePicker
            fault={selectedFault}
            value={selection.scope}
            onChange={setScope}
          />
        </Step>
      ) : null}

      {selectedFault && selectedFault.environment === "aws" ? (
        <Step
          n={3}
          title="Authentication method"
          hint="The IAM policy actions are the same. Only the setup steps change."
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <AuthCard
              label="IRSA"
              sublabel="OIDC-bound service account, no stored keys"
              selected={selection.auth === "irsa"}
              onClick={() => setAuth("irsa")}
            />
            <AuthCard
              label="Kubernetes Secret"
              sublabel="Store AWS credentials in the chaos namespace"
              selected={selection.auth === "secret"}
              onClick={() => setAuth("secret")}
            />
          </div>
        </Step>
      ) : null}
    </div>
  );
}

function Step({
  n,
  title,
  hint,
  children,
}: {
  n: number;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline gap-2">
        <span className="font-mono text-[11px] text-zinc-500">{`0${n}`}</span>
        <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
      </div>
      <p className="mb-3 text-[13px] text-zinc-400">{hint}</p>
      {children}
    </div>
  );
}

function EnvCard({
  label,
  sublabel,
  selected,
  onClick,
}: {
  label: string;
  sublabel: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-md border px-3 py-3 transition-colors ${
        selected
          ? "border-sky-500/60 bg-sky-500/10"
          : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900"
      }`}
    >
      <div className="text-sm font-medium text-zinc-100">{label}</div>
      <div className="mt-0.5 text-xs text-zinc-400">{sublabel}</div>
    </button>
  );
}

function AuthCard({
  label,
  sublabel,
  selected,
  onClick,
}: {
  label: string;
  sublabel: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-md border px-3 py-3 transition-colors ${
        selected
          ? "border-sky-500/60 bg-sky-500/10"
          : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900"
      }`}
    >
      <div className="text-sm font-medium text-zinc-100">{label}</div>
      <div className="mt-0.5 text-xs text-zinc-400">{sublabel}</div>
    </button>
  );
}

function FaultDropdown({
  environment,
  value,
  onChange,
}: {
  environment: Environment;
  value: string | null;
  onChange: (id: string) => void;
}) {
  const filtered = faults.filter((f) => f.environment === environment);
  const groups = new Map<string, Fault[]>();
  for (const f of filtered) {
    const list = groups.get(f.category) ?? [];
    list.push(f);
    groups.set(f.category, list);
  }

  return (
    <div className="relative">
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-md border border-zinc-800 bg-zinc-900/60 px-3 py-2 pr-9 text-sm text-zinc-100 outline-none focus:border-sky-500/60 focus:ring-1 focus:ring-sky-500/30"
      >
        <option value="" disabled className="bg-zinc-900">
          Select a fault
        </option>
        {Array.from(groups.entries()).map(([category, list]) => (
          <optgroup key={category} label={category} className="bg-zinc-900">
            {list.map((f) => (
              <option key={f.id} value={f.id} className="bg-zinc-900">
                {f.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" />
    </div>
  );
}

function ScopePicker({
  fault,
  value,
  onChange,
}: {
  fault: KubernetesFault;
  value: K8sScope | null;
  onChange: (scope: K8sScope) => void;
}) {
  const supportsNamespace = fault.supportedScopes.includes("namespace");
  const supportsCluster = fault.supportedScopes.includes("cluster");

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <ScopeOption
          label="Cluster-wide"
          sublabel="ClusterRole + ClusterRoleBinding"
          selected={value === "cluster"}
          disabled={!supportsCluster}
          onClick={() => onChange("cluster")}
        />
        <ScopeOption
          label="Namespace"
          sublabel={`Role + RoleBinding in ${fault.namespace}`}
          selected={value === "namespace"}
          disabled={!supportsNamespace}
          onClick={() => onChange("namespace")}
        />
      </div>
      {!supportsNamespace ? (
        <p className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-200">
          Namespace scope is disabled for{" "}
          <span className="font-mono">{fault.id}</span>. Node-level faults
          operate on cluster-scoped resources and need a ClusterRole.
        </p>
      ) : null}
    </div>
  );
}

function ScopeOption({
  label,
  sublabel,
  selected,
  disabled,
  onClick,
}: {
  label: string;
  sublabel: string;
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`text-left rounded-md border px-3 py-3 transition-colors ${
        disabled
          ? "cursor-not-allowed border-zinc-900 bg-zinc-950 text-zinc-600"
          : selected
            ? "border-sky-500/60 bg-sky-500/10"
            : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900"
      }`}
    >
      <div
        className={`text-sm font-medium ${
          disabled ? "text-zinc-600" : "text-zinc-100"
        }`}
      >
        {label}
      </div>
      <div
        className={`mt-0.5 text-xs ${
          disabled ? "text-zinc-700" : "text-zinc-400"
        }`}
      >
        {sublabel}
      </div>
    </button>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden
    >
      <path d="M4 6L8 10L12 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
