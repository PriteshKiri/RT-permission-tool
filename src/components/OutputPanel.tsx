"use client";

import { CodeBlock } from "@/components/CodeBlock";
import {
  generateAwsCredentialsFile,
  generateAwsPolicyJson,
  generateIrsaAnnotateCommand,
  generateIrsaTrustPolicy,
  generateK8sApplyCommand,
  generateK8sBindingYaml,
  generateK8sRoleYaml,
  generateSecretCommand,
  k8sBindingName,
  k8sRoleName,
} from "@/lib/generators";
import type {
  AwsAuth,
  AwsFault,
  Fault,
  K8sScope,
  KubernetesFault,
} from "@/lib/types";

interface OutputPanelProps {
  fault: Fault;
  scope: K8sScope | null;
  auth: AwsAuth | null;
}

export function OutputPanel({ fault, scope, auth }: OutputPanelProps) {
  if (fault.environment === "kubernetes") {
    if (!scope) return <Pending hint="Pick a scope to render the manifest." />;
    return <KubernetesOutput fault={fault} scope={scope} />;
  }
  if (!auth) return <Pending hint="Pick an auth method to render setup." />;
  return <AwsOutput fault={fault} auth={auth} />;
}

function KubernetesOutput({
  fault,
  scope,
}: {
  fault: KubernetesFault;
  scope: K8sScope;
}) {
  const roleYaml = generateK8sRoleYaml(fault, scope);
  const bindingYaml = generateK8sBindingYaml(fault, scope);
  const applyCmd = generateK8sApplyCommand(fault, scope);
  const roleFile = `${fault.id}-${scope === "cluster" ? "clusterrole" : "role"}.yaml`;
  const bindingFile = `${fault.id}-${scope === "cluster" ? "clusterrolebinding" : "rolebinding"}.yaml`;
  const summary =
    scope === "cluster"
      ? `Grants the chaos service account ${fault.serviceAccount} cluster-wide permissions to run ${fault.name}.`
      : `Grants the chaos service account ${fault.serviceAccount} in namespace ${fault.namespace} the permissions needed to run ${fault.name}.`;

  return (
    <div className="space-y-5">
      <Summary>{summary}</Summary>

      <CodeBlock
        code={roleYaml}
        language="yaml"
        label={scope === "cluster" ? "ClusterRole" : "Role"}
        filename={roleFile}
      />

      <CodeBlock
        code={bindingYaml}
        language="yaml"
        label={
          scope === "cluster" ? "ClusterRoleBinding" : "RoleBinding"
        }
        filename={bindingFile}
      />

      <CodeBlock
        code={`${applyCmd}\nkubectl apply -f ${bindingFile}${scope === "namespace" ? ` -n ${fault.namespace}` : ""}`}
        language="shell"
        label="Apply"
      />

      <Identifiers
        rows={[
          { label: "Service account", value: fault.serviceAccount },
          { label: "Namespace", value: fault.namespace },
          { label: "Scope", value: scope === "cluster" ? "Cluster-wide" : "Namespace" },
          {
            label: "Role",
            value: `${scope === "cluster" ? "ClusterRole" : "Role"}/${k8sRoleName(fault.id, scope)}`,
          },
          {
            label: "Binding",
            value: `${scope === "cluster" ? "ClusterRoleBinding" : "RoleBinding"}/${k8sBindingName(fault.id, scope)}`,
          },
        ]}
      />

      <VerifyLink url={fault.docUrl} />
    </div>
  );
}

function AwsOutput({ fault, auth }: { fault: AwsFault; auth: AwsAuth }) {
  const policyJson = generateAwsPolicyJson(fault);
  const actionCount = fault.statements.reduce(
    (acc, s) => acc + s.actions.length,
    0,
  );
  const summary = `Grants ${actionCount} AWS action${
    actionCount === 1 ? "" : "s"
  } needed to run ${fault.name}. The IAM policy below does not change based on auth method.`;

  return (
    <div className="space-y-5">
      <Summary>{summary}</Summary>

      <CodeBlock
        code={policyJson}
        language="json"
        label="IAM Policy"
        filename={`${fault.id}-policy.json`}
      />

      <div>
        <div className="mb-2 flex items-baseline gap-2">
          <span className="font-mono text-[11px] text-zinc-500">SETUP</span>
          <h4 className="text-sm font-semibold text-zinc-100">
            {auth === "irsa"
              ? "Bind the role via IRSA"
              : "Store credentials as a Kubernetes secret"}
          </h4>
        </div>
        <p className="mb-3 text-[13px] text-zinc-400">
          {auth === "irsa"
            ? "Attach the policy above to an IAM role, then bind that role to the litmus-admin service account through an OIDC trust relationship. IRSA requires an OIDC provider on the EKS cluster."
            : "Attach the policy above to an IAM user, then store its access key and secret in a Kubernetes secret in the chaos namespace."}
        </p>
        {auth === "irsa" ? (
          <div className="space-y-4">
            <CodeBlock
              code={generateIrsaAnnotateCommand()}
              language="shell"
              label="Annotate service account"
            />
            <CodeBlock
              code={generateIrsaTrustPolicy()}
              language="json"
              label="Trust policy"
              filename="trust-policy.json"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <CodeBlock
              code={generateAwsCredentialsFile()}
              language="ini"
              label="cloud_config.yml"
              filename="cloud_config.yml"
            />
            <CodeBlock
              code={generateSecretCommand()}
              language="shell"
              label="Create the secret"
            />
          </div>
        )}
      </div>

      <Identifiers
        rows={[
          { label: "Auth method", value: auth === "irsa" ? "IRSA (OIDC)" : "Kubernetes Secret" },
          { label: "Service account", value: "litmus-admin" },
          { label: "Namespace", value: "hce" },
          { label: "Statements", value: String(fault.statements.length) },
          { label: "Actions", value: String(actionCount) },
        ]}
      />

      <VerifyLink url={fault.docUrl} />
    </div>
  );
}

function Pending({ hint }: { hint: string }) {
  return (
    <div className="flex h-full min-h-[24rem] items-center justify-center rounded-md border border-dashed border-zinc-800 bg-zinc-950/60 px-6 py-10 text-center">
      <div className="space-y-1">
        <p className="text-sm text-zinc-300">Almost there.</p>
        <p className="text-[13px] text-zinc-500">{hint}</p>
      </div>
    </div>
  );
}

function Summary({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-[13px] leading-relaxed text-zinc-300">
      {children}
    </div>
  );
}

function Identifiers({
  rows,
}: {
  rows: { label: string; value: string }[];
}) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-md border border-zinc-800 bg-zinc-900/30 px-4 py-3 sm:grid-cols-2">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline justify-between gap-3 border-b border-zinc-900 py-1 last:border-b-0 sm:border-b-0 sm:last:border-b-0"
        >
          <dt className="text-xs uppercase tracking-wider text-zinc-500">
            {row.label}
          </dt>
          <dd className="font-mono text-xs text-zinc-200">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function VerifyLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300"
    >
      Verify against Harness docs
      <svg
        width="10"
        height="10"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M6 3H3V13H13V10" strokeLinecap="round" />
        <path d="M10 3H13V6" strokeLinecap="round" />
        <path d="M13 3L8 8" strokeLinecap="round" />
      </svg>
    </a>
  );
}
